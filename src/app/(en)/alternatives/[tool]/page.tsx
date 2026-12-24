import { notFound } from "next/navigation";
import { AlternativesDetailView } from "@/components/views/alternatives-detail-view";
import { getTool, topPriorityToolSlugs } from "@/lib/catalog";
import { buildHreflangMap } from "@/lib/i18n-indexation";
import { pageMetadata } from "@/lib/metadata";

export const dynamicParams = true;
export const revalidate = 86400;

export function generateStaticParams() {
  return topPriorityToolSlugs(40).map((tool) => ({ tool }));
}

export async function generateMetadata({ params }: { params: Promise<{ tool: string }> }) {
  const { tool: slug } = await params;
  const tool = getTool(slug);
  if (!tool) return {};
  return pageMetadata({
    title: `${tool.name} alternatives for AI video editing`,
    description: `Tools similar to ${tool.name}, ranked by shared hub and control surface (MCP, API, CLI, plugin). Attributes checked against official pages.`,
    path: `/alternatives/${slug}`,
    locale: "en",
    languages: buildHreflangMap("en", "alternatives", slug),
  });
}

export default async function AlternativesPage({ params }: { params: Promise<{ tool: string }> }) {
  const { tool: slug } = await params;
  const tool = getTool(slug);
  if (!tool) notFound();
  return <AlternativesDetailView tool={tool} locale="en" />;
}
