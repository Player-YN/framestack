import { notFound } from "next/navigation";
import { HubView } from "@/components/views/hub-view";
import { getHub, hubs, toolsInHub } from "@/lib/catalog";
import { buildHreflangMap } from "@/lib/i18n-indexation";
import { pageMetadata } from "@/lib/metadata";

export const dynamicParams = false;

export function generateStaticParams() {
  return hubs.map((h) => ({ slug: h.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const hub = getHub(slug);
  if (!hub) return {};
  return pageMetadata({
    title: `${hub.title} (${toolsInHub(slug).length} tools compared)`,
    description: `${hub.intro} Compare control surface, autonomy, export formats and free tier — every value backed by the vendor's own page.`.slice(0, 300),
    path: `/category/${slug}`,
    locale: "en",
    languages: buildHreflangMap("en", "hub", slug),
  });
}

export default async function HubPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const hub = getHub(slug);
  if (!hub) notFound();
  return <HubView hub={hub} locale="en" />;
}
