import Link from "next/link";
import { notFound } from "next/navigation";
import { Faq1 } from "@/components/blocks/faq-1";
import { Crumbs } from "@/components/crumbs";
import { ToolCard } from "@/components/tool-card";
import { alternativesFor, compareSlug, getTool, relatedPairs, toCompact, tools } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";
import { alternativesPageFaq } from "@/lib/page-faq";
import { breadcrumbSchema, faqSchema, itemListSchema, JsonLd } from "@/lib/structured-data";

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
  const cards = alts.map((entry) => toCompact(entry, "en"));
  const pairs = relatedPairs(tool);
  const relatedLabels = [
    tool.name,
    ...pairs.map((pair) => {
      const other = getTool(pair.a === slug ? pair.b : pair.a);
      return `${tool.name} vs ${other?.name}`;
    }),
  ];
  const faq = alternativesPageFaq({ name: tool.name, alternatives: cards, relatedLabels });
  return (
    <div className="mx-auto flex max-w-content flex-col gap-6 px-4 py-8">
      <JsonLd
        data={[
          breadcrumbSchema([{ name: "Directory", path: "/" }, { name: tool.name, path: `/tools/${slug}` }, { name: "Alternatives", path: `/alternatives/${slug}` }]),
          itemListSchema(`${tool.name} alternatives`, `/alternatives/${slug}`, alts.map((t) => ({ name: t.name, path: `/tools/${t.slug}` }))),
          faqSchema(faq),
        ]}
      />
      <Crumbs items={[{ name: "Directory", href: "/" }, { name: tool.name, href: `/tools/${slug}` }, { name: "Alternatives" }]} />
      <h1 className="font-heading text-4xl font-semibold">{tool.name} alternatives</h1>
      <p className="max-w-2xl text-sm text-muted-foreground">Ranked by shared hub, then shared control surface. {alts.length} tools.</p>
      <nav aria-label="Related pages" className="flex flex-col gap-3">
        <h2 className="h2">Related pages</h2>
        <div className="flex flex-wrap gap-2">
          <Link href={`/tools/${slug}`} className="btn-secondary">{tool.name}</Link>
          {pairs.map((pair) => {
            const other = getTool(pair.a === slug ? pair.b : pair.a);
            return (
              <Link key={compareSlug(pair.a, pair.b)} href={`/compare/${compareSlug(pair.a, pair.b)}`} className="btn-secondary">
                {tool.name} vs {other?.name}
              </Link>
            );
          })}
        </div>
      </nav>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((t) => (
          <ToolCard key={t.slug} tool={t} />
        ))}
      </div>
      <Faq1 id="faq" title="FAQ" description="Answers repeat the alternatives, card values, and related links already listed on this page." items={faq} />
    </div>
  );
}
