import { notFound } from "next/navigation";
import { SponsorWithFaq } from "@/components/views/sponsor-with-faq";
import { LOCALIZED_LOCALES, isLocalizedLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { buildHreflangMap } from "@/lib/i18n-indexation";
import { pageMetadata } from "@/lib/metadata";

export const dynamicParams = false;
export const revalidate = 86400;

export function generateStaticParams() {
  return LOCALIZED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocalizedLocale(locale)) return {};
  const dict = getDictionary(locale);
  return pageMetadata({
    title: dict.sponsor.metaTitle,
    description: dict.sponsor.metaDescription,
    path: `/${locale}/sponsor`,
    locale,
    languages: buildHreflangMap(locale, "sponsor"),
  });
}

export default async function LocalizedSponsorPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocalizedLocale(locale)) notFound();
  return <SponsorWithFaq locale={locale} />;
}
