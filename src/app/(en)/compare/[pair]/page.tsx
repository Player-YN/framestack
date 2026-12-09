import Link from "next/link";
import { ArrowRight, ExternalLink, Scale } from "lucide-react";
import { notFound } from "next/navigation";
import { AttrBadge, fieldKind, NotVerified } from "@/components/attr-badge";
import { Faq1 } from "@/components/blocks/faq-1";
import { Crumbs } from "@/components/crumbs";
import { outboundLink } from "@/lib/affiliates";
import { comparePairs, compareSlug, getPair, hasEvidence, hostOf, isCuratedPair, summaryFor } from "@/lib/catalog";
import { fl, vl } from "@/lib/labels";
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
    noIndex: !isCuratedPair(pair),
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

function buildVerifiedHighlights(a: Tool, b: Tool): string[] {
  const notes: string[] = [];
  const aMcp = a.controlSurface.includes("mcp");
  const bMcp = b.controlSurface.includes("mcp");
  if (aMcp !== bMcp) {
    notes.push(
      aMcp
        ? `${a.name} lists MCP support on its official pages; ${b.name} does not list a verified MCP control surface.`
        : `${b.name} lists MCP support on its official pages; ${a.name} does not list a verified MCP control surface.`,
    );
  } else if (aMcp && bMcp) {
    notes.push(`Both ${a.name} and ${b.name} expose MCP control surfaces for AI agents.`);
  }

  const aApi = a.controlSurface.includes("api");
  const bApi = b.controlSurface.includes("api");
  if (aApi !== bApi) {
    notes.push(
      aApi
        ? `${a.name} documents an editing API; ${b.name} focuses on ${b.controlSurface.map((v) => vl(v, "en")).join(", ") || "unverified control surfaces"}.`
        : `${b.name} documents an editing API; ${a.name} focuses on ${a.controlSurface.map((v) => vl(v, "en")).join(", ") || "unverified control surfaces"}.`,
    );
  }

  if (a.openSource !== b.openSource) {
    notes.push(
      a.openSource
        ? `${a.name} is open source (${a.license ?? "public repo"}); ${b.name} is proprietary or has no stated open-source license.`
        : `${b.name} is open source (${b.license ?? "public repo"}); ${a.name} is proprietary or has no stated open-source license.`,
    );
  }

  if (a.freeTier !== b.freeTier) {
    if (a.freeTier === true) {
      notes.push(`${a.name} confirms a free tier on its pricing page; ${b.name}'s free tier is not verified.`);
    } else if (b.freeTier === true) {
      notes.push(`${b.name} confirms a free tier on its pricing page; ${a.name}'s free tier is not verified.`);
    }
  }

  if (!notes.length) {
    const aCount = Object.keys(a.evidence ?? {}).length;
    const bCount = Object.keys(b.evidence ?? {}).length;
    notes.push(
      `FrameStack records ${aCount} vendor-page evidence snippet${aCount === 1 ? "" : "s"} for ${a.name} and ${bCount} for ${b.name}. Inspect the table below to compare control surfaces, exports, and hosting row by row.`,
    );
  }

  return notes;
}

