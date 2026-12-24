import { siteConfig } from "@/config/site";
import {
  LOCALE_META,
  LOCALIZED_LOCALES,
  SUPPORTED_LOCALES,
  localizePath,
  type LocalizedLocale,
  type SupportedLocale,
} from "@/i18n/config";
import { hasNativeToolTranslation } from "@/i18n/tool-overlays";
import {
  compareSlug,
  curatedComparePairs,
  getHub,
  getPair,
  getTool,
  hubs,
  indexedComparePairs,
  isIndexedPair,
  score,
  tools,
  topPriorityToolSlugs,
  type SitePath,
} from "@/lib/catalog";
import {
  getMarket,
  getMarketTool,
  isMarketLocale,
  marketComparePath,
  marketToolPath,
} from "@/lib/markets";

export type IndexableRouteType =
  | "home"
  | "toolsIndex"
  | "compareIndex"
  | "alternativesIndex"
  | "sponsor"
  | "submit"
  | "data"
  | "about"
  | "badge"
  | "contact"
  | "newsletter"
  | "privacy"
  | "terms"
  | "hub"
  | "tool"
  | "compare"
  | "alternatives";

const STATIC_ROUTE_PATHS: Partial<Record<IndexableRouteType, string>> = {
  home: "/",
  toolsIndex: "/tools",
  compareIndex: "/compare",
  alternativesIndex: "/alternatives",
  sponsor: "/sponsor",
  submit: "/submit",
  data: "/data",
  about: "/about",
  badge: "/badge",
  contact: "/contact",
  newsletter: "/newsletter",
  privacy: "/privacy",
  terms: "/terms",
};

const TIER_CAPS = {
  1: { tools: 250, minScore: 2, compares: 60, alternatives: 50 },
  2: { tools: 80, minScore: 2, compares: 25, alternatives: 30 },
  3: { tools: 40, minScore: 3, compares: 15, alternatives: 0 },
} as const;

const priorityOrder = topPriorityToolSlugs();

export function isRegionalOnlyMarketTool(locale: SupportedLocale, slug: string): boolean {
  if (locale === "en" || !isMarketLocale(locale)) return false;
  return Boolean(getMarketTool(locale, slug)) && !getTool(slug);
}

export function isRegionalOnlyMarketCompare(locale: SupportedLocale, pairSlug: string): boolean {
  if (locale === "en" || !isMarketLocale(locale)) return false;
  return getMarket(locale).compare.slug === pairSlug && !getPair(pairSlug);
}

function isLegacyMarketCatalogTool(locale: SupportedLocale, slug: string): boolean {
  if (locale === "en" || !isMarketLocale(locale)) return false;
  return Boolean(getMarketTool(locale, slug)) && Boolean(getTool(slug));
}

function isLegacyMarketCompare(locale: SupportedLocale, pairSlug: string): boolean {
  if (locale === "en" || !isMarketLocale(locale)) return false;
  return getMarket(locale).compare.slug === pairSlug;
}

/** Precomputed deterministic sets of indexable catalog slugs per non-EN locale. */
const indexableToolSets = new Map<LocalizedLocale, Set<string>>();
const indexableCompareSets = new Map<LocalizedLocale, Set<string>>();
const indexableAlternativeSets = new Map<LocalizedLocale, Set<string>>();

for (const locale of LOCALIZED_LOCALES) {
  const tier = LOCALE_META[locale].tier;
  const cap = TIER_CAPS[tier];

  // 1. Indexable catalog tools for this locale (HARD GATE: native overlay required + quality score + tier cap)
  const eligibleTools: string[] = [];
  for (const slug of priorityOrder) {
    const tool = getTool(slug);
    if (!tool) continue;
    if (!hasNativeToolTranslation(slug, locale)) continue;
    if (score(tool) < cap.minScore) continue;
    eligibleTools.push(slug);
  }
  const toolSet = new Set<string>(eligibleTools.slice(0, cap.tools));
  // Always keep legacy market catalog tools (which already have verified native overlays & score >= 2)
  if (isMarketLocale(locale)) {
    for (const mt of getMarket(locale).tools) {
      if (getTool(mt.slug) && hasNativeToolTranslation(mt.slug, locale)) {
        toolSet.add(mt.slug);
      }
    }
  }
  indexableToolSets.set(locale, toolSet);

  // 2. Indexable catalog compares (HARD GATE: indexed EN pair + BOTH sides translated natively + tier cap)
  const eligibleCompares: string[] = [];
  for (const pair of indexedComparePairs) {
    const slug = compareSlug(pair.a, pair.b);
    if (!hasNativeToolTranslation(pair.a, locale) || !hasNativeToolTranslation(pair.b, locale)) continue;
    const ta = getTool(pair.a);
    const tb = getTool(pair.b);
    if (!ta || !tb || score(ta) < cap.minScore || score(tb) < cap.minScore) continue;
    eligibleCompares.push(slug);
  }
  const compareSet = new Set<string>(eligibleCompares.slice(0, cap.compares));
  if (isMarketLocale(locale)) {
    const mComp = getMarket(locale).compare.slug;
    if (getPair(mComp) && isIndexedPair(mComp)) {
      compareSet.add(mComp);
    }
  }
  indexableCompareSets.set(locale, compareSet);

  // 3. Indexable catalog alternatives (Tier 1: 50, Tier 2: 30, Tier 3: 0)
  const altSet = new Set<string>(cap.alternatives > 0 ? eligibleTools.slice(0, cap.alternatives) : []);
  indexableAlternativeSets.set(locale, altSet);
}

