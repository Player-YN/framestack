import { getDb, isDbConfigured } from "@/db/index";
import { authMagicLinks } from "@/db/schema";
import { extractClientIp, hashIdentifier } from "@/lib/anti-spam";
import { getTool } from "@/lib/catalog";
import {
  checkFounderDomainMatch,
  generateRawMagicToken,
  hashMagicToken,
  MAGIC_LINK_TTL_MS,
  sendMagicLinkEmail,
} from "@/lib/founder-auth";
import { assertSameOrigin, isBotUserAgent, isValidEmail } from "@/lib/url-safety";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://framestack.tools").replace(/\/$/, "");

export async function POST(request: Request) {
  const origin = assertSameOrigin(request);
  if (!origin.ok) {
    return Response.json({ error: origin.reason, code: "FORBIDDEN_ORIGIN" }, { status: 403 });
  }
  if (isBotUserAgent(request.headers.get("user-agent"))) {
    return Response.json({ error: "Automated auth requests are blocked." }, { status: 403 });
  }

  let body: { email?: unknown; toolSlug?: unknown };
  try {
    body = (await request.json()) as { email?: unknown; toolSlug?: unknown };
  } catch {
    return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (!isValidEmail(body.email)) {
    return Response.json({ error: "Please provide a valid work email address.", code: "INVALID_EMAIL" }, { status: 400 });
  }
  const email = body.email.trim().toLowerCase();

  const rawSlug = typeof body.toolSlug === "string" ? body.toolSlug.trim().toLowerCase() : "";
  const tool = rawSlug ? getTool(rawSlug) : undefined;
  if (rawSlug && !tool) {
    return Response.json({ error: "Unknown tool slug.", code: "TOOL_NOT_FOUND" }, { status: 404 });
  }

  if (tool) {
    const domainCheck = checkFounderDomainMatch(email, tool.url);
    if (!domainCheck.matched) {
      return Response.json(
        {
          error: domainCheck.reason,
          code: "DOMAIN_VERIFICATION_REQUIRED",
          emailDomain: domainCheck.emailDomain,
          toolDomain: domainCheck.toolDomain,
          fallbackOptions: [
            "Use a company email matching the tool's root domain (eTLD+1).",
            "Add <meta name=\"framestack-verify\" content=\"...\"> on your homepage or verify via DNS TXT.",
            "Or email contact@framestack.tools from your Stripe purchase email.",
          ],
        },
        { status: 422 },
      );
    }
  }

  if (!isDbConfigured()) {
    return Response.json(
      {
        error: "Founder portal database is not yet connected.",
        code: "DB_REQUIRED",
        setupHint:
          "Connect Neon Postgres via `vercel install neon` (sets DATABASE_URL), push Drizzle schema, and configure RESEND_API_KEY + FOUNDER_AUTH_SECRET.",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  const rawToken = generateRawMagicToken();
  const tokenHash = hashMagicToken(rawToken);
  const ip = extractClientIp(request.headers);
  const ipHash = hashIdentifier("auth-magic-ip", ip);
  const expiresAt = new Date(Date.now() + MAGIC_LINK_TTL_MS);

  try {
    const db = getDb();
    await db.insert(authMagicLinks).values({
      tokenHash,
      email,
      toolSlug: tool?.slug ?? null,
      ipHash,
      expiresAt,
    });
  } catch (error) {
    console.error("[framestack] magic-link insert failed", {
      message: error instanceof Error ? error.message : String(error),
    });
    return Response.json(
      { error: "Failed to create login link. Ensure Neon migrations are applied.", code: "DB_ERROR" },
      { status: 503 },
    );
  }

  const verifyUrl = `${SITE_URL}/dashboard/verify?token=${encodeURIComponent(rawToken)}`;
  const mailRes = await sendMagicLinkEmail({
    to: email,
    verifyUrl,
    toolName: tool?.name,
  });

  if (!mailRes.ok) {
    return Response.json(
      {
        error: mailRes.error || "Email provider is not configured.",
        code: "EMAIL_NOT_CONFIGURED",
        setupHint: "Set RESEND_API_KEY in Vercel project environment variables to send magic-link emails.",
      },
      { status: 503 },
    );
  }

  return Response.json(
    {
      ok: true,
      message: "Magic sign-in link sent. Check your inbox (expires in 15 minutes).",
      expiresInMinutes: 15,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
