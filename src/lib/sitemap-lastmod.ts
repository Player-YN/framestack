import { siteConfig } from "@/config/site";
import { stripLocalePrefix } from "@/i18n/config";
import { toolTranslationUpdatedAt } from "@/i18n/tool-overlays";
import { getBestCollection } from "@/lib/best-collections";
import { alternativesFor, comparePairs, getHub, getPair, getTool, tools, toolsInHub } from "@/lib/catalog";
import { marketLastmodInputs } from "@/lib/markets";

/**
 * How many alternatives /alternatives/[tool] renders. The sitemap dates that same set.
 * Keep this aligned with alternativesFor(tool, 12) in the page.
 */
export const ALTERNATIVES_ON_PAGE = 12;

const DAY = /^\d{4}-\d{2}-\d{2}$/;

export interface CopyGroup {
  id: string;
  /** Calendar day the visible page copy last changed. Not the build clock. */
  date: string;
  /**
   * Files that hold this copy. Legal pages leave this empty: their date is the
   * "Last updated" line printed on the page, which predates the repo import.
   */
  sources: string[];
}

/**
 * Page-copy days. Shared chrome (header, footer badges) is intentionally absent:
 * a footer restore must not restamp every listing.
 *
 * Catalog pages then take the later of this day and the verified_at of the
 * listings that page actually renders. A tool re-verified later moves its own
 * URLs; listings left on an older verified_at stay there.
 */
export const copyGroups: CopyGroup[] = [
  { id: "home", date: "2026-12-28", sources: ["src/components/views/home-view.tsx", "src/components/home-banner-carousel.tsx", "src/components/workflow-tracks.tsx", "src/components/editorial-methodology-band.tsx", "src/app/(en)/page.tsx", "src/app/(localized)/[locale]/page.tsx"] },
  { id: "tool", date: "2026-12-24", sources: ["src/components/views/tool-view.tsx", "src/components/tool-official-resources.tsx"] },
  { id: "toolsIndex", date: "2026-12-24", sources: ["src/components/views/tools-index-view.tsx", "src/app/(en)/tools/page.tsx", "src/app/(localized)/[locale]/tools/page.tsx"] },
  { id: "alternativesDetail", date: "2026-12-28", sources: ["src/app/(en)/alternatives/[tool]/page.tsx", "src/app/(localized)/[locale]/alternatives/[tool]/page.tsx"] },
  { id: "alternativesIndex", date: "2026-12-24", sources: ["src/app/(en)/alternatives/page.tsx", "src/app/(localized)/[locale]/alternatives/page.tsx"] },
  { id: "compareDetail", date: "2026-12-28", sources: ["src/app/(en)/compare/[pair]/page.tsx", "src/app/(localized)/[locale]/compare/[pair]/page.tsx", "src/components/compare-copy-table.tsx"] },
  { id: "compareIndex", date: "2026-12-24", sources: ["src/app/(en)/compare/page.tsx", "src/app/(localized)/[locale]/compare/page.tsx", "src/components/compare-picker.tsx"] },
  { id: "category", date: "2026-12-24", sources: ["src/components/views/hub-view.tsx", "src/data/hubs.ts", "src/app/(en)/category/[slug]/page.tsx", "src/app/(localized)/[locale]/category/[slug]/page.tsx"] },
  { id: "bestIndex", date: "2026-12-28", sources: ["src/lib/best-collections.ts", "src/components/views/best-view.tsx", "src/app/(en)/best/page.tsx", "src/app/(localized)/[locale]/best/page.tsx"] },
  { id: "bestDetail", date: "2026-12-28", sources: ["src/lib/best-collections.ts", "src/components/views/best-view.tsx", "src/app/(en)/best/[slug]/page.tsx", "src/app/(localized)/[locale]/best/[slug]/page.tsx"] },
  { id: "recommend", date: "2026-12-28", sources: ["src/lib/recommend-engine.ts"] },
  { id: "sponsor", date: "2026-12-28", sources: ["src/components/views/sponsor-view.tsx", "src/components/views/sponsor-with-faq.tsx", "src/app/(en)/sponsor/page.tsx", "src/app/(localized)/[locale]/sponsor/page.tsx"] },
  { id: "data", date: "2026-12-28", sources: ["src/app/(en)/data/page.tsx", "src/app/(localized)/[locale]/data/page.tsx", "src/components/views/pricing-view.tsx"] },
  { id: "submit", date: "2026-12-24", sources: ["src/app/(en)/submit/page.tsx", "src/app/(localized)/[locale]/submit/page.tsx"] },
  { id: "about", date: "2026-12-28", sources: ["src/app/(en)/about/page.tsx", "src/app/(localized)/[locale]/about/page.tsx"] },
  { id: "contact", date: "2026-12-28", sources: ["src/app/(en)/contact/page.tsx", "src/app/(localized)/[locale]/contact/page.tsx"] },
  { id: "newsletter", date: "2026-12-28", sources: ["src/app/(en)/newsletter/page.tsx", "src/app/(localized)/[locale]/newsletter/page.tsx"] },
  { id: "badge", date: "2026-12-28", sources: ["src/app/(en)/badge/page.tsx", "src/app/(localized)/[locale]/badge/page.tsx", "src/components/badge-builder.tsx"] },
  { id: "privacy", date: "2026-12-11", sources: [] },
  { id: "terms", date: "2026-12-12", sources: [] },
];

