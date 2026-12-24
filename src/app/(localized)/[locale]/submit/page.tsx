import { notFound } from "next/navigation";
import { SubmitView } from "@/components/views/submit-view";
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
    title: dict.submit.metaTitle,
    description: dict.submit.metaDescription,
    path: `/${locale}/submit`,
    locale,
    languages: buildHreflangMap(locale, "submit"),
  });
}

export default async function LocalizedSubmitPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocalizedLocale(locale)) notFound();
  return <SubmitView locale={locale} />;
}
