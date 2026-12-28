import { createHmac, timingSafeEqual } from "node:crypto";
import { lookup as dnsLookup } from "node:dns/promises";
import { isIP } from "node:net";

const BLOCKED_HOSTNAMES = new Set([
  "localhost",
  "localhost.localdomain",
  "ip6-localhost",
  "ip6-loopback",
  "metadata.google.internal",
  "metadata",
]);

const BLOCKED_SUFFIXES = [".local", ".localhost", ".internal", ".home.arpa", ".lan", ".corp"];

function ipv4ToInt(ip: string): number | null {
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

function inCidrV4(ipInt: number, base: string, bits: number): boolean {
  const baseInt = ipv4ToInt(base);
  if (baseInt === null) return false;
  const mask = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0;
  return (ipInt & mask) === (baseInt & mask);
}

/**
 * Returns true if an IPv4 or IPv6 literal belongs to loopback, RFC1918 private,
 * link-local (including cloud metadata 169.254.169.254), CGNAT, multicast, or reserved space.
 */
export function isPrivateOrReservedIp(rawIp: string): boolean {
  const ip = rawIp.trim().replace(/^\[|\]$/g, "").toLowerCase();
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
    // IPv4-mapped IPv6 addresses: ::ffff:127.0.0.1 or ::ffff:7f00:1
    if (ip.startsWith("::ffff:")) {
      const tail = ip.slice("::ffff:".length);
      if (isIP(tail) === 4) return isPrivateOrReservedIp(tail);
      const hexParts = tail.split(":");
      if (hexParts.length === 2 && /^[0-9a-f]{1,4}$/.test(hexParts[0]) && /^[0-9a-f]{1,4}$/.test(hexParts[1])) {
        const hi = parseInt(hexParts[0], 16);
        const lo = parseInt(hexParts[1], 16);
        const mapped = `${(hi >> 8) & 255}.${hi & 255}.${(lo >> 8) & 255}.${lo & 255}`;
        return isPrivateOrReservedIp(mapped);
      }
      return true;
    }
    const firstHextet = ip.split(":")[0] || "0";
    const first = parseInt(firstHextet, 16);
    if (Number.isNaN(first)) return true;
    // fc00::/7 (ULA), fe80::/10 (link-local), ff00::/8 (multicast), fec0::/10 (deprecated site-local)
    if ((first & 0xfe00) === 0xfc00) return true;
    if ((first & 0xffc0) === 0xfe80) return true;
    if ((first & 0xffc0) === 0xfec0) return true;
    if ((first & 0xff00) === 0xff00) return true;
    return false;
  }
  return false;
}

/**
 * Validates that a user-supplied URL is strictly public HTTPS and safe from SSRF.
 * Rejects http:, credentials, IP literals in private/reserved ranges, localhost,
 * single-label hostnames, and suspicious non-standard ports.
 */
export function validateSafeHttpsUrl(raw: unknown, maxLength = 500): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > maxLength) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:") return null;
  if (parsed.username || parsed.password) return null;
  if (parsed.port && parsed.port !== "443") return null;

  const host = parsed.hostname.toLowerCase().replace(/\.$/, "");
  if (!host || host.length > 253) return null;
  if (BLOCKED_HOSTNAMES.has(host)) return null;
  if (BLOCKED_SUFFIXES.some((suffix) => host.endsWith(suffix))) return null;

  const unbracketed = host.replace(/^\[|\]$/g, "");
  if (isIP(unbracketed) !== 0) {
    // Reject all private/reserved IPs; also reject bare numeric IPv4/IPv6 URLs for vendor listings.
    return null;
  }
  // Reject integer/octal/hex IP encodings like https://2130706433 or https://0x7f000001
  if (/^(?:\d+|0x[0-9a-f]+)$/i.test(host)) return null;
  // Must have at least one dot and a valid TLD label
  const labels = host.split(".");
  if (labels.length < 2) return null;
  const tld = labels[labels.length - 1];
  if (!/^[a-z]{2,63}$|^xn--[a-z0-9-]{2,59}$/.test(tld)) return null;

  return parsed.toString();
}

