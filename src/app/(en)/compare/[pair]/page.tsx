import Link from "next/link";
import { ArrowRight, CheckCircle2, ExternalLink, FileCheck2, GitCompareArrows, Scale } from "lucide-react";
import { notFound } from "next/navigation";
import { AdSenseUnit } from "@/components/adsense-unit";
import { AttrBadge, fieldKind, NotVerified } from "@/components/attr-badge";
import { Faq1 } from "@/components/blocks/faq-1";
import { CompareCopyTable } from "@/components/compare-copy-table";
import { Crumbs } from "@/components/crumbs";
import { SponsorCard } from "@/components/sponsor-card";
import { isAffiliateTool, outboundLink } from "@/lib/affiliates";
import {
  cleanEvidenceSnippet,
  comparePairs,
  compareSlug,
  getHub,
  getPair,
  getTool,
  hasEvidence,
  hostOf,
  isIndexedPair,
  relatedComparePairs,
  score,
  summaryFor,
} from "@/lib/catalog";
import { fl, vl } from "@/lib/labels";
import { pageMetadata } from "@/lib/metadata";
import {
  compareAttributeFields,
  comparePageFaq,
  compareValueList,
  formatCompareList,
  freeTierCellText,
  openSourceCellText,
  type CompareAttributeField,
} from "@/lib/page-faq";
import { activeAlternativesSponsor } from "@/lib/sponsors";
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
    noIndex: !isIndexedPair(pair),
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

const NLE_EXPORTS = new Set(["xml-premiere", "fcpxml", "edl", "xml", "premiere", "resolve", "fcp", "avid"]);

function buildChooseReasons(primary: Tool, other: Tool): string[] {
  const reasons: string[] = [];

  if (primary.controlSurface.includes("mcp") && !other.controlSurface.includes("mcp")) {
    reasons.push("You want native MCP server control for Claude Code, Cursor, or Codex.");
  }
  const primaryApi = primary.controlSurface.includes("api") || primary.controlSurface.includes("sdk");
  const otherApi = other.controlSurface.includes("api") || other.controlSurface.includes("sdk");
  if (primaryApi && !otherApi) {
    reasons.push("You need programmatic API or SDK access inside backend pipelines.");
  }
  const primaryCli = primary.controlSurface.includes("cli") || primary.controlSurface.includes("skill");
  const otherCli = other.controlSurface.includes("cli") || other.controlSurface.includes("skill");
  if (primaryCli && !otherCli) {
    reasons.push("You prefer CLI commands or agent skills in local terminal workflows.");
  }

  const primaryNle = primary.exports.filter((e) => NLE_EXPORTS.has(e));
  const otherNle = new Set(other.exports.filter((e) => NLE_EXPORTS.has(e)));
  const uniqueNle = primaryNle.filter((e) => !otherNle.has(e));
  if (uniqueNle.length > 0 && (otherNle.size === 0 || primaryNle.length > otherNle.size)) {
    reasons.push(`You hand off timelines to desktop NLEs (${uniqueNle.slice(0, 3).map((e) => vl(e, "en")).join(", ")}).`);
  }

  if (primary.openSource && !other.openSource) {
    reasons.push(`You require open-source code (${primary.license ?? "public repo"}) you can inspect or self-host.`);
  }
  if (primary.freeTier === true && other.freeTier !== true) {
    reasons.push("You want a vendor-confirmed free tier before committing budget.");
  }
  if (primary.autonomy && primary.autonomy !== other.autonomy) {
    reasons.push(
      `You want a ${vl(primary.autonomy, "en").toLowerCase()} model${other.autonomy ? ` rather than ${vl(other.autonomy, "en").toLowerCase()}` : ""}.`,
    );
  }
  if (score(primary) > score(other) && reasons.length < 4) {
    reasons.push(`You want deeper public documentation coverage (${score(primary)} verified vendor receipts vs ${score(other)}).`);
  }
  if (reasons.length < 2) {
    const exclusiveOps = primary.editOps.filter((op) => !other.editOps.includes(op));
    if (exclusiveOps.length > 0) {
      reasons.push(`You specifically need ${exclusiveOps.slice(0, 3).map((op) => vl(op, "en").toLowerCase()).join(", ")}.`);
    }
  }
  if (reasons.length === 0) {
    const hubTitle = getHub(primary.categories[0])?.title ?? "agent video editing";
    reasons.push(`You are building inside ${hubTitle.toLowerCase()} workflows.`);
  }
  return reasons.slice(0, 4);
}

function diffCapability(a: Tool, b: Tool, field: "controlSurface" | "editOps" | "exports") {
  const aList = a[field];
  const bList = b[field];
  const aSet = new Set(aList);
  const bSet = new Set(bList);
  return {
    onlyA: aList.filter((v) => !bSet.has(v)),
    shared: aList.filter((v) => bSet.has(v)),
    onlyB: bList.filter((v) => !aSet.has(v)),
  };
}

