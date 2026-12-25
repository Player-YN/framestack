import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { getStorageBackend } from "@/lib/order-store";

export const DEFAULT_MIN_DWELL_MS = 3000;
export const DEFAULT_MAX_AGE_MS = 24 * 60 * 60 * 1000;
export const HOUR_MS = 60 * 60 * 1000;
export const DAY_MS = 24 * 60 * 60 * 1000;

export const RATE_LIMITS = {
  freeListingPerIpHour: { bucket: "free-ip", maxCount: 2, windowMs: HOUR_MS },
  freeListingPerHostDay: { bucket: "free-host", maxCount: 1, windowMs: DAY_MS },
  backlinkProbePerIpHour: { bucket: "probe-ip", maxCount: 6, windowMs: HOUR_MS },
  newsletterPerIpHour: { bucket: "newsletter-ip", maxCount: 3, windowMs: HOUR_MS },
} as const;

export function getFormTokenSecret(env: Record<string, string | undefined> = process.env): string {
  return env.FULFILL_SIGNING_SECRET?.trim() || env.CRON_SECRET?.trim() || "framestack-form-v1";
}

export function isHoneypotTripped(value: unknown): boolean {
  return typeof value === "string" && value.trim().length > 0;
}

function signTokenParts(issuedAtMs: number, nonce: string, secret: string): string {
  return createHmac("sha256", secret).update(`form-token:${issuedAtMs}:${nonce}`).digest("hex");
}

/**
 * Generates an HMAC-signed render-time token (`{issuedAtMs}.{nonce}.{sigHex}`)
 * used to verify human form dwell time (>= 3s) and reject replay (> 24h).
 */
export function createFormToken(nowMs = Date.now(), secret?: string): string {
  const key = secret ?? getFormTokenSecret();
  const nonce = randomBytes(8).toString("hex");
  const sig = signTokenParts(nowMs, nonce, key);
  return `${nowMs}.${nonce}.${sig}`;
}

export interface FormTokenCheck {
  ok: boolean;
  reason?: "missing" | "malformed" | "invalid_signature" | "too_fast" | "expired";
  ageMs?: number;
}

export function verifyFormToken(
  token: unknown,
  minDwellMs = DEFAULT_MIN_DWELL_MS,
  options: { maxAgeMs?: number; nowMs?: number; secret?: string } = {},
): FormTokenCheck {
  if (typeof token !== "string" || !token.trim()) {
    return { ok: false, reason: "missing" };
  }
  const parts = token.trim().split(".");
  if (parts.length !== 3) {
    return { ok: false, reason: "malformed" };
  }
  const [tsRaw, nonce, sigRaw] = parts;
  if (!/^\d{10,16}$/.test(tsRaw) || !/^[0-9a-f]{8,64}$/i.test(nonce) || !/^[0-9a-f]{64}$/i.test(sigRaw)) {
    return { ok: false, reason: "malformed" };
  }
  const issuedAtMs = Number(tsRaw);
  if (!Number.isFinite(issuedAtMs)) {
    return { ok: false, reason: "malformed" };
  }

  const key = options.secret ?? getFormTokenSecret();
  const expected = signTokenParts(issuedAtMs, nonce, key);
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(sigRaw.toLowerCase(), "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return { ok: false, reason: "invalid_signature" };
  }

  const nowMs = options.nowMs ?? Date.now();
  const maxAgeMs = options.maxAgeMs ?? DEFAULT_MAX_AGE_MS;
  const ageMs = nowMs - issuedAtMs;

  if (ageMs < minDwellMs) {
    return { ok: false, reason: "too_fast", ageMs };
  }
  if (ageMs > maxAgeMs) {
    return { ok: false, reason: "expired", ageMs };
  }
  return { ok: true, ageMs };
}

export function extractClientIp(
  headerGetter: { get(name: string): string | null } | null | undefined,
): string {
  if (!headerGetter) return "unknown";
  const forwarded = headerGetter.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = headerGetter.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}

export function hashIdentifier(namespace: string, raw: string): string {
  return createHash("sha256")
    .update(`${namespace}:${raw.trim().toLowerCase()}`)
    .digest("hex")
    .slice(0, 32);
}

