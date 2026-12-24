import { notFound } from "next/navigation";
import { HubView } from "@/components/views/hub-view";
import { LOCALIZED_LOCALES, isLocalizedLocale } from "@/i18n/config";
import { getDictionary, getLocalizedHub } from "@/i18n/get-dictionary";
import { getHub, hubs, toolsInHub } from "@/lib/catalog";
import { buildHreflangMap } from "@/lib/i18n-indexation";
import { pageMetadata } from "@/lib/metadata";

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALIZED_LOCALES.flatMap((locale) =>
    hubs.map((hub) => ({ locale, slug: hub.slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocalizedLocale(locale)) return {};
  const hub = getHub(slug);
  if (!hub) return {};
  const locHub = getLocalizedHub(hub, locale);
  const dict = getDictionary(locale);
  const count = toolsInHub(slug).length;
  return pageMetadata({
    title: `${locHub.title} (${count} ${dict.ui.tools})`,
    description: locHub.intro.slice(0, 300),
    path: `/${locale}/category/${slug}`,
    locale,
    languages: buildHreflangMap(locale, "hub", slug),
  });
}

export default async function LocalizedHubPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocalizedLocale(locale)) notFound();
  const hub = getHub(slug);
  if (!hub) notFound();
  return <HubView hub={hub} locale={locale} />;
}
