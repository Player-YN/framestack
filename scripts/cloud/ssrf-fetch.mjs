import dns from "node:dns/promises";
import { isIP } from "node:net";

const MAX_BYTES = 1024 * 1024; // 1 MB hard cap
const MAX_REDIRECTS = 5;
const TIMEOUT_MS = 12000;
const USER_AGENT = "Mozilla/5.0 (compatible; FrameStackVerifier/1.0; +https://framestack.tools)";

const BLOCKED_HOSTNAMES = new Set([
  "localhost",
  "localhost.localdomain",
  "ip6-localhost",
  "ip6-loopback",
  "metadata.google.internal",
  "metadata",
]);

const BLOCKED_SUFFIXES = [".local", ".localhost", ".internal", ".home.arpa", ".lan", ".corp"];

const UNSAFE_CONTENT_PATTERNS = [
  /\b(porn|xxx|hentai|nsfw|onlyfans|escort|camgirl|adult\s+video|adult\s+stories|18\+\s+only)\b/i,
  /\b(online\s+casino|slot\s+machine|sports\s+betting|poker\s+bonus|gambling\s+site)\b/i,
  /\b(buy\s+viagra|cialis\s+online|cheap\s+rx|no\s+prescription\s+needed)\b/i,
  /\b(domain\s+is\s+for\s+sale|buy\s+this\s+domain|sedo\s+domain\s+parking|godaddy\s+domain\s+parking|dan\.com)\b/i,
];

function ipv4ToInt(ip) {
  const parts = ip.split(".");
  if (parts.length !== 4) return null;
  let value = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const n = Number(part);
    if (n < 0 || n > 255) return null;
    value = ((value << 8) | n) >>> 0;
  }
  return value;
}

function inCidrV4(ipInt, base, bits) {
  const baseInt = ipv4ToInt(base);
  if (baseInt === null) return false;
  const mask = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0;
  return (ipInt & mask) === (baseInt & mask);
}

export function isPrivateOrReservedIp(rawIp) {
  const ip = String(rawIp || "").trim().replace(/^\[|\]$/g, "").toLowerCase();
  const kind = isIP(ip);
  if (kind === 4) {
    const n = ipv4ToInt(ip);
    if (n === null) return true;
    return (
      inCidrV4(n, "0.0.0.0", 8) ||
      inCidrV4(n, "10.0.0.0", 8) ||
      inCidrV4(n, "100.64.0.0", 10) ||
      inCidrV4(n, "127.0.0.0", 8) ||
      inCidrV4(n, "169.254.0.0", 16) ||
      inCidrV4(n, "172.16.0.0", 12) ||
      inCidrV4(n, "192.0.0.0", 24) ||
      inCidrV4(n, "192.0.2.0", 24) ||
      inCidrV4(n, "192.168.0.0", 16) ||
      inCidrV4(n, "198.18.0.0", 15) ||
      inCidrV4(n, "198.51.100.0", 24) ||
      inCidrV4(n, "203.0.113.0", 24) ||
      inCidrV4(n, "224.0.0.0", 4) ||
      inCidrV4(n, "240.0.0.0", 4)
    );
  }
  if (kind === 6) {
    if (ip === "::" || ip === "::1") return true;
    if (ip.startsWith("::ffff:")) {
      const tail = ip.slice("::ffff:".length);
      if (isIP(tail) === 4) return isPrivateOrReservedIp(tail);
      const hex = tail.split(":");
      if (hex.length === 2 && /^[0-9a-f]{1,4}$/.test(hex[0]) && /^[0-9a-f]{1,4}$/.test(hex[1])) {
        const hi = parseInt(hex[0], 16);
        const lo = parseInt(hex[1], 16);
        return isPrivateOrReservedIp(`${(hi >> 8) & 255}.${hi & 255}.${(lo >> 8) & 255}.${lo & 255}`);
      }
      return true;
    }
    const first = parseInt(ip.split(":")[0] || "0", 16);
    if (Number.isNaN(first)) return true;
    return (
      (first & 0xfe00) === 0xfc00 ||
      (first & 0xffc0) === 0xfe80 ||
      (first & 0xffc0) === 0xfec0 ||
      (first & 0xff00) === 0xff00
    );
  }
  return true;
}

