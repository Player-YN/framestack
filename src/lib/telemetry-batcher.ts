/**
 * In-memory 15-second micro-batcher for crawler-proof telemetry (`analytics_daily` + `ux_events_daily`).
 *
 * Keeps `/api/t` and `/go/[slug]` responses under `<5ms` while compressing 10–30× DB writes
 * so Neon Postgres stays auto-suspended during low-traffic windows.
 */
import { sql } from "drizzle-orm";
import { getDb, isDbConfigured } from "@/db/index";
import { analyticsDaily, uxEventsDaily } from "@/db/schema";

export type ToolMetricKey =
  | "impressions"
  | "views"
  | "outbound_clicks"
  | "pricing_clicks"
  | "sponsor_impressions"
  | "sponsor_clicks"
  | "promo_copies"
  | "mcp_queries";

export const ALLOWED_TOOL_METRICS = new Set<ToolMetricKey>([
  "impressions",
  "views",
  "outbound_clicks",
  "pricing_clicks",
  "sponsor_impressions",
  "sponsor_clicks",
  "promo_copies",
  "mcp_queries",
]);

export const ALLOWED_UX_EVENTS = new Set<string>([
  "search_open",
  "search_query",
  "search_zero_hit",
  "search_semantic_submit",
  "search_result_click",
  "facet_filter_click",
  "stack_builder_open",
  "stack_generated",
  "stack_node_swap",
  "stack_shared",
  "stack_copied_mcp",
  "tool_upvote",
  "dashboard_claim_start",
  "dashboard_upgrade_click",
  "sponsor_slot_click",
]);

const FLUSH_INTERVAL_MS = 15_000;
const FLUSH_KEY_THRESHOLD = 50;

interface ToolMetricBucket {
  day: string;
  toolSlug: string;
  impressions: number;
  views: number;
  outbound_clicks: number;
  pricing_clicks: number;
  sponsor_impressions: number;
  sponsor_clicks: number;
  promo_copies: number;
  mcp_queries: number;
}

const toolBuffer = new Map<string, ToolMetricBucket>();
const uxBuffer = new Map<string, { day: string; eventName: string; locale: string; count: number }>();
// Lightweight in-memory 7d click rollups for instant readbacks when Neon is not configured
const memoryClicks7d = new Map<string, number>();

let lastFlushAt = 0;
let flushInFlight: Promise<void> | null = null;

function todayUtc(): string {
  return new Date().toISOString().slice(0, 10);
}

export function queueToolMetric(slug: string, metric: ToolMetricKey, delta = 1): void {
  if (!slug || !ALLOWED_TOOL_METRICS.has(metric)) return;
  const safeDelta = Math.max(1, Math.min(20, Math.floor(delta)));
  const day = todayUtc();
  const key = `${day}|${slug}`;

  let bucket = toolBuffer.get(key);
  if (!bucket) {
    bucket = {
      day,
      toolSlug: slug,
      impressions: 0,
      views: 0,
      outbound_clicks: 0,
      pricing_clicks: 0,
      sponsor_impressions: 0,
      sponsor_clicks: 0,
      promo_copies: 0,
      mcp_queries: 0,
    };
    toolBuffer.set(key, bucket);
  }
  bucket[metric] += safeDelta;

  if (metric === "outbound_clicks" || metric === "pricing_clicks" || metric === "sponsor_clicks") {
    memoryClicks7d.set(slug, (memoryClicks7d.get(slug) ?? 0) + safeDelta);
  }
}

export function queueUxEvent(eventName: string, locale = "en", delta = 1): void {
  if (!eventName || !ALLOWED_UX_EVENTS.has(eventName)) return;
  const safeLocale = locale.trim().slice(0, 12) || "en";
  const safeDelta = Math.max(1, Math.min(20, Math.floor(delta)));
  const day = todayUtc();
  const key = `${day}|${eventName}|${safeLocale}`;
  const existing = uxBuffer.get(key);
  if (existing) {
    existing.count += safeDelta;
  } else {
    uxBuffer.set(key, { day, eventName, locale: safeLocale, count: safeDelta });
  }
}

export function getMemoryClicksSnapshot(): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [slug, count] of memoryClicks7d.entries()) {
    if (count > 0) out[slug] = count;
  }
  return out;
}

export function getPendingTelemetryCounts(): { toolBuckets: number; uxBuckets: number } {
  return { toolBuckets: toolBuffer.size, uxBuckets: uxBuffer.size };
}

/**
 * Flushes buffered telemetry to Neon Postgres if due (>=15s elapsed or >=50 keys buffered),
 * or unconditionally when `force` is true. Safe no-op when `DATABASE_URL` is unset.
 */
