import { notFound } from "next/navigation";
import { SponsorWithFaq } from "@/components/views/sponsor-with-faq";
import { LOCALIZED_LOCALES, isLocalizedLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { buildHreflangMap } from "@/lib/i18n-indexation";
import { pageMetadata } from "@/lib/metadata";
import { formatOfferRange } from "@/lib/plans";

export const dynamicParams = false;
export const revalidate = false;

const OFFER_RANGE = formatOfferRange("sponsor-page");
const LAUNCH_RANGE = formatOfferRange("launch");

export function generateStaticParams() {
  return LOCALIZED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocalizedLocale(locale)) return {};
  const dict = getDictionary(locale);
  const title = dict.sponsor.metaTitle.replace(/\$19[–-]\$299/g, OFFER_RANGE);
  const description = dict.sponsor.metaDescription
    .replace(/\$19[–-]\$299/g, OFFER_RANGE)
    .replace(/\$19[–-]\$49/g, LAUNCH_RANGE);
  return pageMetadata({
    title,
    description,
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
