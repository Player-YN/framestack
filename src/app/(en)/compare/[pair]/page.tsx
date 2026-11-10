import Link from "next/link";
import { notFound } from "next/navigation";
import { AttrBadge, fieldKind, NotVerified } from "@/components/attr-badge";
import { Faq1 } from "@/components/blocks/faq-1";
import { Crumbs } from "@/components/crumbs";
import { comparePairs, compareSlug, getPair, hasEvidence } from "@/lib/catalog";
import { fl } from "@/lib/labels";
import { pageMetadata } from "@/lib/metadata";
import { compareAttributeFields, comparePageFaq, compareValueList, freeTierCellText, openSourceCellText, type CompareAttributeField } from "@/lib/page-faq";
import { breadcrumbSchema, faqSchema, JsonLd } from "@/lib/structured-data";
import type { Tool } from "@/lib/types";

export const dynamicParams = false;

export function generateStaticParams() {
  return comparePairs.map((p) => ({ pair: compareSlug(p.a, p.b) }));
}

export async function generateMetadata({ params }: { params: Promise<{ pair: string }> }) {
  const { pair } = await params;
  const found = getPair(pair);
  if (!found) return {};
  return pageMetadata({
    title: `${found.a.name} vs ${found.b.name}: agent editing compared`,
    description: `${found.a.name} vs ${found.b.name} side by side: control surface (MCP, API, CLI), autonomy, export formats, hosting and free tier, each backed by the vendor's own page.`,
    path: `/compare/${pair}`,
  });
}

function cell(tool: Tool, field: CompareAttributeField) {
  const values = compareValueList(tool, field, hasEvidence);
  if (!values) return <NotVerified locale="en" />;
  return (
    <div className="flex flex-wrap gap-1">
      {values.map((v) => (
        <AttrBadge key={v.value} value={v.value} locale="en" kind={fieldKind[field] ?? "ops"} evidence={v.evidence} />
      ))}
    </div>
  );
}

export default async function ComparePage({ params }: { params: Promise<{ pair: string }> }) {
  const { pair } = await params;
  const found = getPair(pair);
  if (!found) notFound();
  const { a, b } = found;
  const faq = comparePageFaq(a, b, hasEvidence);
  return (
    <div className="mx-auto flex max-w-content flex-col gap-6 px-4 py-8">
      <JsonLd
        data={[
          breadcrumbSchema([{ name: "Directory", path: "/" }, { name: "Compare", path: "/compare" }, { name: `${a.name} vs ${b.name}`, path: `/compare/${pair}` }]),
          faqSchema(faq),
        ]}
      />
      <Crumbs items={[{ name: "Directory", href: "/" }, { name: "Compare", href: "/compare" }, { name: `${a.name} vs ${b.name}` }]} />
      <h1 className="h1">{a.name} vs {b.name}</h1>
      <nav aria-label="Related pages" className="flex flex-col gap-3">
        <h2 className="h2">Related pages</h2>
        <div className="flex flex-wrap gap-2">
          <Link href={`/tools/${a.slug}`} className="btn-secondary">{a.name}</Link>
          <Link href={`/tools/${b.slug}`} className="btn-secondary">{b.name}</Link>
          <Link href={`/alternatives/${a.slug}`} className="btn-secondary">{a.name} alternatives</Link>
          <Link href={`/alternatives/${b.slug}`} className="btn-secondary">{b.name} alternatives</Link>
        </div>
      </nav>
      <div className="panel overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-card">
            <tr>
              <th className="p-3" />
              {[a, b].map((t) => (
                <th key={t.slug} className="p-3 font-heading text-base">
                  <Link href={`/tools/${t.slug}`} className="hover:text-primary">{t.name}</Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {compareAttributeFields.map((f) => (
              <tr key={f} className="border-t border-border align-top">
                <th scope="row" className="w-40 p-3 font-mono text-[11px] font-normal uppercase text-muted-foreground">{fl(f, "en")}</th>
                <td className="p-3">{cell(a, f)}</td>
                <td className="p-3">{cell(b, f)}</td>
              </tr>
            ))}
            <tr className="border-t border-border">
              <th scope="row" className="p-3 font-mono text-[11px] font-normal uppercase text-muted-foreground">Free tier</th>
              {[a, b].map((t) => (
                <td key={t.slug} className="p-3 font-mono text-xs">{t.freeTier === true ? freeTierCellText(t.freeTier) : <NotVerified locale="en" />}</td>
              ))}
            </tr>
            <tr className="border-t border-border">
              <th scope="row" className="p-3 font-mono text-[11px] font-normal uppercase text-muted-foreground">Open source</th>
              {[a, b].map((t) => (
                <td key={t.slug} className="p-3 font-mono text-xs">{openSourceCellText(t)}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">✓ = quoted on the vendor&apos;s official page (hover or long-press for the snippet). Edit ops, hosting and pricing model come from an official-page scan and are not yet checked field by field.</p>
      <Faq1 id="faq" title="FAQ" description="Answers repeat the comparison table on this page." items={faq} />
    </div>
  );
}
