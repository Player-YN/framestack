import { notFound } from "next/navigation";
import { TermsView } from "@/components/views/static-pages-views";
import { isLocalizedLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { buildHreflangMap } from "@/lib/i18n-indexation";
import { pageMetadata } from "@/lib/metadata";

export const dynamicParams = true;
export const revalidate = 86400;

export function generateStaticParams() {
  return [{ locale: "zh" }];
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocalizedLocale(locale)) return {};
  const dict = getDictionary(locale);
  return pageMetadata({
    title: dict.staticPages.termsTitle,
    description: dict.staticPages.termsDesc,
    path: `/${locale}/terms`,
    locale,
    languages: buildHreflangMap(locale, "terms"),
  });
}

export default async function LocalizedTermsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocalizedLocale(locale)) notFound();
  return <TermsView locale={locale} />;
}