function formatEvidenceKey(key: string): string {
  const [field, value] = key.split(":");
  const fieldLabel = fl(field, "en");
  return value ? `${fieldLabel} · ${vl(value, "en")}` : fieldLabel;
}

function extractVerifiedQuotes(tool: Tool, limit = 5): Array<{ key: string; label: string; quote: string }> {
  const quotes: Array<{ key: string; label: string; quote: string }> = [];
  for (const [key, raw] of Object.entries(tool.evidence ?? {})) {
    const cleaned = cleanEvidenceSnippet(raw);
    if (!cleaned) continue;
    quotes.push({ key, label: formatEvidenceKey(key), quote: cleaned });
    if (quotes.length >= limit) break;
  }
  return quotes;
}

function buildMarkdownTable(a: Tool, b: Tool, pair: string): string {
  const row = (label: string, valA: string, valB: string) =>
    `| ${label} | ${valA.replace(/\|/g, "\\|")} | ${valB.replace(/\|/g, "\\|")} |`;
  const lines = [
    `| Attribute | ${a.name} | ${b.name} |`,
    "| --- | --- | --- |",
    ...compareAttributeFields.map((field) =>
      row(
        fl(field, "en"),
        formatCompareList(compareValueList(a, field, hasEvidence)),
        formatCompareList(compareValueList(b, field, hasEvidence)),
      ),
    ),
    row("Free tier", freeTierCellText(a.freeTier), freeTierCellText(b.freeTier)),
    row("Open source", openSourceCellText(a), openSourceCellText(b)),
    row("Vendor receipts", `${score(a)}`, `${score(b)}`),
    "",
    `Source: [FrameStack Verified Comparison](https://framestack.tools/compare/${pair})`,
  ];
  return lines.join("\n");
}

