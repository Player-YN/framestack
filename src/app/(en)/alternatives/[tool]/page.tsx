import { notFound } from "next/navigation";
import { Crumbs } from "@/components/crumbs";
import { ToolCard } from "@/components/tool-card";
import { alternativesFor, getTool, tools } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbSchema, itemListSchema, JsonLd } from "@/lib/structured-data";

export const dynamicParams = false;

export function generateStaticParams() {
  return tools.map((t) => ({ tool: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ tool: string }> }) {
  const { tool: slug } = await params;
  const tool = getTool(slug);
  if (!tool) return {};
  return pageMetadata({
    title: `${tool.name} alternatives for AI video editing`,
    description: `Tools similar to ${tool.name}, ranked by shared hub and control surface (MCP, API, CLI, plugin). Attributes checked against official pages.`,
    path: `/alternatives/${slug}`,
  });
}

export default async function AlternativesPage({ params }: { params: Promise<{ tool: string }> }) {
  const { tool: slug } = await params;
  const tool = getTool(slug);
  if (!tool) notFound();
  const alts = alternativesFor(tool, 12);
  return (
    <div className="mx-auto flex max-w-content flex-col gap-6 px-4 py-8">
      <JsonLd
        data={[
          breadcrumbSchema([{ name: "Directory", path: "/" }, { name: tool.name, path: `/tools/${slug}` }, { name: "Alternatives", path: `/alternatives/${slug}` }]),
          itemListSchema(`${tool.name} alternatives`, `/alternatives/${slug}`, alts.map((t) => ({ name: t.name, path: `/tools/${t.slug}` }))),
        ]}
      />
      <Crumbs items={[{ name: "Directory", href: "/" }, { name: tool.name, href: `/tools/${slug}` }, { name: "Alternatives" }]} />
      <h1 className="font-heading text-4xl font-semibold">{tool.name} alternatives</h1>
      <p className="max-w-2xl text-sm text-muted-foreground">Ranked by shared hub, then shared control surface. {alts.length} tools.</p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {alts.map((t) => (
          <ToolCard key={t.slug} tool={t} />
        ))}
      </div>
    </div>
  );
}
