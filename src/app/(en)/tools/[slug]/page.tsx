import { notFound } from "next/navigation";
import { ToolView } from "@/components/views/tool-view";
import { clampWords, enSummary, getTool, tools } from "@/lib/catalog";
import { buildHreflangMap } from "@/lib/i18n-indexation";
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
    locale: "en",
    languages: buildHreflangMap("en", "tool", slug),
    useRouteOgImage: true,
  });
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) notFound();
  return <ToolView tool={tool} locale="en" />;
}
