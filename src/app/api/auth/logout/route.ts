import { eq } from "drizzle-orm";
import { getDb, isDbConfigured } from "@/db/index";
import { founderSessions } from "@/db/schema";
import {
  buildClearSessionCookies,
  isSecureOrigin,
  readSessionTokenFromRequest,
  verifySessionJwt,
} from "@/lib/founder-auth";
import { assertSameOrigin } from "@/lib/url-safety";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const origin = assertSameOrigin(request);
  if (!origin.ok) {
    return Response.json({ error: origin.reason, code: "FORBIDDEN_ORIGIN" }, { status: 403 });
  }

  const token = readSessionTokenFromRequest(request);
  if (token && isDbConfigured()) {
    try {
      const claims = await verifySessionJwt(token);
      if (claims?.jti) {
        const db = getDb();
        await db
          .update(founderSessions)
          .set({ revokedAt: new Date() })
          .where(eq(founderSessions.id, claims.jti));
      }
    } catch {
      // Clear client cookies regardless of DB state
    }
  }

  const headers = new Headers({ "Cache-Control": "no-store" });
  for (const cookie of buildClearSessionCookies(isSecureOrigin(request))) {
    headers.append("Set-Cookie", cookie);
  }

  return Response.json({ ok: true }, { headers });
}
