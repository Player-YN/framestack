import { validateSafeHttpsUrl } from "@/lib/url-safety";

export interface BacklinkVerifyResult {
  verified: boolean;
  reason?: string;
  matchedHref?: string;
}

export interface BacklinkVerifyOptions {
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  maxBytes?: number;
  maxRedirects?: number;
}

const DEFAULT_TIMEOUT_MS = 6000;
const DEFAULT_MAX_BYTES = 512 * 1024;
const DEFAULT_MAX_REDIRECTS = 3;
const USER_AGENT =
  "Mozilla/5.0 (compatible; FrameStackVerifier/1.0; +https://framestack.tools/badge)";

const FRAMESTACK_HOSTS = new Set(["framestack.tools", "www.framestack.tools"]);

function decodeBasicEntities(value: string): string {
  return value
    .replace(/&amp;/gi, "&")
    .replace(/&#x2f;/gi, "/")
    .replace(/&#47;/gi, "/");
}

function readAttr(attrs: string, name: string): string | null {
  const re = new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'=<>` + "`" + `]+))`, "i");
  const match = re.exec(attrs);
  if (!match) return null;
  return (match[1] ?? match[2] ?? match[3] ?? "").trim();
}

function isDofollowRel(relAttr: string | null): boolean {
  if (!relAttr) return true;
  const tokens = relAttr
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  return !tokens.includes("nofollow");
}

function isFramestackHref(rawHref: string): string | null {
  const decoded = decodeBasicEntities(rawHref.trim());
  if (!decoded) return null;
  let parsed: URL;
  try {
    parsed = new URL(decoded);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:") return null;
  if (!FRAMESTACK_HOSTS.has(parsed.hostname.toLowerCase())) return null;
  return parsed.toString();
}

/**
 * Scans HTML for at least one anchor `<a ... href="https://framestack.tools...">`
 * (or `https://www.framestack.tools...`, any path) whose `rel` attribute does NOT
 * contain `nofollow`. Ignores links inside comments, scripts, and styles.
 */
export function hasDofollowFramestackLink(html: string): {
  verified: boolean;
  matchedHref?: string;
  foundNofollowOnly?: boolean;
} {
  if (!html) return { verified: false };

  const cleaned = html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, " ");

  const anchorRegex = /<a\b([^>]*)>/gi;
  let foundNofollowOnly = false;
  let match: RegExpExecArray | null;

  while ((match = anchorRegex.exec(cleaned)) !== null) {
    const attrs = match[1] ?? "";
    const hrefAttr = readAttr(attrs, "href");
    if (!hrefAttr) continue;
    const matchedHref = isFramestackHref(hrefAttr);
    if (!matchedHref) continue;

    const relAttr = readAttr(attrs, "rel");
    if (isDofollowRel(relAttr)) {
      return { verified: true, matchedHref };
    }
    foundNofollowOnly = true;
  }

  return { verified: false, foundNofollowOnly };
}

async function readResponseUpTo(response: Response, maxBytes: number): Promise<string> {
  if (!response.body || typeof response.body.getReader !== "function") {
    const full = await response.text();
    return full.slice(0, maxBytes);
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;

  try {
    while (received < maxBytes) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value || value.byteLength === 0) continue;
      const remaining = maxBytes - received;
      if (value.byteLength <= remaining) {
        chunks.push(value);
        received += value.byteLength;
      } else {
        chunks.push(value.subarray(0, remaining));
        received += remaining;
        break;
      }
    }
  } finally {
    await reader.cancel().catch(() => undefined);
  }

  const merged = new Uint8Array(received);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder("utf-8", { fatal: false }).decode(merged);
}

/**
 * SSRF-safe check that fetches a vendor homepage (6s timeout, max 512KB HTML)
 * and verifies a dofollow link to https://framestack.tools (or www.framestack.tools).
 */
export async function verifyBacklinkOnSite(
  websiteUrl: string,
  options: BacklinkVerifyOptions = {},
): Promise<BacklinkVerifyResult> {
  const safeInitial = validateSafeHttpsUrl(websiteUrl);
  if (!safeInitial) {
    return {
      verified: false,
      reason: "Website URL must be a public https:// URL.",
    };
  }

  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const maxBytes = options.maxBytes ?? DEFAULT_MAX_BYTES;
  const maxRedirects = options.maxRedirects ?? DEFAULT_MAX_REDIRECTS;

  let currentUrl = safeInitial;

  for (let hop = 0; hop <= maxRedirects; hop += 1) {
    let response: Response;
    try {
      response = await fetchImpl(currentUrl, {
        method: "GET",
        redirect: "manual",
        headers: {
          "User-Agent": USER_AGENT,
          Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8",
          "Accept-Language": "en-US,en;q=0.9",
        },
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (error) {
      const msg = error instanceof Error ? error.name : "fetch_error";
      return {
        verified: false,
        reason:
          msg === "TimeoutError" || msg === "AbortError"
            ? "Could not reach your homepage within 6 seconds."
            : "Could not fetch your homepage to verify the FrameStack backlink.",
      };
    }

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location || hop === maxRedirects) {
        return {
          verified: false,
          reason: "Homepage returned too many redirects while verifying the backlink.",
        };
      }
      let nextUrl: string;
      try {
        nextUrl = new URL(location, currentUrl).toString();
      } catch {
        return { verified: false, reason: "Homepage redirected to an invalid URL." };
      }
      const safeNext = validateSafeHttpsUrl(nextUrl);
      if (!safeNext) {
        return { verified: false, reason: "Homepage redirected to a non-public or non-HTTPS URL." };
      }
      currentUrl = safeNext;
      continue;
    }

    if (response.status < 200 || response.status >= 300) {
      return {
        verified: false,
        reason: `Homepage returned HTTP ${response.status} while checking for the FrameStack link.`,
      };
    }

    const contentType = (response.headers.get("content-type") || "").toLowerCase();
    if (contentType && !contentType.includes("text/html") && !contentType.includes("application/xhtml")) {
      return {
        verified: false,
        reason: "Homepage did not return HTML content.",
      };
    }

    let html: string;
    try {
      html = await readResponseUpTo(response, maxBytes);
    } catch {
      return {
        verified: false,
        reason: "Failed reading homepage HTML during backlink verification.",
      };
    }

    const check = hasDofollowFramestackLink(html);
    if (check.verified) {
      return { verified: true, matchedHref: check.matchedHref };
    }
    if (check.foundNofollowOnly) {
      return {
        verified: false,
        reason:
          'Found a link to framestack.tools, but it includes rel="nofollow". Please remove nofollow so it is a dofollow link.',
      };
    }
    return {
      verified: false,
      reason: "No dofollow link to https://framestack.tools was found on your homepage.",
    };
  }

  return {
    verified: false,
    reason: "Could not verify the FrameStack backlink on your homepage.",
  };
}
