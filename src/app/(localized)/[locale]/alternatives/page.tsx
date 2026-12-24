import { notFound } from "next/navigation";
import { AlternativesIndexView } from "@/components/views/alternatives-index-view";
import { LOCALIZED_LOCALES, isLocalizedLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { buildHreflangMap } from "@/lib/i18n-indexation";
import { pageMetadata } from "@/lib/metadata";

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALIZED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocalizedLocale(locale)) return {};
  const dict = getDictionary(locale);
  return pageMetadata({
    title: dict.alternatives.metaTitle,
    description: dict.alternatives.metaDescription,
    path: `/${locale}/alternatives`,
    locale,
    languages: buildHreflangMap(locale, "alternativesIndex"),
  });
}

export default async function LocalizedAlternativesIndex({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocalizedLocale(locale)) notFound();
  return <AlternativesIndexView locale={locale} />;
}
