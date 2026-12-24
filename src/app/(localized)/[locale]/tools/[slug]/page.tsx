import { notFound } from "next/navigation";
import { MarketToolPage } from "@/components/market/market-view";
import { ToolView } from "@/components/views/tool-view";
import { LOCALIZED_LOCALES, isLocalizedLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { clampWords, getTool, summaryFor } from "@/lib/catalog";
import { buildHreflangMap, isIndexable, staticToolSlugsForLocale } from "@/lib/i18n-indexation";
import { getMarketTool, isMarketLocale } from "@/lib/markets";
import { pageMetadata } from "@/lib/metadata";

export const dynamicParams = true;
export const revalidate = 86400;

export function generateStaticParams() {
  return LOCALIZED_LOCALES.flatMap((locale) =>
    staticToolSlugsForLocale(locale).map((slug) => ({ locale, slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocalizedLocale(locale)) return {};

  const tool = getTool(slug);
  if (tool) {
    const dict = getDictionary(locale);
    const indexable = isIndexable(locale, "tool", slug);
    const marketTool = isMarketLocale(locale) ? getMarketTool(locale, slug) : undefined;
    return pageMetadata({
      title: marketTool?.metaTitle ?? `${tool.name}${dict.tool.metaTitleSuffix}`,
      description: marketTool?.metaDescription ?? `${clampWords(summaryFor(tool, locale), 180)} ${dict.tool.metaDescSuffix}`,
      path: `/${locale}/tools/${slug}`,
      locale,
      noIndex: !indexable,
      languages: indexable ? buildHreflangMap(locale, "tool", slug) : undefined,
      ogImageUrl: `/tools/${slug}/opengraph-image`,
    });
  }

  // Fallback to regional-only market tool (e.g. /ja/tools/vrew, /ko/tools/gom-mix)
  if (isMarketLocale(locale)) {
    const marketTool = getMarketTool(locale, slug);
    if (marketTool) {
      return pageMetadata({
        title: marketTool.metaTitle,
        description: marketTool.metaDescription,
        path: `/${locale}/tools/${slug}`,
        locale,
        // Regional-only editorial guide: self-canonical, NO hreflang
      });
    }
  }

  return {};
}

export default async function LocalizedToolPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocalizedLocale(locale)) notFound();

  const tool = getTool(slug);
  if (tool) {
    return <ToolView tool={tool} locale={locale} />;
  }

  if (isMarketLocale(locale) && getMarketTool(locale, slug)) {
    return <MarketToolPage locale={locale} slug={slug} />;
  }

  notFound();
}