export default async function ComparePage({ params }: { params: Promise<{ pair: string }> }) {
  const { pair } = await params;
  const found = getPair(pair);
  if (!found) notFound();
  const { a, b } = found;
  const faq = comparePageFaq(a, b, hasEvidence);
  const highlights = buildVerifiedHighlights(a, b);
  return (
    <div className="mx-auto flex max-w-content flex-col gap-8 px-4 py-8">
      <JsonLd
        data={[
          breadcrumbSchema([{ name: "Directory", path: "/" }, { name: "Compare", path: "/compare" }, { name: `${a.name} vs ${b.name}`, path: `/compare/${pair}` }]),
          faqSchema(faq),
        ]}
      />
      <Crumbs items={[{ name: "Directory", href: "/" }, { name: "Compare", href: "/compare" }, { name: `${a.name} vs ${b.name}` }]} />
      <header className="flex max-w-3xl flex-col gap-3">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-primary">Evidence-backed comparison</p>
        <h1 className="h1">{a.name} vs {b.name}</h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          Side-by-side breakdown of {a.name} and {b.name} using only attributes confirmed on each vendor&apos;s official documentation and pricing pages.
        </p>
      </header>

      <section aria-label="Direct vendor comparison cards" className="grid gap-4 md:grid-cols-2">
        {[a, b].map((t) => {
          const evCount = Object.keys(t.evidence ?? {}).length;
          const siteOut = outboundLink(t, "site", "compare_card");
          const pricingOut = t.pricingUrl ? outboundLink(t, "pricing", "compare_card") : null;
          return (
            <div key={t.slug} className="panel flex flex-col justify-between gap-4 rounded-2xl p-6">
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-mono text-xs text-muted-foreground">{hostOf(t.url)}</p>
                  <span className="rounded-full border border-border/70 bg-surface-2 px-2.5 py-0.5 font-mono text-[11px] text-info-verified">
                    {evCount} {evCount === 1 ? "receipt" : "receipts"} · {t.verified_at}
                  </span>
                </div>
                <h2 className="font-heading text-2xl font-semibold text-foreground">
                  <Link href={`/tools/${t.slug}`} className="hover:text-primary">{t.name}</Link>
                </h2>
                <p className="text-sm leading-relaxed text-foreground/85">{summaryFor(t, "en")}</p>
              </div>
              <div className="flex flex-col gap-2 border-t border-border/50 pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <a href={siteOut.href} target="_blank" rel={siteOut.rel} className="btn-primary rounded-full px-4 py-2 text-sm">
                    Visit {t.name}
                    <ExternalLink className="size-3.5" aria-hidden />
                  </a>
                  {pricingOut ? (
                    <a href={pricingOut.href} target="_blank" rel={pricingOut.rel} className="btn-secondary rounded-full px-4 py-2 text-sm">
                      Pricing ↗
                    </a>
                  ) : null}
                  <Link href={`/tools/${t.slug}`} className="inline-flex min-h-9 items-center gap-1 px-2 text-sm font-medium text-primary underline-offset-4 hover:underline">
                    Full evidence profile
                    <ArrowRight className="size-3.5" aria-hidden />
                  </Link>
                </div>
                {siteOut.isAffiliate ? (
                  <p className="font-mono text-[11px] text-muted-foreground">
                    Partner link · Rankings &amp; evidence stay independent.
                    {siteOut.promoCode ? (
                      <>
                        {" "}· Partner code:{" "}
                        <code className="select-all font-semibold text-primary">{siteOut.promoCode}</code>
                      </>
                    ) : null}
                  </p>
                ) : null}
              </div>
            </div>
          );
        })}
      </section>

      <section aria-labelledby="key-differences-title" className="rounded-2xl border border-primary/35 bg-surface-1 p-5 sm:p-6">
        <div className="flex items-center gap-2 text-primary">
          <Scale className="size-4" aria-hidden />
          <h2 id="key-differences-title" className="font-mono text-xs font-semibold uppercase tracking-[0.16em]">
            Key verified differences
          </h2>
        </div>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-foreground/90">
          {highlights.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <div className="panel overflow-x-auto rounded-2xl">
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
          <tfoot>
            <tr className="border-t border-border bg-surface-2/40">
              <th scope="row" className="p-3 font-mono text-[11px] font-normal uppercase text-muted-foreground">Try it</th>
              {[a, b].map((t) => {
                const out = outboundLink(t, "site", "compare_table");
                return (
                  <td key={t.slug} className="p-3">
                    <a href={out.href} target="_blank" rel={out.rel} className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground transition-transform hover:-translate-y-px">
                      Try {t.name}
                      <ExternalLink className="size-3" aria-hidden />
                    </a>
                  </td>
                );
              })}
            </tr>
          </tfoot>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">✓ = quoted on the vendor&apos;s official page (hover or long-press for the snippet). Edit ops, hosting and pricing model come from an official-page scan and are not yet checked field by field.</p>

      <nav aria-label="Related pages" className="flex flex-col gap-3">
        <h2 className="h2">Related pages</h2>
        <div className="flex flex-wrap gap-2">
          <Link href={`/tools/${a.slug}`} className="btn-secondary rounded-full text-sm">{a.name}</Link>
          <Link href={`/tools/${b.slug}`} className="btn-secondary rounded-full text-sm">{b.name}</Link>
          <Link href={`/alternatives/${a.slug}`} className="btn-secondary rounded-full text-sm">{a.name} alternatives</Link>
          <Link href={`/alternatives/${b.slug}`} className="btn-secondary rounded-full text-sm">{b.name} alternatives</Link>
        </div>
      </nav>

      <section className="panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 text-sm">
        <div className="max-w-xl space-y-1">
          <p className="font-heading text-base font-semibold text-foreground">
            Spot a new MCP server or updated pricing for {a.name} or {b.name}?
          </p>
          <p className="text-muted-foreground">
            Send the official documentation URL for free verification, or explore transparent homepage sponsorship slots for AI video vendors.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/submit" className="btn-secondary rounded-full px-4 py-2 text-sm">Submit a correction</Link>
          <Link href="/sponsor" className="btn-primary rounded-full px-4 py-2 text-sm">Sponsor FrameStack</Link>
        </div>
      </section>

      <Faq1 id="faq" title="FAQ" description="Answers repeat the comparison table on this page." items={faq} />
    </div>
  );
}
