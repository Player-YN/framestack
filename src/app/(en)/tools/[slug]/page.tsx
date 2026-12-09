import { notFound } from "next/navigation";
import { ToolOfficialResources } from "@/components/tool-official-resources";
import { ToolView } from "@/components/views/tool-view";
import { clampWords, enSummary, getTool, tools } from "@/lib/catalog";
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
    title: `${tool.name}: agent editing features, exports & pricing`,
    description: clampWords(enSummary(tool), 180) + " Attributes checked against official pages.",
    path: `/tools/${slug}`,
    alt: { en: `/tools/${slug}`, zh: `/zh/tools/${slug}` },
  });
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) notFound();
  return (
    <>
      <ToolView tool={tool} locale="en" />
      <ToolOfficialResources tool={tool} locale="en" />
    </>
  );
}