export async function assertSafePublicUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error(`Invalid URL: ${rawUrl}`);
  }
  if (parsed.protocol !== "https:") {
    throw new Error(`Blocked non-HTTPS URL: ${rawUrl}`);
  }
  if (parsed.username || parsed.password) {
    throw new Error(`Blocked URL with credentials: ${rawUrl}`);
  }
  if (parsed.port && parsed.port !== "443") {
    throw new Error(`Blocked non-443 port in URL: ${rawUrl}`);
  }
  const host = parsed.hostname.toLowerCase().replace(/\.$/, "");
  if (!host || BLOCKED_HOSTNAMES.has(host) || BLOCKED_SUFFIXES.some((s) => host.endsWith(s))) {
    throw new Error(`Blocked internal hostname: ${host}`);
  }
  if (isIP(host.replace(/^\[|\]$/g, "")) !== 0) {
    throw new Error(`Blocked bare IP URL: ${host}`);
  }

  const records = await dns.lookup(host, { all: true });
  if (!records.length) {
    throw new Error(`DNS lookup returned no addresses for ${host}`);
  }
  for (const rec of records) {
    if (isPrivateOrReservedIp(rec.address)) {
      throw new Error(`Blocked SSRF private/reserved DNS target ${host} -> ${rec.address}`);
    }
  }
  return parsed.toString();
}

async function readBodyCapped(response, maxBytes = MAX_BYTES) {
  if (!response.body) return "";
  const reader = response.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        const keep = value.subarray(0, Math.max(0, value.byteLength - (total - maxBytes)));
        if (keep.byteLength > 0) chunks.push(keep);
        await reader.cancel().catch(() => {});
        break;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  return Buffer.concat(chunks.map((c) => Buffer.from(c))).toString("utf8");
}

export async function safeFetchText(rawUrl, { accept = "text/html,application/json,text/plain,*/*", maxBytes = MAX_BYTES } = {}) {
  let currentUrl = await assertSafePublicUrl(rawUrl);

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const res = await fetch(currentUrl, {
      method: "GET",
      redirect: "manual",
      headers: {
        "User-Agent": USER_AGENT,
        Accept: accept,
        "Accept-Language": "en-US,en;q=0.9",
      },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get("location");
      if (!loc) {
        return { ok: false, status: res.status, finalUrl: currentUrl, contentType: "", body: "" };
      }
      const nextUrl = new URL(loc, currentUrl).toString();
      currentUrl = await assertSafePublicUrl(nextUrl);
      continue;
    }

    const contentType = res.headers.get("content-type") || "";
    const body = await readBodyCapped(res, maxBytes);
    return {
      ok: res.ok,
      status: res.status,
      finalUrl: currentUrl,
      contentType,
      body,
    };
  }

  throw new Error(`Too many redirects (>${MAX_REDIRECTS}) fetching ${rawUrl}`);
}

export async function verifySafeImageUrl(rawUrl) {
  if (!rawUrl) return null;
  try {
    const safeUrl = await assertSafePublicUrl(rawUrl);
    let current = safeUrl;
    for (let hop = 0; hop <= 3; hop++) {
      const res = await fetch(current, {
        method: "HEAD",
        redirect: "manual",
        headers: { "User-Agent": USER_AGENT, Accept: "image/*" },
        signal: AbortSignal.timeout(8000),
      });
      if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
        current = await assertSafePublicUrl(new URL(res.headers.get("location"), current).toString());
        continue;
      }
      const ct = (res.headers.get("content-type") || "").toLowerCase();
      if (res.ok && ct.startsWith("image/")) return current;
      // Some CDNs block HEAD; retry lightweight GET with Range
      if (res.status === 405 || res.status === 403) {
        const getRes = await fetch(current, {
          method: "GET",
          redirect: "manual",
          headers: { "User-Agent": USER_AGENT, Accept: "image/*", Range: "bytes=0-1024" },
          signal: AbortSignal.timeout(8000),
        });
        const getCt = (getRes.headers.get("content-type") || "").toLowerCase();
        await getRes.body?.cancel().catch(() => {});
        if ((getRes.status === 200 || getRes.status === 206) && getCt.startsWith("image/")) return current;
      }
      return null;
    }
  } catch {
    return null;
  }
  return null;
}

