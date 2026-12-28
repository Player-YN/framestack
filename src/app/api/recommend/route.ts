import { after } from "next/server";
import { sql } from "drizzle-orm";
import { getDb, isDbConfigured } from "@/db/index";
import { rateLimits } from "@/db/schema";
import { extractClientIp, hashIdentifier } from "@/lib/anti-spam";
import {
  MAX_RECOMMEND_QUERY_LENGTH,
  persistRecommendCache,
  runRecommendEngine,
  type RecommendRequestInput,
} from "@/lib/recommend-engine";
import { assertSameOrigin, isBotUserAgent } from "@/lib/url-safety";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PER_MINUTE_LIMIT = 10;
const PER_DAY_LIMIT = 40;

// In-process fallback limiter when Neon DB is not configured
const memLimiter = new Map<string, { count: number; expiresAt: number }>();

async function consumeRateLimitBucket(
  bucketKey: string,
  limit: number,
  windowMs: number,
): Promise<{ allowed: boolean; count: number }> {
  const now = Date.now();
  const expiresAt = new Date(now + windowMs);

  if (isDbConfigured()) {
    try {
      const db = getDb();
      const rows = await db
        .insert(rateLimits)
        .values({ bucketKey, count: 1, expiresAt })
        .onConflictDoUpdate({
          target: rateLimits.bucketKey,
          set: {
            count: sql`CASE WHEN ${rateLimits.expiresAt} <= NOW() THEN 1 ELSE ${rateLimits.count} + 1 END`,
            expiresAt: sql`CASE WHEN ${rateLimits.expiresAt} <= NOW() THEN ${expiresAt} ELSE ${rateLimits.expiresAt} END`,
          },
        })
        .returning({ count: rateLimits.count });
      const count = rows[0]?.count ?? 1;
      return { allowed: count <= limit, count };
    } catch {
      // Fall back to in-memory limiter if table isn't migrated yet
    }
  }

  const current = memLimiter.get(bucketKey);
  if (!current || current.expiresAt <= now) {
    memLimiter.set(bucketKey, { count: 1, expiresAt: now + windowMs });
    if (memLimiter.size > 2000) {
      for (const [k, v] of memLimiter.entries()) {
        if (v.expiresAt <= now) memLimiter.delete(k);
      }
    }
    return { allowed: true, count: 1 };
  }
  current.count += 1;
  return { allowed: current.count <= limit, count: current.count };
}

export async function POST(request: Request) {
  const originCheck = assertSameOrigin(request);
  if (!originCheck.ok) {
    return Response.json({ error: originCheck.reason, code: "FORBIDDEN_ORIGIN" }, { status: 403 });
  }

  if (isBotUserAgent(request.headers.get("user-agent"))) {
    return Response.json({ error: "Automated requests are not permitted on /api/recommend." }, { status: 403 });
  }

  const ip = extractClientIp(request.headers);
  const ipHash = hashIdentifier("recommend-ip", ip);
  const minuteBucket = Math.floor(Date.now() / 60_000);
  const dayBucket = new Date().toISOString().slice(0, 10);

  const [minCheck, dayCheck] = await Promise.all([
    consumeRateLimitBucket(`rec-m:${ipHash}:${minuteBucket}`, PER_MINUTE_LIMIT, 65_000),
    consumeRateLimitBucket(`rec-d:${ipHash}:${dayBucket}`, PER_DAY_LIMIT, 86_400_000),
  ]);

  if (!minCheck.allowed || !dayCheck.allowed) {
    return Response.json(
      { error: "Rate limit exceeded. Please retry in a moment.", code: "RATE_LIMITED" },
      { status: 429, headers: { "Retry-After": "60" } },
    );
  }

  let body: Partial<RecommendRequestInput>;
  try {
    body = (await request.json()) as Partial<RecommendRequestInput>;
  } catch {
    return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const rawQuery = typeof body.query === "string" ? body.query.trim() : "";
  if (rawQuery.length > MAX_RECOMMEND_QUERY_LENGTH) {
    return Response.json(
      { error: `Query exceeds maximum length of ${MAX_RECOMMEND_QUERY_LENGTH} characters.` },
      { status: 400 },
    );
  }

  const mode = body.mode === "stack" ? "stack" : "search";
  const goal = typeof body.goal === "string" ? body.goal.trim().slice(0, 120) : "";

  if (mode === "search" && rawQuery.length < 2) {
    return Response.json({ error: "Search query must be at least 2 characters." }, { status: 400 });
  }

  const input: RecommendRequestInput = {
    mode,
    query: rawQuery,
    goal,
    controls: Array.isArray(body.controls) ? body.controls.slice(0, 6) : [],
    budget:
      body.budget === "free" || body.budget === "under-30" || body.budget === "pro"
        ? body.budget
        : "any",
    hosting: Array.isArray(body.hosting) ? body.hosting.slice(0, 6) : [],
    exports: Array.isArray(body.exports) ? body.exports.slice(0, 6) : [],
    locale: typeof body.locale === "string" ? body.locale.slice(0, 10) : "en",
  };

  const { result, shouldWriteCache } = await runRecommendEngine(input);

  if (shouldWriteCache) {
    after(async () => {
      await persistRecommendCache(input, result);
    });
  }

  return Response.json(result, {
    headers: {
      "Cache-Control": "no-store",
      "X-FrameStack-Engine": result.engine,
    },
  });
}
