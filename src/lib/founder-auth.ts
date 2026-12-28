/**
 * Passwordless Founder Domain-Verified Auth + Revocable JWT Sessions (`$0 Auth SaaS`).
 *
 * Security invariants:
 * - Strict eTLD+1 domain match via `tldts` blocking free email & shared hosting domains.
 * - 15-min single-use SHA-256 hashed tokens verified ONLY via `POST /api/auth/verify` (anti-scanner).
 * - 14-day `jose` HS256 JWT stored in `__Host-fs_session` (prod HTTPS) / `fs_session` (local dev)
 *   backed by `founder_sessions.jti` for instant revocation on logout.
 * - Strict Editorial Firewall allowlist separating founder-editable metadata from verified capability claims.
 */
import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, isNull } from "drizzle-orm";
import { SignJWT, jwtVerify } from "jose";
import { getDomain } from "tldts";
import { getDb, isDbConfigured } from "@/db/index";
import { founderSessions, founders, toolClaims } from "@/db/schema";

export const SESSION_COOKIE_PROD = "__Host-fs_session";
export const SESSION_COOKIE_DEV = "fs_session";
export const SESSION_TTL_SECONDS = 14 * 24 * 60 * 60; // 14 days
export const MAGIC_LINK_TTL_MS = 15 * 60 * 1000; // 15 minutes

const FROM_ADDRESS = "FrameStack Team <contact@framestack.tools>";
const SUPPORT_EMAIL = "contact@framestack.tools";

/** Multi-tenant email/hosting domains that CANNOT auto-verify domain ownership. */
export const BLOCKED_SHARED_DOMAINS = new Set<string>([
  "gmail.com",
  "googlemail.com",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "msn.com",
  "yahoo.com",
  "icloud.com",
  "me.com",
  "proton.me",
  "protonmail.com",
  "fastmail.com",
  "zoho.com",
  "qq.com",
  "163.com",
  "126.com",
  "foxmail.com",
  "sina.com",
  "github.com",
  "github.io",
  "gitlab.com",
  "bitbucket.org",
  "vercel.app",
  "netlify.app",
  "pages.dev",
  "workers.dev",
  "huggingface.co",
  "notion.site",
  "notion.so",
  "framer.website",
  "framer.ai",
  "webflow.io",
  "substack.com",
  "medium.com",
  "discord.gg",
  "discord.com",
  "x.com",
  "twitter.com",
  "youtube.com",
  "youtu.be",
  "pypi.org",
  "npmjs.com",
]);

/** Fields founders are permitted to edit in `/dashboard` (stored in `tool_overrides`). */
export const FOUNDER_EDITABLE_FIELDS = new Set<string>([
  "tagline",
  "taglineZh",
  "demoUrl",
  "demoType",
  "pricingUrl",
  "logoUrl",
  "promoCode",
  "promoText",
  "officialResources",
]);

/**
 * Evidence-backed catalog capability fields strictly protected by the Editorial Firewall.
 * Founders CANNOT overwrite these directly via PATCH; they must submit official doc URLs for audit.
 */
export const EDITORIAL_PROTECTED_FIELDS = new Set<string>([
  "controlSurface",
  "exports",
  "autonomy",
  "editOps",
  "inputs",
  "hosting",
  "pricingModel",
  "freeTier",
  "openSource",
  "license",
  "evidence",
  "verified_at",
  "categories",
  "paidTier",
  "adFree",
  "freeNofollow",
]);

export function extractRegistrableDomain(input: string): string | null {
  if (!input || typeof input !== "string") return null;
  const trimmed = input.trim().toLowerCase();
  if (!trimmed) return null;
  const domain = getDomain(trimmed, { allowPrivateDomains: false });
  return domain ? domain.toLowerCase() : null;
}

export function isBlockedSharedDomain(domain: string | null): boolean {
  if (!domain) return true;
  return BLOCKED_SHARED_DOMAINS.has(domain.toLowerCase());
}

