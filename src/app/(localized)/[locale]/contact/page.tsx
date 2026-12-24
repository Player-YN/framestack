import { notFound } from "next/navigation";
import { ContactView } from "@/components/views/static-pages-views";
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
    title: dict.staticPages.contactTitle,
    description: dict.staticPages.contactDesc,
    path: `/${locale}/contact`,
    locale,
    languages: buildHreflangMap(locale, "contact"),
  });
}

export default async function LocalizedContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocalizedLocale(locale)) notFound();
  return <ContactView locale={locale} />;
}