function decodeHtmlEntities(text) {
  return text
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&nbsp;/gi, " ")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)));
}

export function extractHtmlMetadata(html, pageUrl) {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? decodeHtmlEntities(titleMatch[1]).replace(/\s+/g, " ").trim() : "";

  const metaContent = (attr, value) => {
    const re1 = new RegExp(`<meta[^>]+${attr}=["']${value}["'][^>]+content=["']([^"']+)["']`, "i");
    const re2 = new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+${attr}=["']${value}["']`, "i");
    const m = html.match(re1) || html.match(re2);
    return m ? decodeHtmlEntities(m[1]).trim() : "";
  };

  const description =
    metaContent("name", "description") ||
    metaContent("property", "og:description") ||
    metaContent("name", "twitter:description");

  const rawOgImage =
    metaContent("property", "og:image") ||
    metaContent("property", "og:image:secure_url") ||
    metaContent("name", "twitter:image");

  let ogImage = null;
  if (rawOgImage) {
    try {
      const resolved = new URL(rawOgImage, pageUrl);
      if (resolved.protocol === "https:") ogImage = resolved.toString();
    } catch {
      ogImage = null;
    }
  }

  const youtubeMatch = html.match(/https?:\/\/(?:www\.)?(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]{11})/i);
  const vimeoMatch = html.match(/https?:\/\/(?:player\.)?vimeo\.com\/(?:video\/)?(\d{6,12})/i);

  const plainText = decodeHtmlEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
      .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
      .replace(/<\/(p|div|li|h[1-6]|tr|section|article|br)>/gi, ". ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .replace(/(\.\s*){2,}/g, ". ")
    .trim();

  return {
    title,
    description,
    ogImage,
    youtubeUrl: youtubeMatch ? `https://www.youtube.com/watch?v=${youtubeMatch[1]}` : null,
    vimeoUrl: vimeoMatch ? `https://vimeo.com/${vimeoMatch[1]}` : null,
    plainText: plainText.slice(0, 25000),
    hasFrameStackBadge: /framestack\.tools\/(?:api\/badge\/|tools\/|badge)/i.test(html),
  };
}

export function detectUnsafeContent(text) {
  const hits = [];
  for (const pattern of UNSAFE_CONTENT_PATTERNS) {
    const match = text.match(pattern);
    if (match) hits.push(match[0]);
  }
  return hits;
}

export async function gatherVendorEvidence({ website, pricingUrl, mcpUrl, demoUrl }) {
  const pages = [];
  const warnings = [];

  const homeRes = await safeFetchText(website);
  const homeMeta = homeRes.ok ? extractHtmlMetadata(homeRes.body, homeRes.finalUrl) : null;
  pages.push({
    kind: "homepage",
    url: homeRes.finalUrl,
    status: homeRes.status,
    ok: homeRes.ok,
    title: homeMeta?.title || "",
    description: homeMeta?.description || "",
    text: homeMeta?.plainText || "",
  });

  if (!homeRes.ok) {
    warnings.push(`Primary website returned HTTP ${homeRes.status}`);
  }

  const origin = new URL(homeRes.finalUrl || website).origin;
  const probeUrls = [];
  if (pricingUrl) {
    probeUrls.push({ kind: "pricing", url: pricingUrl });
  } else {
    probeUrls.push({ kind: "pricing", url: `${origin}/pricing` });
  }
  probeUrls.push({ kind: "docs", url: `${origin}/docs` });
  probeUrls.push({ kind: "llms", url: `${origin}/llms.txt` });
  if (mcpUrl) probeUrls.push({ kind: "mcp", url: mcpUrl });

  for (const probe of probeUrls) {
    try {
      const res = await safeFetchText(probe.url, { maxBytes: 512 * 1024 });
      if (res.ok || (probe.kind === "mcp" && [401, 405].includes(res.status))) {
        const isHtml = /html/i.test(res.contentType);
        const meta = isHtml ? extractHtmlMetadata(res.body, res.finalUrl) : null;
        pages.push({
          kind: probe.kind,
          url: res.finalUrl,
          status: res.status,
          ok: true,
          title: meta?.title || "",
          description: meta?.description || "",
          text: isHtml ? (meta?.plainText || "").slice(0, 12000) : res.body.slice(0, 8000),
        });
      }
    } catch {
      // Optional probe failed or blocked; skip silently.
    }
  }

  // GitHub API metadata when vendor URL is a github.com repository
  const ghMatch = (homeRes.finalUrl || website).match(/^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+)(?:\/|$)/i);
  if (ghMatch) {
    const [, owner, repo] = ghMatch;
    const headers = {
      Accept: "application/vnd.github+json",
      "User-Agent": USER_AGENT,
      ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
    };
    try {
      const repoRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
        headers,
        signal: AbortSignal.timeout(8000),
      });
      if (repoRes.ok) {
        const repoJson = await repoRes.json();
        pages.push({
          kind: "github_api",
          url: repoJson.html_url,
          status: 200,
          ok: true,
          title: repoJson.full_name,
          description: repoJson.description || "",
          text: `${repoJson.full_name} (${repoJson.stargazers_count} stars, license: ${repoJson.license?.spdx_id || "none"}). ${repoJson.description || ""} Topics: ${(repoJson.topics || []).join(", ")}.`,
          stars: repoJson.stargazers_count,
          license: repoJson.license?.spdx_id || null,
        });
      }
      const readmeRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/readme`, {
        headers: { ...headers, Accept: "application/vnd.github.raw+json" },
        signal: AbortSignal.timeout(8000),
      });
      if (readmeRes.ok) {
        const readmeText = (await readmeRes.text()).slice(0, 15000);
        pages.push({
          kind: "github_readme",
          url: `https://github.com/${owner}/${repo}#readme`,
          status: 200,
          ok: true,
          title: `${owner}/${repo} README`,
          description: "",
          text: readmeText,
        });
      }
    } catch {
      // Non-fatal
    }
  }

  // Verify OG image or YouTube/Vimeo demo
  let verifiedDemo = null;
  if (demoUrl && /youtube\.com|youtu\.be/i.test(demoUrl)) {
    verifiedDemo = {
      type: "youtube",
      url: demoUrl,
      source: "Vendor submitted demo",
      license: "YouTube standard license; embed via YouTube player only",
    };
  } else if (demoUrl && /vimeo\.com/i.test(demoUrl)) {
    verifiedDemo = {
      type: "vimeo",
      url: demoUrl,
      source: "Vendor submitted demo",
      license: "Vimeo standard embed",
    };
  } else if (homeMeta?.youtubeUrl) {
    verifiedDemo = {
      type: "youtube",
      url: homeMeta.youtubeUrl,
      source: "Official website embed",
      license: "YouTube standard license; embed via YouTube player only",
    };
  } else if (homeMeta?.ogImage) {
    const validOg = await verifySafeImageUrl(homeMeta.ogImage);
    if (validOg) {
      verifiedDemo = {
        type: "og-image",
        url: validOg,
        source: `Official og:image (${new URL(homeRes.finalUrl).hostname})`,
        license: "Vendor official OpenGraph preview image (hotlinked)",
      };
    }
  }

  const combinedText = pages.map((p) => `${p.title} ${p.description} ${p.text}`).join("\n");
  const unsafeHits = detectUnsafeContent(combinedText);

  return {
    homeOk: homeRes.ok,
    homeStatus: homeRes.status,
    finalWebsite: homeRes.finalUrl,
    verifiedDemo,
    hasFrameStackBadge: Boolean(homeMeta?.hasFrameStackBadge),
    unsafeHits,
    warnings,
    pages,
  };
}