export function isValidEmail(raw: unknown): raw is string {
  if (typeof raw !== "string") return false;
  const email = raw.trim().toLowerCase();
  return email.length >= 5 && email.length <= 200 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function extractHost(url: string): string {
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function getFulfillSigningSecret(): string | null {
  const secret =
    process.env.FULFILL_SIGNING_SECRET?.trim() ||
    process.env.STRIPE_WEBHOOK_SECRET?.trim() ||
    null;
  return secret || null;
}

export function signFulfillToken(sessionId: string, orderId: string, secret?: string): string {
  const key = secret ?? getFulfillSigningSecret();
  if (!key) throw new Error("FULFILL_SIGNING_SECRET is not configured");
  return createHmac("sha256", key).update(`fulfill:${sessionId}:${orderId}`).digest("hex");
}

export function verifyFulfillToken(sessionId: string, orderId: string, token: string, secret?: string): boolean {
  const key = secret ?? getFulfillSigningSecret();
  if (!key || !sessionId || !orderId || !token) return false;
  const expected = signFulfillToken(sessionId, orderId, key);
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(token.trim().toLowerCase(), "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function signHmacSha256(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload, "utf8").digest("hex");
}

export function verifyHmacSha256(payload: string, signatureHeader: string | null, secret: string): boolean {
  if (!signatureHeader || !secret) return false;
  const normalized = signatureHeader.trim().replace(/^sha256=/i, "").toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(normalized)) return false;
  const expected = signHmacSha256(payload, secret);
  return timingSafeEqual(Buffer.from(expected, "utf8"), Buffer.from(normalized, "utf8"));
}

export interface DnsLookupAddress {
  address: string;
  family: number;
}

export type SafeFetchTargetResult =
  | { ok: true; url: string; hostname: string; addresses: string[] }
  | { ok: false; reason: string; code: "INVALID_URL" | "DNS_FAILED" | "PRIVATE_IP_BLOCKED" };

/**
 * Full SSRF & DNS-rebinding defense for server-side fetches:
 * 1. Validates strict public https:// URL via `validateSafeHttpsUrl()`.
 * 2. Resolves ALL A/AAAA DNS records (`dns.lookup(..., { all: true })`).
 * 3. Rejects the target if ANY resolved IP belongs to loopback, RFC1918, link-local,
 *    cloud metadata (169.254.169.254), CGNAT, ULA, or reserved space.
 */
export async function assertSafeFetchTarget(
  rawUrl: unknown,
  options: {
    maxLength?: number;
    lookupImpl?: (hostname: string) => Promise<DnsLookupAddress[]>;
  } = {},
): Promise<SafeFetchTargetResult> {
  const safeUrl = validateSafeHttpsUrl(rawUrl, options.maxLength ?? 500);
  if (!safeUrl) {
    return {
      ok: false,
      code: "INVALID_URL",
      reason: "URL must be a public https:// address with a valid hostname.",
    };
  }

  const parsed = new URL(safeUrl);
  const hostname = parsed.hostname.toLowerCase().replace(/\.$/, "");

  const resolveHost =
    options.lookupImpl ??
    (async (host: string) => {
      const records = await dnsLookup(host, { all: true, verbatim: true });
      return records.map((r) => ({ address: r.address, family: r.family }));
    });

  let records: DnsLookupAddress[];
  try {
    records = await resolveHost(hostname);
  } catch {
    return {
      ok: false,
      code: "DNS_FAILED",
      reason: "Could not resolve target hostname via DNS.",
    };
  }

  if (!Array.isArray(records) || records.length === 0) {
    return {
      ok: false,
      code: "DNS_FAILED",
      reason: "Target hostname returned no DNS records.",
    };
  }

  const addresses: string[] = [];
  for (const record of records) {
    const addr = record?.address?.trim();
    if (!addr || isPrivateOrReservedIp(addr)) {
      return {
        ok: false,
        code: "PRIVATE_IP_BLOCKED",
        reason: "Target hostname resolves to a private, loopback, link-local, or reserved IP address.",
      };
    }
    addresses.push(addr);
  }

  return { ok: true, url: safeUrl, hostname, addresses };
}

export interface SameOriginResult {
  ok: boolean;
  reason?: string;
}

/**
 * CSRF & cross-site abuse guard for mutating and telemetry API routes.
 * Allows same-origin browser requests (`Origin` or `Referer` matching request host / site host)
 * and rejects `Sec-Fetch-Site: cross-site`.
 */
export function assertSameOrigin(
  request: Request,
  options: { allowMissingOrigin?: boolean; extraAllowedHosts?: readonly string[] } = {},
): SameOriginResult {
  const secFetchSite = request.headers.get("sec-fetch-site")?.trim().toLowerCase();
  if (secFetchSite === "cross-site") {
    return { ok: false, reason: "Cross-site requests are not allowed." };
  }

  const allowedHosts = new Set<string>(["framestack.tools", "www.framestack.tools"]);
  try {
    const reqHost = new URL(request.url).hostname.toLowerCase();
    if (reqHost) allowedHosts.add(reqHost);
  } catch {
    // ignore malformed request.url in unit tests
  }
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (siteUrl) {
    try {
      allowedHosts.add(new URL(siteUrl).hostname.toLowerCase());
    } catch {
      // ignore
    }
  }
  for (const host of options.extraAllowedHosts ?? []) {
    if (host) allowedHosts.add(host.toLowerCase());
  }

  const originHeader = request.headers.get("origin")?.trim();
  const refererHeader = request.headers.get("referer")?.trim();
  const candidate = originHeader || refererHeader;

  if (!candidate) {
    if (secFetchSite === "same-origin" || secFetchSite === "none") return { ok: true };
    if (options.allowMissingOrigin) return { ok: true };
    return { ok: false, reason: "Missing Origin header." };
  }

  try {
    const parsed = new URL(candidate);
    const host = parsed.hostname.toLowerCase();
    const isLocalDev = host === "localhost" || host === "127.0.0.1";
    if (allowedHosts.has(host) || (isLocalDev && (allowedHosts.has("localhost") || allowedHosts.has("127.0.0.1")))) {
      return { ok: true };
    }
    if (host.endsWith(".vercel.app") && allowedHosts.has(host)) {
      return { ok: true };
    }
    return { ok: false, reason: "Origin mismatch." };
  } catch {
    return { ok: false, reason: "Invalid Origin header." };
  }
}

const BOT_UA_RE =
  /bot|crawl|spider|slurp|gptbot|claudebot|oai-searchbot|perplexitybot|bytespider|petalbot|ahrefs|semrush|mj12bot|dotbot|blexbot|dataforseo|barkrowler|ccbot|headless|playwright|puppeteer|selenium|phantomjs|curl\/|wget\/|python-requests|python-urllib|httpx|aiohttp|go-http-client|scrapy|axios\/|node-fetch|undici/i;

/** Returns true when a User-Agent clearly belongs to an automated crawler, headless browser, or HTTP script. */
export function isBotUserAgent(userAgent: string | null | undefined): boolean {
  if (!userAgent) return false;
  return BOT_UA_RE.test(userAgent);
}