export function normalizeWebsiteHostname(rawUrl: string): string | null {
  try {
    const host = new URL(rawUrl).hostname.toLowerCase().replace(/\.$/, "").replace(/^www\./, "");
    return host || null;
  } catch {
    return null;
  }
}

interface RateLimitState {
  timestamps: number[];
}

function rateLimitPath(bucket: string, identifier: string): string {
  const safeBucket = bucket.replace(/[^a-z0-9_-]/gi, "");
  return `ratelimit/${safeBucket}/${hashIdentifier(safeBucket, identifier)}.json`;
}

export async function checkRateLimit(options: {
  bucket: string;
  identifier: string;
  maxCount: number;
  windowMs: number;
  nowMs?: number;
}): Promise<{ allowed: boolean; count: number; remaining: number }> {
  const nowMs = options.nowMs ?? Date.now();
  const cutoff = nowMs - options.windowMs;
  const pathname = rateLimitPath(options.bucket, options.identifier);
  const state = await getStorageBackend().readJson<RateLimitState>(pathname);
  const recent = (state?.timestamps ?? []).filter(
    (ts) => typeof ts === "number" && Number.isFinite(ts) && ts >= cutoff && ts <= nowMs + 60_000,
  );
  return {
    allowed: recent.length < options.maxCount,
    count: recent.length,
    remaining: Math.max(0, options.maxCount - recent.length),
  };
}

export async function recordRateLimitHit(options: {
  bucket: string;
  identifier: string;
  windowMs: number;
  nowMs?: number;
}): Promise<number> {
  const nowMs = options.nowMs ?? Date.now();
  const cutoff = nowMs - options.windowMs;
  const pathname = rateLimitPath(options.bucket, options.identifier);
  const backend = getStorageBackend();
  const state = await backend.readJson<RateLimitState>(pathname);
  const recent = (state?.timestamps ?? []).filter(
    (ts) => typeof ts === "number" && Number.isFinite(ts) && ts >= cutoff && ts <= nowMs + 60_000,
  );
  recent.push(nowMs);
  await backend.writeJson(pathname, { timestamps: recent }, { allowOverwrite: true });
  return recent.length;
}

export async function checkAndRecordRateLimit(options: {
  bucket: string;
  identifier: string;
  maxCount: number;
  windowMs: number;
  nowMs?: number;
}): Promise<{ allowed: boolean; count: number; remaining: number }> {
  const check = await checkRateLimit(options);
  if (!check.allowed) return check;
  const nextCount = await recordRateLimitHit(options);
  return {
    allowed: true,
    count: nextCount,
    remaining: Math.max(0, options.maxCount - nextCount),
  };
}

/**
 * Optional Cloudflare Turnstile verification hook.
 * Graceful no-op when `TURNSTILE_SECRET_KEY` is unset.
 */
export async function verifyTurnstileIfConfigured(
  token: unknown,
  remoteIp?: string,
  options: { env?: Record<string, string | undefined>; fetchImpl?: typeof fetch } = {},
): Promise<{ ok: boolean; skipped?: boolean; reason?: string }> {
  const secret = (options.env ?? process.env).TURNSTILE_SECRET_KEY?.trim();
  if (!secret) {
    return { ok: true, skipped: true };
  }
  if (typeof token !== "string" || !token.trim()) {
    return { ok: false, reason: "Missing Turnstile verification token." };
  }

  const fetchImpl = options.fetchImpl ?? fetch;
  const form = new URLSearchParams({
    secret,
    response: token.trim(),
  });
  if (remoteIp && remoteIp !== "unknown") {
    form.set("remoteip", remoteIp);
  }

  try {
    const res = await fetchImpl("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString(),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      return { ok: false, reason: `Turnstile verification HTTP ${res.status}` };
    }
    const data = (await res.json()) as { success?: boolean; "error-codes"?: string[] };
    if (!data.success) {
      return { ok: false, reason: (data["error-codes"] ?? ["verification-failed"]).join(",") };
    }
    return { ok: true };
  } catch {
    return { ok: false, reason: "Turnstile verification request failed." };
  }
}