/**
 * Strict Anti-Scaled-Content-Abuse Gate.
 * Never indexes English-fallback localized tool/compare/alternatives pages.
 */
export function isIndexable(
  locale: SupportedLocale,
  routeType: IndexableRouteType,
  slug?: string,
): boolean {
  if (routeType in STATIC_ROUTE_PATHS) return true;

  if (routeType === "hub") {
    return Boolean(slug && getHub(slug));
  }

  if (routeType === "tool") {
    if (!slug) return false;
    if (locale === "en") return Boolean(getTool(slug));
    if (isRegionalOnlyMarketTool(locale, slug)) return true;
    return indexableToolSets.get(locale)?.has(slug) ?? false;
  }

  if (routeType === "compare") {
    if (!slug) return false;
    if (locale === "en") return isIndexedPair(slug);
    if (isRegionalOnlyMarketCompare(locale, slug)) return true;
    return indexableCompareSets.get(locale)?.has(slug) ?? false;
  }

  if (routeType === "alternatives") {
    if (!slug) return false;
    if (locale === "en") return Boolean(getTool(slug));
    return indexableAlternativeSets.get(locale)?.has(slug) ?? false;
  }

  return false;
}

export function barePathForRoute(routeType: IndexableRouteType, slug?: string): string {
  const staticPath = STATIC_ROUTE_PATHS[routeType];
  if (staticPath) return staticPath;
  if (routeType === "hub" && slug) return `/category/${slug}`;
  if (routeType === "tool" && slug) return `/tools/${slug}`;
  if (routeType === "compare" && slug) return `/compare/${slug}`;
  if (routeType === "alternatives" && slug) return `/alternatives/${slug}`;
  return "/";
}

function canonicalUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return normalized === "/" ? siteConfig.url : `${siteConfig.url}${normalized}`;
}

/**
 * Returns every locale for which `(routeType, slug)` is indexable and shares a common EN canonical.
 * Returns `[]` for regional-only market pages or when the EN canonical itself is not indexable.
 */
export function indexableLocalesForRoute(
  routeType: IndexableRouteType,
  slug?: string,
): SupportedLocale[] {
  if (!isIndexable("en", routeType, slug)) return [];
  return SUPPORTED_LOCALES.filter((loc) => isIndexable(loc, routeType, slug));
}

/**
 * Builds a strictly reciprocal `hreflang` map for `alternates.languages`.
 * - Returns `undefined` if the current page is `noindex` (never emits hreflang on noindex!).
 * - Returns `undefined` for regional-only market pages (self-canonical only).
 * - Never includes any locale whose target page is `noindex`.
 * - Always sets `x-default` to the EN canonical URL.
 */
export function buildHreflangMap(
  currentLocale: SupportedLocale,
  routeType: IndexableRouteType,
  slug?: string,
): Record<string, string> | undefined {
  if (!isIndexable(currentLocale, routeType, slug)) return undefined;
  if (routeType === "tool" && slug && isRegionalOnlyMarketTool(currentLocale, slug)) return undefined;
  if (routeType === "compare" && slug && isRegionalOnlyMarketCompare(currentLocale, slug)) return undefined;

  const locales = indexableLocalesForRoute(routeType, slug);
  if (locales.length === 0 || !locales.includes(currentLocale)) return undefined;

  const barePath = barePathForRoute(routeType, slug);
  const map: Record<string, string> = {};
  for (const loc of locales) {
    map[LOCALE_META[loc].hreflang] = canonicalUrl(localizePath(barePath, loc));
  }
  map["x-default"] = canonicalUrl(barePath);
  return map;
}

/**
 * Selective SSG prerender budget for localized dynamic routes (keeping build lean while
 * remaining catalog pages render via On-Demand ISR `dynamicParams = true, revalidate = 86400`).
 */
export function staticToolSlugsForLocale(locale: LocalizedLocale): string[] {
  const out = new Set<string>();
  // 1. Always prerender ALL legacy market tools for this locale (0 regressions / 0 cold hits)
  if (isMarketLocale(locale)) {
    for (const mt of getMarket(locale).tools) {
      out.add(mt.slug);
    }
  }
  // 2. Prerender Tier-1 top 30 flagship tools at build time; Tier 2/3 & long-tail tools serve via On-Demand ISR
  const tier = LOCALE_META[locale].tier;
  if (tier === 1) {
    const eligible = indexableToolSets.get(locale) ?? new Set<string>();
    let added = 0;
    for (const slug of priorityOrder) {
      if (added >= 30) break;
      if (eligible.has(slug)) {
        out.add(slug);
        added += 1;
      }
    }
  }
  return [...out];
}