export interface DomainMatchResult {
  matched: boolean;
  emailDomain: string | null;
  toolDomain: string | null;
  reason?: string;
  fallbackRequired?: boolean;
}

/**
 * Verifies strict eTLD+1 domain match between a founder email and a tool's official URL,
 * explicitly rejecting free webmail and multi-tenant hosting domains (`gmail.com`, `github.com`, etc.).
 */
export function checkFounderDomainMatch(email: string, toolUrl: string): DomainMatchResult {
  const emailParts = email.trim().toLowerCase().split("@");
  if (emailParts.length !== 2 || !emailParts[1]) {
    return { matched: false, emailDomain: null, toolDomain: null, reason: "Invalid email address." };
  }
  const emailDomain = extractRegistrableDomain(emailParts[1]);
  const toolDomain = extractRegistrableDomain(toolUrl);

  if (!emailDomain || isBlockedSharedDomain(emailDomain)) {
    return {
      matched: false,
      emailDomain,
      toolDomain,
      fallbackRequired: true,
      reason: `Personal or shared domains (${emailDomain ?? emailParts[1]}) cannot auto-verify ownership. Use your company domain email or verify via DNS TXT / meta tag / Stripe receipt.`,
    };
  }

  if (!toolDomain || isBlockedSharedDomain(toolDomain)) {
    return {
      matched: false,
      emailDomain,
      toolDomain,
      fallbackRequired: true,
      reason: `This listing is hosted on a shared domain (${toolDomain ?? "unknown"}) and requires DNS TXT, HTML meta-tag, or Stripe order verification.`,
    };
  }

  if (emailDomain !== toolDomain) {
    return {
      matched: false,
      emailDomain,
      toolDomain,
      fallbackRequired: true,
      reason: `Email domain (${emailDomain}) does not match the tool's verified root domain (${toolDomain}).`,
    };
  }

  return { matched: true, emailDomain, toolDomain };
}

export function generateRawMagicToken(): string {
  return randomBytes(32).toString("hex");
}

export function hashMagicToken(rawToken: string): string {
  return createHash("sha256").update(rawToken.trim(), "utf8").digest("hex");
}

function getJwtSecretBytes(): Uint8Array {
  const secret =
    process.env.FOUNDER_AUTH_SECRET?.trim() ||
    process.env.FULFILL_SIGNING_SECRET?.trim() ||
    process.env.CRON_SECRET?.trim();
  if (!secret) {
    throw new Error("FOUNDER_AUTH_SECRET (or FULFILL_SIGNING_SECRET) is not configured.");
  }
  return new TextEncoder().encode(secret);
}

export interface FounderSessionPayload {
  sub: string; // founder.id (UUID)
  jti: string; // founder_sessions.id (UUID)
  email: string;
}

export async function mintSessionJwt(payload: FounderSessionPayload): Promise<string> {
  return new SignJWT({ email: payload.email })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setJti(payload.jti)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(getJwtSecretBytes());
}

export async function verifySessionJwt(token: string): Promise<FounderSessionPayload | null> {
  if (!token || typeof token !== "string") return null;
  try {
    const { payload } = await jwtVerify(token, getJwtSecretBytes(), { algorithms: ["HS256"] });
    if (
      typeof payload.sub !== "string" ||
      typeof payload.jti !== "string" ||
      typeof payload.email !== "string"
    ) {
      return null;
    }
    return { sub: payload.sub, jti: payload.jti, email: payload.email };
  } catch {
    return null;
  }
}

export function isSecureOrigin(request: Request): boolean {
  try {
    const parsed = new URL(request.url);
    if (parsed.protocol === "https:") return true;
  } catch {
    // ignore
  }
  return request.headers.get("x-forwarded-proto")?.toLowerCase() === "https";
}

