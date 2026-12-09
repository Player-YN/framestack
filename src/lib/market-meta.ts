import { pageMetadata } from "@/lib/metadata";
import { getMarket, getMarketTool, marketComparePath, marketToolPath, type MarketLocale } from "@/lib/markets";

export function marketHomeMetadata(locale: MarketLocale) {
  const market = getMarket(locale);
  return pageMetadata({
    title: `${market.metaTitle} · FrameStack`,
    description: market.metaDescription,
    path: market.path,
    openGraphLocale: market.ogLocale,
  });
}

export function marketToolMetadata(locale: MarketLocale, slug: string) {
  const tool = getMarketTool(locale, slug);
  if (!tool) return {};
  return pageMetadata({
    title: tool.metaTitle,
    description: tool.metaDescription,
    path: marketToolPath(locale, slug),
    openGraphLocale: getMarket(locale).ogLocale,
  });
}

export function marketCompareMetadata(locale: MarketLocale) {
  const market = getMarket(locale);
  return pageMetadata({
    title: market.compare.metaTitle,
    description: market.compare.metaDescription,
    path: marketComparePath(locale),
    openGraphLocale: market.ogLocale,
  });
}
