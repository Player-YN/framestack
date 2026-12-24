import { isSupportedLocale } from "@/i18n/config";
import { getLocalizedHub } from "@/i18n/get-dictionary";
import { getHub, hostOf, score, summaryFor, tools } from "@/lib/catalog";
import type { SearchHit } from "@/lib/search-rank";

export const runtime = "nodejs";

const hitCache = new Map<string, SearchHit[]>();

function buildHitsForLocale(locale: Parameters<typeof summaryFor>[1]): SearchHit[] {
  const cached = hitCache.get(locale);
  if (cached) return cached;
  const list: SearchHit[] = tools.map((tool) => {
    const hub = getHub(tool.categories[0]);
    const localizedSummary = summaryFor(tool, locale).slice(0, 160);
    return {
      slug: tool.slug,
      name: tool.name,
      host: hostOf(tool.url),
      category: tool.categories[0] ?? "",
      categoryLabel: hub ? getLocalizedHub(hub, locale).title : "",
      summary: tool.summary.slice(0, 160),
      ...(locale !== "en" && localizedSummary ? { summaryZh: localizedSummary } : {}),
      controlSurface: tool.controlSurface,
      editOps: tool.editOps.slice(0, 6),
      exports: tool.exports.slice(0, 5),
      freeTier: tool.freeTier,
      openSource: tool.openSource,
      verifiedCount: score(tool),
    };
  });
  hitCache.set(locale, list);
  return list;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ locale: string }> },
) {
  const { locale } = await context.params;
  if (!isSupportedLocale(locale)) {
    return Response.json({ error: "Unsupported locale" }, { status: 404 });
  }
  const hits = buildHitsForLocale(locale);
  return Response.json(hits, {
    headers: {
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