export default async function ComparePage({ params }: { params: Promise<{ pair: string }> }) {
  const { pair } = await params;
  const found = getPair(pair);
  if (!found) notFound();
  const { a, b } = found;
  const faq = comparePageFaq(a, b, hasEvidence);
  const highlights = buildVerifiedHighlights(a, b);
  const chooseA = buildChooseReasons(a, b);
  const chooseB = buildChooseReasons(b, a);
  const diffs = (["controlSurface", "exports", "editOps"] as const).map((field) => ({
    field,
    label: fl(field, "en"),
    ...diffCapability(a, b, field),
  }));
  const quotesA = extractVerifiedQuotes(a, 5);
  const quotesB = extractVerifiedQuotes(b, 5);
  const markdownTable = buildMarkdownTable(a, b, pair);
  const relatedComparisons = relatedComparePairs(a, b, 8);
  const sharedHubSlug = a.categories.find((c) => b.categories.includes(c)) ?? a.categories[0] ?? b.categories[0];
  const compareSponsor = activeAlternativesSponsor(sharedHubSlug, [a.slug, b.slug]) ?? null;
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
          const siteOut = outboundLink(t, isAffiliateTool(t.slug) && t.pricingUrl ? "pricing" : "site", "compare_card");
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

      {/* P1: Hub-matched Sponsored 3rd option */}
      <SponsorCard
        variant="banner"
        sponsor={compareSponsor}
        locale="en"
        slotLabel={`compare:${sharedHubSlug ?? "global"}`}
        houseCta={{
          badge: "Sponsored 3rd Option · Open",
          priceTag: "$89 / 30d",
          title: `Comparing ${a.name} and ${b.name}? Feature your alternative right here`,
          body: "Category Sponsors appear across every matching comparison and alternatives page for 30 days (one-time pass, zero auto-renew).",
          ctaLabel: "Sponsor this category ($89)",
          href: "/sponsor#category-sponsor",
        }}
      />

      <section aria-labelledby="verdict-cards-title" className="flex flex-col gap-3">
        <h2 id="verdict-cards-title" className="h2">Quick decision guide</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {[
            { tool: a, reasons: chooseA },
            { tool: b, reasons: chooseB },
          ].map(({ tool, reasons }) => (
            <div key={tool.slug} className="panel flex flex-col gap-3 rounded-2xl p-5 sm:p-6">
              <h3 className="font-heading text-lg font-semibold text-foreground">
                Choose <Link href={`/tools/${tool.slug}`} className="text-primary hover:underline">{tool.name}</Link> if…
              </h3>
              <ul className="space-y-2 text-sm leading-relaxed text-foreground/90">
                {reasons.map((reason) => (
                  <li key={reason} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-info-verified" aria-hidden />
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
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

      <section aria-labelledby="comparison-table-title" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="comparison-table-title" className="h2">Side-by-side matrix</h2>
          <CompareCopyTable markdown={markdownTable} aName={a.name} bName={b.name} />
        </div>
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
                const out = outboundLink(t, isAffiliateTool(t.slug) && t.pricingUrl ? "pricing" : "site", "compare_table");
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
      </section>
      <p className="text-xs text-muted-foreground">✓ = quoted on the vendor&apos;s official page (hover or long-press for the snippet). Edit ops, hosting and pricing model come from an official-page scan and are not yet checked field by field.</p>

      <section aria-labelledby="capability-diff-title" className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <GitCompareArrows className="size-4 text-primary" aria-hidden />
          <h2 id="capability-diff-title" className="h2">Shared vs exclusive capabilities</h2>
        </div>
        <div className="grid gap-4">
          {diffs.map((d) => (
            <div key={d.field} className="panel grid gap-4 rounded-2xl p-5 md:grid-cols-3">
              <div className="flex flex-col gap-2">
                <p className="font-mono text-[11px] uppercase tracking-wider text-primary">
                  Only {a.name} · {d.label}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {d.onlyA.length ? (
                    d.onlyA.map((v) => (
                      <span key={v} className="rounded-full border border-primary/35 bg-primary/10 px-2.5 py-0.5 font-mono text-xs text-foreground">
                        {vl(v, "en")}
                      </span>
                    ))
                  ) : (
                    <span className="font-mono text-xs text-muted-foreground">None</span>
                  )}
                </div>
              </div>
              <div className="flex flex-col gap-2 md:border-x md:border-border/50 md:px-4">
                <p className="font-mono text-[11px] uppercase tracking-wider text-info-verified">
                  Shared by both · {d.label}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {d.shared.length ? (
                    d.shared.map((v) => (
                      <span key={v} className="rounded-full border border-info-verified/35 bg-info-verified/10 px-2.5 py-0.5 font-mono text-xs text-foreground">
                        {vl(v, "en")}
                      </span>
                    ))
                  ) : (
                    <span className="font-mono text-xs text-muted-foreground">No overlap</span>
                  )}
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <p className="font-mono text-[11px] uppercase tracking-wider text-primary">
                  Only {b.name} · {d.label}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {d.onlyB.length ? (
                    d.onlyB.map((v) => (
                      <span key={v} className="rounded-full border border-primary/35 bg-primary/10 px-2.5 py-0.5 font-mono text-xs text-foreground">
                        {vl(v, "en")}
                      </span>
                    ))
                  ) : (
                    <span className="font-mono text-xs text-muted-foreground">None</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="vendor-evidence-title" className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <FileCheck2 className="size-4 text-info-verified" aria-hidden />
          <h2 id="vendor-evidence-title" className="h2">Verbatim vendor evidence quotes</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {[
            { tool: a, quotes: quotesA },
            { tool: b, quotes: quotesB },
          ].map(({ tool, quotes }) => (
            <div key={tool.slug} className="panel flex flex-col gap-3 rounded-2xl p-5">
              <div className="flex items-center justify-between gap-2 border-b border-border/50 pb-3">
                <h3 className="font-heading text-lg font-semibold text-foreground">{tool.name}</h3>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {hostOf(tool.url)} · {tool.verified_at}
                </span>
              </div>
              {quotes.length ? (
                <ul className="space-y-3">
                  {quotes.map((q) => (
                    <li key={q.key} className="rounded-xl border border-border/60 bg-surface-2/60 p-3">
                      <p className="mb-1 font-mono text-[11px] uppercase tracking-wider text-info-verified">{q.label}</p>
                      <blockquote className="text-xs leading-relaxed text-foreground/90">
                        &ldquo;{q.quote}&rdquo;
                      </blockquote>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-muted-foreground">
                  No verbatim quotes captured yet — see the{" "}
                  <Link href={`/tools/${tool.slug}`} className="text-primary underline">full tool profile</Link>.
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {relatedComparisons.length ? (
        <section aria-labelledby="related-comparisons-title" className="flex flex-col gap-3">
          <h2 id="related-comparisons-title" className="h2">Related comparisons</h2>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {relatedComparisons.map((p) => {
              const ta = getTool(p.a);
              const tb = getTool(p.b);
              if (!ta || !tb) return null;
              const slug = compareSlug(p.a, p.b);
              const hubTitle = getHub(ta.categories[0])?.title ?? "Comparison";
              return (
                <Link
                  key={slug}
                  href={`/compare/${slug}`}
                  className="panel flex flex-col justify-between gap-1.5 rounded-xl p-3.5 transition-colors hover:border-primary/70"
                >
                  <span className="font-heading text-sm font-semibold text-foreground">
                    {ta.name} vs {tb.name}
                  </span>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {hubTitle}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}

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

      {/* P3: Conditional lower-fold AdSense unit (suppressed when sponsored) */}
      <AdSenseUnit slotKey="compare" suppressed={Boolean(compareSponsor)} locale="en" />

      <Faq1 id="faq" title="FAQ" description="Answers repeat the comparison table on this page." items={faq} />
    </div>
  );
}
