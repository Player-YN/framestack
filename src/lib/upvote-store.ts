/**
 * Privacy-preserving HMAC voter hashing + Neon / ephemeral upvote toggle & count reader.
 */
import { createHmac } from "node:crypto";
import { and, eq, gte, sql } from "drizzle-orm";
import { getDb, isDbConfigured } from "@/db/index";
import { analyticsDaily, toolUpvotes } from "@/db/schema";
import { getMemoryClicksSnapshot } from "@/lib/telemetry-batcher";

const memoryUpvotes = new Map<string, Set<string>>();

function getUpvoteSecret(): string {
  return (
    process.env.UPVOTE_SECRET?.trim() ||
    process.env.FULFILL_SIGNING_SECRET?.trim() ||
    process.env.CRON_SECRET?.trim() ||
    "framestack-upvote-v3"
  );
}

/** Deterministic, non-reversible 32-char HMAC voter hash (zero raw IP storage). */
export function computeVoterHash(ip: string, userAgent: string, slug: string): string {
  return createHmac("sha256", getUpvoteSecret())
    .update(`upvote:${slug.toLowerCase()}:${ip.trim()}:${userAgent.trim().slice(0, 160)}`)
    .digest("hex")
    .slice(0, 32);
}

export async function toggleToolUpvote(
  slug: string,
  voterHash: string,
): Promise<{
  slug: string;
  upvoted: boolean;
  count: number;
  storageMode: "neon" | "ephemeral";
  notice?: string;
}> {
  if (isDbConfigured()) {
    try {
      const db = getDb();
      const existing = await db
        .select({ toolSlug: toolUpvotes.toolSlug })
        .from(toolUpvotes)
        .where(and(eq(toolUpvotes.toolSlug, slug), eq(toolUpvotes.voterHash, voterHash)))
        .limit(1);

      let upvoted: boolean;
      if (existing.length > 0) {
        await db
          .delete(toolUpvotes)
          .where(and(eq(toolUpvotes.toolSlug, slug), eq(toolUpvotes.voterHash, voterHash)));
        upvoted = false;
      } else {
        await db
          .insert(toolUpvotes)
          .values({ toolSlug: slug, voterHash })
          .onConflictDoNothing();
        upvoted = true;
      }

      const countRows = await db
        .select({ total: sql<number>`count(*)::int` })
        .from(toolUpvotes)
        .where(eq(toolUpvotes.toolSlug, slug));

      return {
        slug,
        upvoted,
        count: Number(countRows[0]?.total ?? 0),
        storageMode: "neon",
      };
    } catch {
      // Fall through honestly if schema not yet migrated
    }
  }

  let voters = memoryUpvotes.get(slug);
  if (!voters) {
    voters = new Set<string>();
    memoryUpvotes.set(slug, voters);
  }
  let upvoted: boolean;
  if (voters.has(voterHash)) {
    voters.delete(voterHash);
    upvoted = false;
  } else {
    voters.add(voterHash);
    upvoted = true;
  }

  return {
    slug,
    upvoted,
    count: voters.size,
    storageMode: "ephemeral",
    notice: "DATABASE_URL is not configured; upvote is stored in-memory for this runtime instance only.",
  };
}

export async function readAllToolCounts(): Promise<{
  upvotes: Record<string, number>;
  clicks7d: Record<string, number>;
  storageMode: "neon" | "ephemeral";
  updatedAt: string;
}> {
  const updatedAt = new Date().toISOString();

  if (isDbConfigured()) {
    try {
      const db = getDb();
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

      const [upvoteRows, clickRows] = await Promise.all([
        db
          .select({
            slug: toolUpvotes.toolSlug,
            total: sql<number>`count(*)::int`,
          })
          .from(toolUpvotes)
          .groupBy(toolUpvotes.toolSlug),
        db
          .select({
            slug: analyticsDaily.toolSlug,
            clicks: sql<number>`sum(${analyticsDaily.outboundClicks} + ${analyticsDaily.pricingClicks})::int`,
          })
          .from(analyticsDaily)
          .where(gte(analyticsDaily.day, sevenDaysAgo))
          .groupBy(analyticsDaily.toolSlug),
      ]);

      const upvotes: Record<string, number> = {};
      for (const row of upvoteRows) {
        if (row.total > 0) upvotes[row.slug] = Number(row.total);
      }

      const clicks7d: Record<string, number> = {};
      for (const row of clickRows) {
        if (row.clicks > 0) clicks7d[row.slug] = Number(row.clicks);
      }

      return { upvotes, clicks7d, storageMode: "neon", updatedAt };
    } catch {
      // Fall through cleanly if Neon tables aren't pushed yet
    }
  }

  const upvotes: Record<string, number> = {};
  for (const [slug, voters] of memoryUpvotes.entries()) {
    if (voters.size > 0) upvotes[slug] = voters.size;
  }

  return {
    upvotes,
    clicks7d: getMemoryClicksSnapshot(),
    storageMode: "ephemeral",
    updatedAt,
  };
}
