"use server";

import { headers } from "next/headers";
import {
  DEFAULT_MIN_DWELL_MS,
  RATE_LIMITS,
  checkAndRecordRateLimit,
  checkRateLimit,
  extractClientIp,
  isHoneypotTripped,
  normalizeWebsiteHostname,
  recordRateLimitHit,
  verifyFormToken,
  verifyTurnstileIfConfigured,
} from "@/lib/anti-spam";
import { verifyBacklinkOnSite } from "@/lib/backlink-verify";
import { facets, hubs } from "@/lib/catalog";
import { saveInboxRecord } from "@/lib/inbox";
import { isValidPlanId } from "@/lib/stripe-prices";

export type ActionErrorCode = "BACKLINK_REQUIRED" | "RATE_LIMITED" | "BOT_BLOCKED";

export type ActionResult =
  | {
      ok: true;
      id: string;
      submissionId: string;
      stored: "blob" | "file" | "webhook" | "email" | "file+webhook" | "mailto-fallback";
    }
  | { ok: false; error: string; code?: ActionErrorCode; detail?: string };

const categorySlugs = new Set<string>(hubs.map((hub) => hub.slug));
const allowed = (key: string) => new Set(facets.find((f) => f.key === key)?.values ?? []);
const controlOk = allowed("control");
const exportOk = allowed("export");
const hostingOk = allowed("hosting");
const pricingOk = allowed("pricing");

function pick(list: unknown, ok: Set<string>): string[] {
  return Array.isArray(list) ? [...new Set(list.filter((v): v is string => typeof v === "string" && ok.has(v)))].slice(0, 20) : [];
}

function clean(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

function emailOk(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) && value.length <= 200;
}