export function buildSessionSetCookie(token: string, secure: boolean): string {
  const name = secure ? SESSION_COOKIE_PROD : SESSION_COOKIE_DEV;
  const parts = [
    `${name}=${token}`,
    "HttpOnly",
    "SameSite=Lax",
    "Path=/",
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export function buildClearSessionCookies(secure: boolean): string[] {
  const cookies = [`${SESSION_COOKIE_DEV}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`];
  if (secure) {
    cookies.push(`${SESSION_COOKIE_PROD}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`);
  }
  return cookies;
}

export function readSessionTokenFromRequest(request: Request): string | null {
  const header = request.headers.get("cookie") || "";
  if (!header) return null;
  const pairs = header.split(";");
  let fallback: string | null = null;
  for (const part of pairs) {
    const eqIdx = part.indexOf("=");
    if (eqIdx === -1) continue;
    const name = part.slice(0, eqIdx).trim();
    const val = part.slice(eqIdx + 1).trim();
    if (name === SESSION_COOKIE_PROD && val) return val;
    if (name === SESSION_COOKIE_DEV && val) fallback = val;
  }
  return fallback;
}

export interface AuthenticatedFounder {
  founderId: string;
  sessionId: string;
  email: string;
  name: string | null;
  claimedSlugs: string[];
}

/**
 * Validates the signed JWT cookie against Neon `founder_sessions` (checking expiry + revocation)
 * and returns the founder + verified claimed tool slugs.
 */
export async function getAuthenticatedFounder(
  request: Request,
): Promise<{ status: "ok"; founder: AuthenticatedFounder } | { status: "unauthenticated" } | { status: "db_required" }> {
  if (!isDbConfigured()) {
    return { status: "db_required" };
  }

  const token = readSessionTokenFromRequest(request);
  if (!token) return { status: "unauthenticated" };

  const claims = await verifySessionJwt(token);
  if (!claims) return { status: "unauthenticated" };

  const db = getDb();
  const sessionRows = await db
    .select({
      sessionId: founderSessions.id,
      founderId: founders.id,
      email: founders.email,
      name: founders.name,
    })
    .from(founderSessions)
    .innerJoin(founders, eq(founderSessions.founderId, founders.id))
    .where(
      and(
        eq(founderSessions.id, claims.jti),
        eq(founderSessions.founderId, claims.sub),
        isNull(founderSessions.revokedAt),
        gt(founderSessions.expiresAt, new Date()),
      ),
    )
    .limit(1);

  const row = sessionRows[0];
  if (!row) return { status: "unauthenticated" };

  const toolClaimRows = await db
    .select({ toolSlug: toolClaims.toolSlug })
    .from(toolClaims)
    .where(and(eq(toolClaims.founderId, row.founderId), eq(toolClaims.status, "verified")));

  return {
    status: "ok",
    founder: {
      founderId: row.founderId,
      sessionId: row.sessionId,
      email: row.email,
      name: row.name,
      claimedSlugs: toolClaimRows.map((c) => c.toolSlug),
    },
  };
}

export async function sendMagicLinkEmail(params: {
  to: string;
  verifyUrl: string;
  toolName?: string;
}): Promise<{ ok: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { ok: false, error: "RESEND_API_KEY is not configured." };
  }

  const subject = params.toolName
    ? `Sign in to manage ${params.toolName} on FrameStack`
    : "Your FrameStack Founder Portal sign-in link";

  const text = [
    "Hi there,",
    "",
    params.toolName
      ? `Click the link below to verify your domain and manage ${params.toolName} on FrameStack:`
      : "Click the link below to sign in to your FrameStack Founder Portal:",
    "",
    params.verifyUrl,
    "",
    "This single-use link expires in 15 minutes.",
    "If you did not request this link, you can safely ignore this email.",
    "",
    "— FrameStack Team",
  ].join("\n");

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: FROM_ADDRESS,
        to: [params.to],
        reply_to: SUPPORT_EMAIL,
        subject,
        text,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      return { ok: false, error: `Resend HTTP ${res.status}` };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Failed to dispatch email via Resend." };
  }
}
