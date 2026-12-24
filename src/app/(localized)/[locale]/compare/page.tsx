import { notFound } from "next/navigation";
import { CompareIndexView } from "@/components/views/compare-index-view";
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
    title: dict.compare.metaTitle,
    description: dict.compare.metaDescription,
    path: `/${locale}/compare`,
    locale,
    languages: buildHreflangMap(locale, "compareIndex"),
  });
}

export default async function LocalizedCompareIndex({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocalizedLocale(locale)) notFound();
  return <CompareIndexView locale={locale} />;
}