function websiteOk(value: string): string | null {
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

async function readClientIp(): Promise<string> {
  try {
    const h = await headers();
    return extractClientIp(h);
  } catch {
    return "unknown";
  }
}

export async function applyForListing(input: {
  name: string;
  website: string;
  category: string;
  pricingUrl?: string;
  demoUrl?: string;
  controlSurface?: string[];
  exports?: string[];
  hosting?: string[];
  pricingModel?: string;
  freeTier?: string;
  pitch: string;
  email: string;
  tier?: string;
  companyFax?: string;
  formToken?: string;
  turnstileToken?: string;
}): Promise<ActionResult> {
  // Layer 1: Silent honeypot check (never writes Blob or sends email)
  if (isHoneypotTripped(input.companyFax)) {
    return {
      ok: false,
      code: "BOT_BLOCKED",
      error: "Submission could not be processed. Please reload the page and try again.",
    };
  }

  // Layer 2: HMAC render-time dwell token (>= 3s, <= 24h)
  const tokenCheck = verifyFormToken(input.formToken, DEFAULT_MIN_DWELL_MS);
  if (!tokenCheck.ok) {
    return {
      ok: false,
      code: "BOT_BLOCKED",
      error:
        tokenCheck.reason === "too_fast"
          ? "Submission was sent too quickly. Please review your details for a few seconds and try again."
          : "Form session expired. Please refresh the page and submit again.",
    };
  }

  const clientIp = await readClientIp();

  // Optional Layer 2b: Env-gated Cloudflare Turnstile verification
  const turnstile = await verifyTurnstileIfConfigured(input.turnstileToken, clientIp);
  if (!turnstile.ok) {
    return {
      ok: false,
      code: "BOT_BLOCKED",
      error: "Security verification failed. Please reload the page and try again.",
    };
  }

  const name = clean(input.name, 80);
  const website = websiteOk(clean(input.website, 300));
  const category = clean(input.category, 40);
  const pitch = clean(input.pitch, 500);
  const email = clean(input.email, 200).toLowerCase();
  const tier = clean(input.tier || "free", 64) || "free";

  if (name.length < 2) return { ok: false, error: "Enter the tool name." };
  if (!website) return { ok: false, error: "Enter a website that starts with http:// or https://." };
  if (!categorySlugs.has(category)) return { ok: false, error: "Choose a category." };
  if (pitch.length < 12) return { ok: false, error: "Pitch should be at least a short sentence." };
  if (!emailOk(email)) return { ok: false, error: "Enter a contact email." };
  if (tier !== "free" && !isValidPlanId(tier)) {
    return { ok: false, error: "Choose a valid listing tier." };
  }

  const host = normalizeWebsiteHostname(website);

  // Layer 3: Privacy-safe Blob IP + root-domain rate limiting (free queue)
  if (tier === "free") {
    try {
      const ipQuota = await checkRateLimit({
        bucket: RATE_LIMITS.freeListingPerIpHour.bucket,
        identifier: clientIp,
        maxCount: RATE_LIMITS.freeListingPerIpHour.maxCount,
        windowMs: RATE_LIMITS.freeListingPerIpHour.windowMs,
      });
      if (!ipQuota.allowed) {
        return {
          ok: false,
          code: "RATE_LIMITED",
          error:
            "Too many submissions from this network. Need bulk or instant listings? Use the $9 Instant or $179 Agency 5-Pack.",
        };
      }

      if (host) {
        const hostQuota = await checkRateLimit({
          bucket: RATE_LIMITS.freeListingPerHostDay.bucket,
          identifier: host,
          maxCount: RATE_LIMITS.freeListingPerHostDay.maxCount,
          windowMs: RATE_LIMITS.freeListingPerHostDay.windowMs,
        });
        if (!hostQuota.allowed) {
          return {
            ok: false,
            code: "RATE_LIMITED",
            error:
              "This website was already submitted in the last 24 hours. Need instant publish? Use the $9 Instant or $179 Agency 5-Pack.",
          };
        }
      }

      const probeQuota = await checkRateLimit({
        bucket: RATE_LIMITS.backlinkProbePerIpHour.bucket,
        identifier: clientIp,
        maxCount: RATE_LIMITS.backlinkProbePerIpHour.maxCount,
        windowMs: RATE_LIMITS.backlinkProbePerIpHour.windowMs,
      });
      if (!probeQuota.allowed) {
        return {
          ok: false,
          code: "RATE_LIMITED",
          error:
            "Too many submissions from this network. Need bulk or instant listings? Use the $9 Instant or $179 Agency 5-Pack.",
        };
      }
    } catch (error) {
      console.warn("[framestack] rate-limit pre-check failed", {
        message: error instanceof Error ? error.message : "unknown",
      });
    }

    // Backlink-Gated Free Tier verification
    const backlink = await verifyBacklinkOnSite(website);
    if (!backlink.verified) {
      await recordRateLimitHit({
        bucket: RATE_LIMITS.backlinkProbePerIpHour.bucket,
        identifier: clientIp,
        windowMs: RATE_LIMITS.backlinkProbePerIpHour.windowMs,
      }).catch(() => undefined);

      return {
        ok: false,
        code: "BACKLINK_REQUIRED",
        error:
          "Free queue requires a dofollow 'Listed on FrameStack' badge or link on your homepage first — or skip the badge and go live in <5 min for $9.",
        detail: backlink.reason,
      };
    }
  }

  try {
    const saved = await saveInboxRecord({
      id: crypto.randomUUID(),
      kind: "listing",
      createdAt: new Date().toISOString(),
      name,
      website,
      category,
      pricingUrl: input.pricingUrl ? websiteOk(clean(input.pricingUrl, 300)) : null,
      demoUrl: input.demoUrl ? websiteOk(clean(input.demoUrl, 300)) : null,
      controlSurface: pick(input.controlSurface, controlOk),
      exports: pick(input.exports, exportOk),
      hosting: pick(input.hosting, hostingOk),
      pricingModel: pricingOk.has(String(input.pricingModel)) ? String(input.pricingModel) : "",
      freeTier: ["yes", "no", "unknown"].includes(String(input.freeTier)) ? String(input.freeTier) : "unknown",
      pitch,
      email,
      tier,
    });

    if (tier === "free") {
      await Promise.all([
        recordRateLimitHit({
          bucket: RATE_LIMITS.freeListingPerIpHour.bucket,
          identifier: clientIp,
          windowMs: RATE_LIMITS.freeListingPerIpHour.windowMs,
        }).catch(() => undefined),
        host
          ? recordRateLimitHit({
              bucket: RATE_LIMITS.freeListingPerHostDay.bucket,
              identifier: host,
              windowMs: RATE_LIMITS.freeListingPerHostDay.windowMs,
            }).catch(() => undefined)
          : Promise.resolve(),
      ]);
    }

    return { ok: true, id: saved.id, submissionId: saved.id, stored: saved.stored };
  } catch {
    return { ok: false, error: "We could not save the application. Try again in a moment." };
  }
}

export async function joinNewsletter(input: {
  email: string;
  companyFax?: string;
  formToken?: string;
  turnstileToken?: string;
}): Promise<ActionResult> {
  if (isHoneypotTripped(input.companyFax)) {
    return {
      ok: false,
      code: "BOT_BLOCKED",
      error: "Unable to process request.",
    };
  }

  const tokenCheck = verifyFormToken(input.formToken, DEFAULT_MIN_DWELL_MS);
  if (!tokenCheck.ok) {
    return {
      ok: false,
      code: "BOT_BLOCKED",
      error:
        tokenCheck.reason === "too_fast"
          ? "Please wait a moment before joining the waitlist."
          : "Session expired. Please reload the page and try again.",
    };
  }

  const clientIp = await readClientIp();

  const turnstile = await verifyTurnstileIfConfigured(input.turnstileToken, clientIp);
  if (!turnstile.ok) {
    return {
      ok: false,
      code: "BOT_BLOCKED",
      error: "Security verification failed. Please reload and try again.",
    };
  }

  const email = clean(input.email, 200).toLowerCase();
  if (!emailOk(email)) return { ok: false, error: "Enter an email address." };

  try {
    const quota = await checkAndRecordRateLimit({
      bucket: RATE_LIMITS.newsletterPerIpHour.bucket,
      identifier: clientIp,
      maxCount: RATE_LIMITS.newsletterPerIpHour.maxCount,
      windowMs: RATE_LIMITS.newsletterPerIpHour.windowMs,
    });
    if (!quota.allowed) {
      return {
        ok: false,
        code: "RATE_LIMITED",
        error: "Too many signups from this network. Please try again later.",
      };
    }
  } catch (error) {
    console.warn("[framestack] newsletter rate-limit check failed", {
      message: error instanceof Error ? error.message : "unknown",
    });
  }

  try {
    const saved = await saveInboxRecord({
      id: crypto.randomUUID(),
      kind: "newsletter",
      createdAt: new Date().toISOString(),
      email,
    });
    return { ok: true, id: saved.id, submissionId: saved.id, stored: saved.stored };
  } catch {
    return { ok: false, error: "We could not save that address. Try again in a moment." };
  }
}
