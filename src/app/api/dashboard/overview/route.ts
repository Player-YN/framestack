import { and, desc, gte, inArray } from "drizzle-orm";
import { getDb } from "@/db/index";
import { analyticsDaily, toolOverrides } from "@/db/schema";
import { getTool, score } from "@/lib/catalog";
import { getAuthenticatedFounder } from "@/lib/founder-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await getAuthenticatedFounder(request);
  if (auth.status === "db_required") {
    return Response.json(
      {
        error: "Founder portal database is not connected.",
        code: "DB_REQUIRED",
        setupHint: "Connect Neon Postgres via `vercel install neon` and push Drizzle schema.",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
  if (auth.status === "unauthenticated") {
    return Response.json({ error: "Authentication required.", code: "UNAUTHORIZED" }, { status: 401 });
  }

  const url = new URL(request.url);
  const rawDays = Number(url.searchParams.get("days") || "30");
  const windowDays = rawDays === 7 || rawDays === 90 ? rawDays : 30;
  const slugs = auth.founder.claimedSlugs;

  if (slugs.length === 0) {
    return Response.json(
      {
        founder: { email: auth.founder.email, name: auth.founder.name },
        windowDays,
        claimedTools: [],
        totals: {
          impressions: 0,
          views: 0,
          outboundClicks: 0,
          pricingClicks: 0,
          promoCopies: 0,
          mcpQueries: 0,
          ctrPct: 0,
        },
        series: [],
        insights: [],
      },
      { headers: { "Cache-Control": "private, max-age=60" } },
    );
  }

  const db = getDb();
  const cutoff = new Date(Date.now() - windowDays * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const [rows, overrides] = await Promise.all([
    db
      .select()
      .from(analyticsDaily)
      .where(and(inArray(analyticsDaily.toolSlug, slugs), gte(analyticsDaily.day, cutoff)))
      .orderBy(desc(analyticsDaily.day)),
    db.select().from(toolOverrides).where(inArray(toolOverrides.slug, slugs)),
  ]);

  const overrideMap = new Map(overrides.map((o) => [o.slug, o]));
  const totals = {
    impressions: 0,
    views: 0,
    outboundClicks: 0,
    pricingClicks: 0,
    promoCopies: 0,
    mcpQueries: 0,
  };
  const byDay = new Map<
    string,
    { day: string; impressions: number; views: number; outboundClicks: number; pricingClicks: number }
  >();

  for (const row of rows) {
    totals.impressions += row.impressions;
    totals.views += row.views;
    totals.outboundClicks += row.outboundClicks;
    totals.pricingClicks += row.pricingClicks;
    totals.promoCopies += row.promoCopies;
    totals.mcpQueries += row.mcpQueries;

    const existing = byDay.get(row.day) ?? {
      day: row.day,
      impressions: 0,
      views: 0,
      outboundClicks: 0,
      pricingClicks: 0,
    };
    existing.impressions += row.impressions;
    existing.views += row.views;
    existing.outboundClicks += row.outboundClicks;
    existing.pricingClicks += row.pricingClicks;
    byDay.set(row.day, existing);
  }

  const ctrPct =
    totals.views > 0
      ? Number((((totals.outboundClicks + totals.pricingClicks) / totals.views) * 100).toFixed(2))
      : 0;

  const claimedTools = slugs
    .map((slug) => {
      const tool = getTool(slug);
      if (!tool) return null;
      const ov = overrideMap.get(slug);
      return {
        slug: tool.slug,
        name: tool.name,
        url: tool.url,
        verifiedCount: score(tool),
        tagline: ov?.tagline ?? tool.summary,
        taglineZh: ov?.taglineZh ?? tool.summaryZh ?? null,
        promoCode: ov?.promoCode ?? null,
        paidTier: ov?.paidTier ?? tool.paidTier ?? null,
        adFree: ov?.adFree ?? Boolean(tool.adFree),
        updatedAt: ov?.updatedAt?.toISOString() ?? null,
      };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const insights: string[] = [];
  for (const t of claimedTools) {
    if (!t.promoCode) {
      insights.push(`Add an exclusive promo code for ${t.name} to capture high-intent directory buyers.`);
    }
    if (!t.adFree) {
      insights.push(`${t.name}'s profile is on the free tier; Express Dofollow removes competitor ads permanently.`);
    }
  }

  return Response.json(
    {
      founder: { email: auth.founder.email, name: auth.founder.name },
      windowDays,
      claimedTools,
      totals: { ...totals, ctrPct },
      series: [...byDay.values()].sort((a, b) => a.day.localeCompare(b.day)),
      insights: insights.slice(0, 4),
    },
    { headers: { "Cache-Control": "private, max-age=60" } },
  );
}