export function staticCompareSlugsForLocale(locale: LocalizedLocale): string[] {
  const out = new Set<string>();
  // 1. Always prerender legacy market compare page for this locale
  if (isMarketLocale(locale)) {
    out.add(getMarket(locale).compare.slug);
  }
  // 2. Prerender Tier-1 curated compare pairs (up to 15 per Tier-1 locale); rest via On-Demand ISR
  const tier = LOCALE_META[locale].tier;
  if (tier === 1) {
    const eligible = indexableCompareSets.get(locale) ?? new Set<string>();
    let added = 0;
    for (const pair of curatedComparePairs) {
      if (added >= 15) break;
      const slug = compareSlug(pair.a, pair.b);
      if (eligible.has(slug)) {
        out.add(slug);
        added += 1;
      }
    }
  }
  return [...out];
}

export function staticAlternativeSlugsForLocale(locale: LocalizedLocale): string[] {
  // Keep build lean: prerender top 10 flagship alternatives for zh only; all other valid catalog tools render via ISR.
  if (locale !== "zh") return [];
  const eligible = indexableAlternativeSets.get(locale) ?? new Set<string>();
  const out: string[] = [];
  for (const slug of priorityOrder) {
    if (out.length >= 10) break;
    if (eligible.has(slug)) out.push(slug);
  }
  return out;
}

/**
 * Returns every indexable URL for a single locale sitemap shard (`/sitemap/{locale}.xml`).
 */
export function allSitePathsForLocale(locale: SupportedLocale): SitePath[] {
  const seen = new Set<string>();
  const out: SitePath[] = [];
  const push = (path: string, priority: number, changeFrequency: SitePath["changeFrequency"]) => {
    if (seen.has(path)) return;
    seen.add(path);
    out.push({ path, priority, changeFrequency });
  };

  const p = (bare: string) => localizePath(bare, locale);
  const isEn = locale === "en";

  push(p("/"), isEn ? 1 : 0.9, "daily");
  push(p("/tools"), isEn ? 0.9 : 0.8, "weekly");
  push(p("/compare"), 0.6, "weekly");
  push(p("/alternatives"), 0.7, "weekly");
  push(p("/sponsor"), 0.6, "monthly");
  push(p("/data"), 0.6, "monthly");
  push(p("/submit"), 0.5, "monthly");
  push(p("/about"), 0.4, "monthly");
  push(p("/badge"), 0.4, "monthly");
  push(p("/contact"), 0.3, "monthly");
  push(p("/newsletter"), 0.3, "monthly");
  push(p("/privacy"), 0.2, "monthly");
  push(p("/terms"), 0.2, "monthly");

  for (const hub of hubs) {
    push(p(`/category/${hub.slug}`), isEn ? 0.9 : 0.8, "weekly");
  }

  if (locale === "en") {
    for (const tool of tools) {
      push(`/tools/${tool.slug}`, 0.8, "weekly");
      push(`/alternatives/${tool.slug}`, 0.5, "weekly");
    }
    for (const pair of indexedComparePairs) {
      push(`/compare/${compareSlug(pair.a, pair.b)}`, 0.6, "weekly");
    }
    return out;
  }

  // Non-EN localized tools (strictly indexable native-translated tools)
  const toolSlugs = indexableToolSets.get(locale) ?? new Set<string>();
  for (const slug of toolSlugs) {
    push(p(`/tools/${slug}`), isLegacyMarketCatalogTool(locale, slug) ? 0.7 : 0.6, "weekly");
  }

  // Non-EN localized compares
  const compareSlugs = indexableCompareSets.get(locale) ?? new Set<string>();
  for (const slug of compareSlugs) {
    push(p(`/compare/${slug}`), isLegacyMarketCompare(locale, slug) ? 0.7 : 0.5, "weekly");
  }

  // Non-EN localized alternatives (Tier 1 & Tier 2 capped; Tier 3 = 0)
  const altSlugs = indexableAlternativeSets.get(locale) ?? new Set<string>();
  for (const slug of altSlugs) {
    push(p(`/alternatives/${slug}`), 0.5, "weekly");
  }

  // Regional-only market tools & compares (0 of 67 legacy URLs ever dropped)
  if (isMarketLocale(locale)) {
    const market = getMarket(locale);
    for (const mt of market.tools) {
      push(marketToolPath(locale, mt.slug), 0.7, "weekly");
    }
    push(marketComparePath(locale), 0.7, "weekly");
  }

  return out;
}

export function allLocalizedSitePaths(): SitePath[] {
  return SUPPORTED_LOCALES.flatMap((locale) => allSitePathsForLocale(locale));
}
