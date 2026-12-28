import { randomUUID } from "node:crypto";
import { and, eq, gt, isNull } from "drizzle-orm";
import { getDb, isDbConfigured } from "@/db/index";
import { authMagicLinks, founderSessions, founders, toolClaims } from "@/db/schema";
import { extractClientIp, hashIdentifier } from "@/lib/anti-spam";
import { getTool } from "@/lib/catalog";
import {
  buildSessionSetCookie,
  checkFounderDomainMatch,
  hashMagicToken,
  isSecureOrigin,
  mintSessionJwt,
  SESSION_TTL_SECONDS,
} from "@/lib/founder-auth";
import { assertSameOrigin } from "@/lib/url-safety";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Anti-scanner POST-only magic-link token consumption.
 * Corporate email link scanners issue GET prefetches, which NEVER hit this POST handler.
 */
export async function POST(request: Request) {
  const origin = assertSameOrigin(request);
  if (!origin.ok) {
    return Response.json({ error: origin.reason, code: "FORBIDDEN_ORIGIN" }, { status: 403 });
  }

  if (!isDbConfigured()) {
    return Response.json(
      {
        error: "Founder portal database is not connected.",
        code: "DB_REQUIRED",
        setupHint: "Connect Neon Postgres via `vercel install neon` and push `src/db/schema.ts`.",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  let body: { token?: unknown };
  try {
    body = (await request.json()) as { token?: unknown };
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const rawToken = typeof body.token === "string" ? body.token.trim() : "";
  if (!/^[0-9a-f]{64}$/i.test(rawToken)) {
    return Response.json({ error: "Invalid or malformed magic-link token.", code: "INVALID_TOKEN" }, { status: 400 });
  }

  const tokenHash = hashMagicToken(rawToken);
  const now = new Date();

  try {
    const db = getDb();

    // Atomic single-use consumption
    const consumed = await db
      .update(authMagicLinks)
      .set({ usedAt: now })
      .where(
        and(
          eq(authMagicLinks.tokenHash, tokenHash),
          isNull(authMagicLinks.usedAt),
          gt(authMagicLinks.expiresAt, now),
        ),
      )
      .returning();

    const link = consumed[0];
    if (!link) {
      return Response.json(
        { error: "This magic link has expired or was already used.", code: "TOKEN_EXPIRED_OR_USED" },
        { status: 401 },
      );
    }

    // Upsert founder record
    const existingFounder = await db
      .select()
      .from(founders)
      .where(eq(founders.email, link.email))
      .limit(1);

    let founderId: string;
    if (existingFounder[0]) {
      founderId = existingFounder[0].id;
      await db
        .update(founders)
        .set({ lastLoginAt: now })
        .where(eq(founders.id, founderId));
    } else {
      const inserted = await db
        .insert(founders)
        .values({ email: link.email, lastLoginAt: now })
        .returning({ id: founders.id });
      founderId = inserted[0].id;
    }

    // Auto-verify tool claim if link carried a domain-matched toolSlug
    if (link.toolSlug) {
      const tool = getTool(link.toolSlug);
      if (tool) {
        const domainCheck = checkFounderDomainMatch(link.email, tool.url);
        if (domainCheck.matched && domainCheck.toolDomain) {
          await db
            .insert(toolClaims)
            .values({
              founderId,
              toolSlug: tool.slug,
              verifiedDomain: domainCheck.toolDomain,
              verificationMethod: "domain_email",
              status: "verified",
              verifiedAt: now,
            })
            .onConflictDoUpdate({
              target: [toolClaims.founderId, toolClaims.toolSlug],
              set: {
                status: "verified",
                verifiedAt: now,
              },
            });
        }
      }
    }

    // Create revocable 14-day session
    const sessionId = randomUUID();
    const ipHash = hashIdentifier("session-ip", extractClientIp(request.headers));
    const uaHash = hashIdentifier("session-ua", request.headers.get("user-agent") || "unknown");
    const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);

    await db.insert(founderSessions).values({
      id: sessionId,
      founderId,
      ipHash,
      uaHash,
      expiresAt,
    });

    const jwt = await mintSessionJwt({
      sub: founderId,
      jti: sessionId,
      email: link.email,
    });

    const headers = new Headers({
      "Cache-Control": "no-store",
      "Set-Cookie": buildSessionSetCookie(jwt, isSecureOrigin(request)),
    });

    return Response.json(
      {
        ok: true,
        email: link.email,
        toolSlug: link.toolSlug,
      },
      { headers },
    );
  } catch (error) {
    console.error("[framestack] magic-link verify failed", {
      message: error instanceof Error ? error.message : String(error),
    });
    return Response.json({ error: "Verification failed due to a server error." }, { status: 500 });
  }
}
