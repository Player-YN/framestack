import { notFound } from "next/navigation";
import { ToolsIndexView } from "@/components/views/tools-index-view";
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
    title: dict.toolsIndex.metaTitle,
    description: dict.toolsIndex.metaDescription,
    path: `/${locale}/tools`,
    locale,
    languages: buildHreflangMap(locale, "toolsIndex"),
  });
}

export default async function LocalizedToolsIndex({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocalizedLocale(locale)) notFound();
  return <ToolsIndexView locale={locale} />;
}
