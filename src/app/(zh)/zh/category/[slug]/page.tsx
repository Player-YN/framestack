import { notFound } from "next/navigation";
import { HubView } from "@/components/views/hub-view";
import { getHub, hubs, parseFilters, toolsInHub } from "@/lib/catalog";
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
    title: `${hub.titleZh}（${toolsInHub(slug).length} 个工具对比）`,
    description: `${hub.introZh} 按控制方式、自主程度、导出格式、免费档对比，均有官网证据。`,
    path: `/zh/category/${slug}`,
    alt: { en: `/category/${slug}`, zh: `/zh/category/${slug}` },
    locale: "zh",
  });
}

export default async function ZhHubPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { slug } = await params;
  const hub = getHub(slug);
  if (!hub) notFound();
  return <HubView hub={hub} locale="zh" state={parseFilters(await searchParams)} />;
}
