import comparePairsLite from "@/data/compare-pairs-lite.json" with { type: "json" };
import { LOCALIZED_LOCALES } from "@/i18n/config";
import { getMarket, isMarketLocale } from "@/lib/markets";

const pairs = comparePairsLite as Array<[string, string]>;
const canonicalCompareSet = new Set(pairs.map(([a, b]) => `${a}-vs-${b}`));
const reversedCompareMap = new Map<string, string>();

for (const [a, b] of pairs) {
  const canonical = `${a}-vs-${b}`;
  const reversed = `${b}-vs-${a}`;
  if (reversed !== canonical && !canonicalCompareSet.has(reversed)) {
    reversedCompareMap.set(reversed, canonical);
  }
}

const LOCALE_ALTERNATION = [...LOCALIZED_LOCALES]
  .sort((a, b) => b.length - a.length)
  .map((code) => code.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
  .join("|");

const COMPARE_PATH_RE = new RegExp(`^(\\/(${LOCALE_ALTERNATION}))?\\/compare\\/([^/]+)\\/?$`);

/** Return canonical `/compare/a-vs-b` (or `/{locale}/compare/a-vs-b`) 301 destination when a pair is requested in reverse order. */
export function reversedCompareRedirect(pathname: string): string | null {
  const match = COMPARE_PATH_RE.exec(pathname);
  if (!match) return null;
  const prefix = match[1] ?? "";
  const locale = match[2];
  const slug = match[3] ?? "";
  // Preserve legacy regional market compare URLs (e.g. /ar/compare/kling-o1-vs-runway-aleph)
  if (locale && isMarketLocale(locale) && getMarket(locale).compare.slug === slug) {
    return null;
  }
  const canonical = reversedCompareMap.get(slug);
  return canonical ? `${prefix}/compare/${canonical}` : null;
}
