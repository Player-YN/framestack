import { notFound } from "next/navigation";
import { PricingWithFaq } from "@/components/views/pricing-with-faq";
import { LOCALIZED_LOCALES, isLocalizedLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { buildHreflangMap } from "@/lib/i18n-indexation";
import { pageMetadata } from "@/lib/metadata";

export const dynamicParams = false;
export const revalidate = false;

export function generateStaticParams() {
  return LOCALIZED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocalizedLocale(locale)) return {};
  const dict = getDictionary(locale);
  return pageMetadata({
    title: dict.data.metaTitle,
    description: dict.data.metaDescription,
    path: `/${locale}/data`,
    locale,
    languages: buildHreflangMap(locale, "data"),
  });
}

export default async function LocalizedDataPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocalizedLocale(locale)) notFound();
  return <PricingWithFaq locale={locale} />;
}
