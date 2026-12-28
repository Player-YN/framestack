import { notFound } from "next/navigation";
import { BestDetailView } from "@/components/views/best-view";
import { LOCALIZED_LOCALES, isLocalizedLocale } from "@/i18n/config";
import {
  BEST_COLLECTION_SLUGS,
  bestHreflangMap,
  getBestCollection,
  isBestLocaleIndexable,
} from "@/lib/best-collections";
import { pageMetadata } from "@/lib/metadata";

export const dynamicParams = false;
/** Pure static Edge CDN cache; zero timed ISR churn. */
export const revalidate = false;

export function generateStaticParams() {
  return LOCALIZED_LOCALES.flatMap((locale) =>
    BEST_COLLECTION_SLUGS.map((slug) => ({ locale, slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocalizedLocale(locale)) return {};
  const collection = getBestCollection(slug);
  if (!collection) return {};

  const zh = locale === "zh" || locale === "zh-Hant";
  const indexable = isBestLocaleIndexable(locale);

  return pageMetadata({
    title: zh
      ? `${collection.titleZh}（${collection.stats.total} 款工具核验对比）`
      : `${collection.title} — ${collection.stats.total} Audited Tools`,
    description: zh ? collection.metaDescriptionZh : collection.metaDescription,
    path: `/${locale}/best/${slug}`,
    locale,
    noIndex: !indexable,
    languages: indexable ? bestHreflangMap(locale, slug) : undefined,
  });
}

export default async function LocalizedBestCollectionPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocalizedLocale(locale)) notFound();
  const collection = getBestCollection(slug);
  if (!collection) notFound();
  return <BestDetailView collection={collection} locale={locale} />;
}