const copyById = new Map(copyGroups.map((group) => [group.id, group]));

export function latestDay(days: readonly string[]): string {
  let latest = "";
  for (const day of days) {
    if (!DAY.test(day)) throw new Error(`sitemap content date must be YYYY-MM-DD, got ${JSON.stringify(day)}`);
    if (day > latest) latest = day;
  }
  if (!latest) throw new Error("sitemap content date missing");
  return latest;
}

function copyDay(id: string): string {
  const group = copyById.get(id);
  if (!group) throw new Error(`unknown sitemap copy group ${id}`);
  return group.date;
}

function verifiedDays(list: Array<{ verified_at: string }>): string[] {
  return list.map((tool) => tool.verified_at);
}

const STATIC_BARE_GROUP: Record<string, string> = {
  "/": "home",
  "/tools": "toolsIndex",
  "/best": "bestIndex",
  "/recommend": "recommend",
  "/alternatives": "alternativesIndex",
  "/compare": "compareIndex",
  "/sponsor": "sponsor",
  "/data": "data",
  "/submit": "submit",
  "/about": "about",
  "/contact": "contact",
  "/newsletter": "newsletter",
  "/badge": "badge",
  "/privacy": "privacy",
  "/terms": "terms",
};

/** YYYY-MM-DD for one canonical path across all 22 locales, or null when the path is not a sitemap URL. */
export function lastmodForPath(path: string): string | null {
  const { locale, barePath } = stripLocalePrefix(path);

  const staticId = STATIC_BARE_GROUP[barePath];
  if (staticId === "home") {
    const market = locale !== "en" ? marketLastmodInputs(path) : null;
    return latestDay([
      copyDay("home"),
      siteConfig.verifiedOn,
      ...verifiedDays(tools),
      ...(market ? [market.copyDay, ...market.sourceDays] : []),
    ]);
  }
  if (
    staticId === "toolsIndex" ||
    staticId === "alternativesIndex" ||
    staticId === "bestIndex" ||
    staticId === "recommend"
  ) {
    return latestDay([copyDay(staticId), ...verifiedDays(tools)]);
  }
  if (staticId === "compareIndex") {
    const listed = new Map<string, string>();
    for (const pair of comparePairs) {
      const a = getTool(pair.a);
      const b = getTool(pair.b);
      if (a) listed.set(a.slug, a.verified_at);
      if (b) listed.set(b.slug, b.verified_at);
    }
    return latestDay([copyDay("compareIndex"), ...listed.values()]);
  }
  if (staticId) return copyDay(staticId);

  const toolSlug = /^\/tools\/([^/]+)$/.exec(barePath)?.[1];
  if (toolSlug) {
    const tool = getTool(toolSlug);
    if (tool) {
      const transDay = locale !== "en" ? toolTranslationUpdatedAt(tool.slug, locale) : undefined;
      const market = locale !== "en" ? marketLastmodInputs(path) : null;
      return latestDay([
        copyDay("tool"),
        tool.verified_at,
        ...(transDay ? [transDay] : []),
        ...(market ? [market.copyDay, ...market.sourceDays] : []),
      ]);
    }
    const market = marketLastmodInputs(path);
    if (market) return latestDay([market.copyDay, ...market.sourceDays]);
    return null;
  }

  const alternativesSlug = /^\/alternatives\/([^/]+)$/.exec(barePath)?.[1];
  if (alternativesSlug) {
    const tool = getTool(alternativesSlug);
    if (!tool) return null;
    const shown = alternativesFor(tool, ALTERNATIVES_ON_PAGE);
    const transDay = locale !== "en" ? toolTranslationUpdatedAt(tool.slug, locale) : undefined;
    return latestDay([
      copyDay("alternativesDetail"),
      tool.verified_at,
      ...verifiedDays(shown),
      ...(transDay ? [transDay] : []),
    ]);
  }

  const compareSlugVal = /^\/compare\/([^/]+)$/.exec(barePath)?.[1];
  if (compareSlugVal) {
    const pair = getPair(compareSlugVal);
    if (pair) {
      const transA = locale !== "en" ? toolTranslationUpdatedAt(pair.a.slug, locale) : undefined;
      const transB = locale !== "en" ? toolTranslationUpdatedAt(pair.b.slug, locale) : undefined;
      const market = locale !== "en" ? marketLastmodInputs(path) : null;
      return latestDay([
        copyDay("compareDetail"),
        pair.a.verified_at,
        pair.b.verified_at,
        ...(transA ? [transA] : []),
        ...(transB ? [transB] : []),
        ...(market ? [market.copyDay, ...market.sourceDays] : []),
      ]);
    }
    const market = marketLastmodInputs(path);
    if (market) return latestDay([market.copyDay, ...market.sourceDays]);
    return null;
  }

  const hubSlug = /^\/category\/([^/]+)$/.exec(barePath)?.[1];
  if (hubSlug) {
    if (!getHub(hubSlug)) return null;
    return latestDay([copyDay("category"), ...verifiedDays(toolsInHub(hubSlug))]);
  }

  const bestSlug = /^\/best\/([^/]+)$/.exec(barePath)?.[1];
  if (bestSlug) {
    const collection = getBestCollection(bestSlug);
    if (!collection) return null;
    return latestDay([copyDay("bestDetail"), ...verifiedDays(collection.tools)]);
  }

  return null;
}
