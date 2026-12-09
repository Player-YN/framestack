import { notFound } from "next/navigation";
import { ToolOfficialResources } from "@/components/tool-official-resources";
import { ToolView } from "@/components/views/tool-view";
import { clampWords, getTool, tools, zhSummary } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";

export const dynamicParams = false;

export function generateStaticParams() {
  return tools.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) return {};
  return pageMetadata({
    title: `${tool.name}：Agent 剪辑功能、导出格式与价格`,
    description: clampWords(zhSummary(tool), 160),
    path: `/zh/tools/${slug}`,
    alt: { en: `/tools/${slug}`, zh: `/zh/tools/${slug}` },
    locale: "zh",
  });
}

export default async function ZhToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) notFound();
  return (
    <>
      <ToolView tool={tool} locale="zh" />
      <ToolOfficialResources tool={tool} locale="zh" />
    </>
  );
}
