import { notFound } from "next/navigation";
import { AlternativesDetailView } from "@/components/views/alternatives-detail-view";
import { LOCALIZED_LOCALES, isLocalizedLocale } from "@/i18n/config";
import { formatTemplate, getDictionary } from "@/i18n/get-dictionary";
import { getTool } from "@/lib/catalog";
import { buildHreflangMap, isIndexable, staticAlternativeSlugsForLocale } from "@/lib/i18n-indexation";
import { pageMetadata } from "@/lib/metadata";

export const dynamicParams = true;
export const revalidate = 86400;

export function generateStaticParams() {
  return LOCALIZED_LOCALES.flatMap((locale) =>
    staticAlternativeSlugsForLocale(locale).map((tool) => ({ locale, tool })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; tool: string }>;
}) {
  const { locale, tool: slug } = await params;
  if (!isLocalizedLocale(locale)) return {};
  const tool = getTool(slug);
  if (!tool) return {};
  const dict = getDictionary(locale);
  const indexable = isIndexable(locale, "alternatives", slug);
  return pageMetadata({
    title: `${tool.name} ${dict.alternatives.detailTitleSuffix}`.replace(/\s+/g, " ").trim(),
    description: formatTemplate(dict.alternatives.detailDesc, { name: tool.name }),
    path: `/${locale}/alternatives/${slug}`,
    locale,
    noIndex: !indexable,
    languages: indexable ? buildHreflangMap(locale, "alternatives", slug) : undefined,
  });
}

export default async function LocalizedAlternativesPage({
  params,
}: {
  params: Promise<{ locale: string; tool: string }>;
}) {
  const { locale, tool: slug } = await params;
  if (!isLocalizedLocale(locale)) notFound();
  const tool = getTool(slug);
  if (!tool) notFound();
  return <AlternativesDetailView tool={tool} locale={locale} />;
}