export async function flushTelemetry(options: { force?: boolean } = {}): Promise<{
  flushedTools: number;
  flushedUx: number;
  skipped?: boolean;
}> {
  const totalPending = toolBuffer.size + uxBuffer.size;
  if (totalPending === 0) {
    return { flushedTools: 0, flushedUx: 0, skipped: true };
  }

  const now = Date.now();
  const due =
    options.force ||
    totalPending >= FLUSH_KEY_THRESHOLD ||
    now - lastFlushAt >= FLUSH_INTERVAL_MS;

  if (!due) {
    return { flushedTools: 0, flushedUx: 0, skipped: true };
  }

  if (!isDbConfigured()) {
    lastFlushAt = now;
    // Cap memory buffer size so long-running processes without a DB never grow unbounded
    if (toolBuffer.size > 500) toolBuffer.clear();
    if (uxBuffer.size > 200) uxBuffer.clear();
    return { flushedTools: 0, flushedUx: 0, skipped: true };
  }

  if (flushInFlight) {
    await flushInFlight;
    return { flushedTools: 0, flushedUx: 0, skipped: true };
  }

  // Drain snapshots synchronously before awaiting Postgres
  const toolRows = [...toolBuffer.values()];
  const uxRows = [...uxBuffer.values()];
  toolBuffer.clear();
  uxBuffer.clear();
  lastFlushAt = now;

  const task = (async () => {
    const db = getDb();

    if (toolRows.length > 0) {
      await db
        .insert(analyticsDaily)
        .values(
          toolRows.map((r) => ({
            day: r.day,
            toolSlug: r.toolSlug,
            impressions: r.impressions,
            views: r.views,
            outboundClicks: r.outbound_clicks,
            pricingClicks: r.pricing_clicks,
            sponsorImpressions: r.sponsor_impressions,
            sponsorClicks: r.sponsor_clicks,
            promoCopies: r.promo_copies,
            mcpQueries: r.mcp_queries,
          })),
        )
        .onConflictDoUpdate({
          target: [analyticsDaily.day, analyticsDaily.toolSlug],
          set: {
            impressions: sql`${analyticsDaily.impressions} + excluded.impressions`,
            views: sql`${analyticsDaily.views} + excluded.views`,
            outboundClicks: sql`${analyticsDaily.outboundClicks} + excluded.outbound_clicks`,
            pricingClicks: sql`${analyticsDaily.pricingClicks} + excluded.pricing_clicks`,
            sponsorImpressions: sql`${analyticsDaily.sponsorImpressions} + excluded.sponsor_impressions`,
            sponsorClicks: sql`${analyticsDaily.sponsorClicks} + excluded.sponsor_clicks`,
            promoCopies: sql`${analyticsDaily.promoCopies} + excluded.promo_copies`,
            mcpQueries: sql`${analyticsDaily.mcpQueries} + excluded.mcp_queries`,
          },
        });
    }

    if (uxRows.length > 0) {
      await db
        .insert(uxEventsDaily)
        .values(
          uxRows.map((r) => ({
            day: r.day,
            eventName: r.eventName,
            locale: r.locale,
            count: r.count,
          })),
        )
        .onConflictDoUpdate({
          target: [uxEventsDaily.day, uxEventsDaily.eventName, uxEventsDaily.locale],
          set: {
            count: sql`${uxEventsDaily.count} + excluded.count`,
          },
        });
    }
  })();

  flushInFlight = task;
  try {
    await task;
    return { flushedTools: toolRows.length, flushedUx: uxRows.length };
  } catch (error) {
    // Re-queue failed increments (bounded) so transient Neon cold-start hiccups don't drop clicks
    if (toolBuffer.size < 500) {
      for (const row of toolRows) {
        const key = `${row.day}|${row.toolSlug}`;
        const cur = toolBuffer.get(key);
        if (!cur) toolBuffer.set(key, row);
        else {
          cur.impressions += row.impressions;
          cur.views += row.views;
          cur.outbound_clicks += row.outbound_clicks;
          cur.pricing_clicks += row.pricing_clicks;
          cur.sponsor_impressions += row.sponsor_impressions;
          cur.sponsor_clicks += row.sponsor_clicks;
          cur.promo_copies += row.promo_copies;
          cur.mcp_queries += row.mcp_queries;
        }
      }
    }
    console.error("[framestack] telemetry flush error", {
      message: error instanceof Error ? error.message : String(error),
    });
    return { flushedTools: 0, flushedUx: 0, skipped: true };
  } finally {
    flushInFlight = null;
  }
}

export function resetTelemetryForTests(): void {
  toolBuffer.clear();
  uxBuffer.clear();
  memoryClicks7d.clear();
  lastFlushAt = 0;
  flushInFlight = null;
}
