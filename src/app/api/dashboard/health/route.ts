import { inArray } from "drizzle-orm";
import { getDb } from "@/db/index";
import { toolOverrides } from "@/db/schema";
import { getTool, score } from "@/lib/catalog";
import {
  EDITORIAL_PROTECTED_FIELDS,
  FOUNDER_EDITABLE_FIELDS,
  getAuthenticatedFounder,
} from "@/lib/founder-auth";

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

  const slugs = auth.founder.claimedSlugs;
  const db = getDb();
  const overrides = slugs.length
    ? await db.select().from(toolOverrides).where(inArray(toolOverrides.slug, slugs))
    : [];
  const ovMap = new Map(overrides.map((o) => [o.slug, o]));

  const toolsHealth = slugs
    .map((slug) => {
      const tool = getTool(slug);
      if (!tool) return null;
      const ov = ovMap.get(slug);
      const evidenceKeys = Object.keys(tool.evidence ?? {});
      const missingChecks: string[] = [];
      if (!ov?.demoUrl && !tool.demo) missingChecks.push("demo_media");
      if (!ov?.pricingUrl && !tool.pricingUrl) missingChecks.push("pricing_url");
      if (!ov?.promoCode) missingChecks.push("promo_code");
      if (!ov?.taglineZh && !tool.summaryZh) missingChecks.push("zh_summary");

      const freeNofollow = ov?.freeNofollow ?? Boolean(tool.freeNofollow);
      const adFree = ov?.adFree ?? Boolean(tool.adFree);
      const paidTier = ov?.paidTier ?? tool.paidTier ?? "free";

      return {
        slug: tool.slug,
        name: tool.name,
        paidTier,
        dofollow: !freeNofollow,
        adFree,
        verifiedAt: tool.verified_at,
        evidenceCount: score(tool),
        evidenceKeys,
        readOnlyCapabilities: {
          controlSurface: tool.controlSurface,
          exports: tool.exports,
          autonomy: tool.autonomy,
          freeTier: tool.freeTier,
          openSource: tool.openSource,
        },
        missingChecks,
      };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  return Response.json(
    {
      editorialFirewall: {
        editableFields: [...FOUNDER_EDITABLE_FIELDS],
        protectedFields: [...EDITORIAL_PROTECTED_FIELDS],
      },
      tools: toolsHealth,
    },
    { headers: { "Cache-Control": "private, max-age=60" } },
  );
}
