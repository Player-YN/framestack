import { notFound } from "next/navigation";
import { MarketComparePage } from "@/components/market/market-view";
import { CompareDetailView } from "@/components/views/compare-detail-view";
import { LOCALIZED_LOCALES, isLocalizedLocale } from "@/i18n/config";
import { formatTemplate, getDictionary } from "@/i18n/get-dictionary";
import { getPair } from "@/lib/catalog";
import { buildHreflangMap, isIndexable, staticCompareSlugsForLocale } from "@/lib/i18n-indexation";
import { getMarket, isMarketLocale } from "@/lib/markets";
import { pageMetadata } from "@/lib/metadata";

export const dynamicParams = true;
export const revalidate = 86400;

export function generateStaticParams() {
  return LOCALIZED_LOCALES.flatMap((locale) =>
    staticCompareSlugsForLocale(locale).map((pair) => ({ locale, pair })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; pair: string }>;
}) {
  const { locale, pair } = await params;
  if (!isLocalizedLocale(locale)) return {};

  // Check catalog comparison first
  const found = getPair(pair);
  if (found) {
    const dict = getDictionary(locale);
    const indexable = isIndexable(locale, "compare", pair);
    return pageMetadata({
      title: `${found.a.name} vs ${found.b.name}${dict.compare.detailTitleSuffix}`,
      description: formatTemplate(dict.compare.detailDesc, { a: found.a.name, b: found.b.name }),
      path: `/${locale}/compare/${pair}`,
      locale,
      noIndex: !indexable,
      languages: indexable ? buildHreflangMap(locale, "compare", pair) : undefined,
    });
  }

  // Fallback to regional-only market comparison (e.g. /ja/compare/vrew-vs-video-brain)
  if (isMarketLocale(locale)) {
    const market = getMarket(locale);
    if (market.compare.slug === pair) {
      return pageMetadata({
        title: market.compare.metaTitle,
        description: market.compare.metaDescription,
        path: `/${locale}/compare/${pair}`,
        locale,
      });
    }
  }

  return {};
}

export default async function LocalizedComparePage({
  params,
}: {
  params: Promise<{ locale: string; pair: string }>;
}) {
  const { locale, pair } = await params;
  if (!isLocalizedLocale(locale)) notFound();

  const found = getPair(pair);
  if (found) {
    return <CompareDetailView a={found.a} b={found.b} pair={pair} locale={locale} />;
  }

  if (isMarketLocale(locale) && getMarket(locale).compare.slug === pair) {
    return <MarketComparePage locale={locale} />;
  }

  notFound();
}
