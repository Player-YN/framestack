import Link from "next/link";
import { ArrowRight, CheckCircle2, ExternalLink, FileCheck2, GitCompareArrows, Scale } from "lucide-react";
import { AdSenseUnit } from "@/components/adsense-unit";
import { AttrBadge, fieldKind, NotVerified } from "@/components/attr-badge";
import { Faq1 } from "@/components/blocks/faq-1";
import { CompareCopyTable } from "@/components/compare-copy-table";
import { Crumbs } from "@/components/crumbs";
import { SponsorCard } from "@/components/sponsor-card";
import { localePrefix, localizePath } from "@/i18n/config";
import { formatTemplate, getDictionary, getLocalizedHub } from "@/i18n/get-dictionary";
import { isAffiliateTool, outboundLink } from "@/lib/affiliates";
import {
  cleanEvidenceSnippet,
  compareSlug,
  getHub,
  getTool,
  hasEvidence,
  hostOf,
  relatedComparePairs,
  score,
  summaryFor,
} from "@/lib/catalog";
import { fl, uiText, vl } from "@/lib/labels";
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
import type { Locale, Tool } from "@/lib/types";

function cell(tool: Tool, field: CompareAttributeField, locale: Locale) {
  const values = compareValueList(tool, field, hasEvidence);
  if (!values) return <NotVerified locale={locale} />;
  return (
    <div className="flex flex-wrap gap-1">
      {values.map((v) => (
        <AttrBadge key={v.value} value={v.value} locale={locale} kind={fieldKind[field] ?? "ops"} evidence={v.evidence} />
      ))}
    </div>
  );
}

function buildVerifiedHighlights(a: Tool, b: Tool, locale: Locale): string[] {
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
        ? `${a.name} documents an editing API; ${b.name} focuses on ${b.controlSurface.map((v) => vl(v, locale)).join(", ") || uiText("notVerified", locale)}.`
        : `${b.name} documents an editing API; ${a.name} focuses on ${a.controlSurface.map((v) => vl(v, locale)).join(", ") || uiText("notVerified", locale)}.`,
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
      `FrameStack records ${aCount} vendor-page evidence snippet${aCount === 1 ? "" : "s"} for ${a.name} and ${bCount} for ${b.name}.`,
    );
  }

  return notes;
}

const NLE_EXPORTS = new Set(["xml-premiere", "fcpxml", "edl", "xml", "premiere", "resolve", "fcp", "avid"]);

function buildChooseReasons(primary: Tool, other: Tool, locale: Locale): string[] {
  const reasons: string[] = [];

  if (primary.controlSurface.includes("mcp") && !other.controlSurface.includes("mcp")) {
    reasons.push("Native MCP server control for Claude Code, Cursor, or Codex.");
  }
  const primaryApi = primary.controlSurface.includes("api") || primary.controlSurface.includes("sdk");
  const otherApi = other.controlSurface.includes("api") || other.controlSurface.includes("sdk");
  if (primaryApi && !otherApi) {
    reasons.push("Programmatic API or SDK access inside backend pipelines.");
  }
  const primaryCli = primary.controlSurface.includes("cli") || primary.controlSurface.includes("skill");
  const otherCli = other.controlSurface.includes("cli") || other.controlSurface.includes("skill");
  if (primaryCli && !otherCli) {
    reasons.push("CLI commands or agent skills in local terminal workflows.");
  }

  const primaryNle = primary.exports.filter((e) => NLE_EXPORTS.has(e));
  const otherNle = new Set(other.exports.filter((e) => NLE_EXPORTS.has(e)));
  const uniqueNle = primaryNle.filter((e) => !otherNle.has(e));
  if (uniqueNle.length > 0 && (otherNle.size === 0 || primaryNle.length > otherNle.size)) {
    reasons.push(`Timeline handoff to desktop NLEs (${uniqueNle.slice(0, 3).map((e) => vl(e, locale)).join(", ")}).`);
  }

  if (primary.openSource && !other.openSource) {
    reasons.push(`Open-source codebase (${primary.license ?? "public repo"}) you can inspect or self-host.`);
  }
  if (primary.freeTier === true && other.freeTier !== true) {
    reasons.push("Vendor-confirmed free tier before committing budget.");
  }
  if (primary.autonomy && primary.autonomy !== other.autonomy) {
    reasons.push(
      `${vl(primary.autonomy, locale)} autonomy${other.autonomy ? ` vs ${vl(other.autonomy, locale)}` : ""}.`,
    );
  }
  if (score(primary) > score(other) && reasons.length < 4) {
    reasons.push(`Deeper public documentation coverage (${score(primary)} verified receipts vs ${score(other)}).`);
  }
  if (reasons.length < 2) {
    const exclusiveOps = primary.editOps.filter((op) => !other.editOps.includes(op));
    if (exclusiveOps.length > 0) {
      reasons.push(`${exclusiveOps.slice(0, 3).map((op) => vl(op, locale)).join(", ")}.`);
    }
  }
  if (reasons.length === 0) {
    const hub = getHub(primary.categories[0]);
    const hubTitle = hub ? getLocalizedHub(hub, locale).title : "AI video editing";
    reasons.push(hubTitle);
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

function formatEvidenceKey(key: string, locale: Locale): string {
  const [field, value] = key.split(":");
  const fieldLabel = fl(field, locale);
  return value ? `${fieldLabel} · ${vl(value, locale)}` : fieldLabel;
}

function extractVerifiedQuotes(tool: Tool, locale: Locale, limit = 5): Array<{ key: string; label: string; quote: string }> {
  const quotes: Array<{ key: string; label: string; quote: string }> = [];
  for (const [key, raw] of Object.entries(tool.evidence ?? {})) {
    const cleaned = cleanEvidenceSnippet(raw);
    if (!cleaned) continue;
    quotes.push({ key, label: formatEvidenceKey(key, locale), quote: cleaned });
    if (quotes.length >= limit) break;
  }
  return quotes;
}

function buildMarkdownTable(a: Tool, b: Tool, pair: string, prefix: string): string {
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
    `Source: [FrameStack Verified Comparison](https://framestack.tools${prefix}/compare/${pair})`,
  ];
  return lines.join("\n");
}

export function CompareDetailView({
  a,
  b,
  pair,
  locale,
}: {
  a: Tool;
  b: Tool;
  pair: string;
  locale: Locale;
}) {
  const dict = getDictionary(locale);
  const p = localePrefix(locale);
  const homePath = localizePath("/", locale);
  const faq = comparePageFaq(a, b, hasEvidence);
  const highlights = buildVerifiedHighlights(a, b, locale);
  const chooseA = buildChooseReasons(a, b, locale);
  const chooseB = buildChooseReasons(b, a, locale);
  const diffs = (["controlSurface", "exports", "editOps"] as const).map((field) => ({
    field,
    label: fl(field, locale),
    ...diffCapability(a, b, field),
  }));
  const quotesA = extractVerifiedQuotes(a, locale, 5);
  const quotesB = extractVerifiedQuotes(b, locale, 5);
  const markdownTable = buildMarkdownTable(a, b, pair, p);
  const relatedComparisons = relatedComparePairs(a, b, 8);
  const sharedHubSlug = a.categories.find((c) => b.categories.includes(c)) ?? a.categories[0] ?? b.categories[0];
  const compareSponsor = activeAlternativesSponsor(sharedHubSlug, [a.slug, b.slug]) ?? null;

  return (
    <div className="mx-auto flex max-w-content flex-col gap-8 px-4 py-8">
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: dict.ui.directory, path: homePath },
            { name: dict.ui.compare, path: `${p}/compare` },
            { name: `${a.name} vs ${b.name}`, path: `${p}/compare/${pair}` },
          ]),
          faqSchema(faq),
        ]}
      />
      <Crumbs
        items={[
          { name: dict.ui.directory, href: homePath },
          { name: dict.ui.compare, href: `${p}/compare` },
          { name: `${a.name} vs ${b.name}` },
        ]}
      />
      <header className="flex max-w-3xl flex-col gap-3">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-primary">{dict.compare.eyebrow}</p>
        <h1 className="h1">{a.name} vs {b.name}</h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          {formatTemplate(dict.compare.detailDesc, { a: a.name, b: b.name })}
        </p>
      </header>

      <section aria-label={`${a.name} vs ${b.name}`} className="grid gap-4 md:grid-cols-2">
        {[a, b].map((t) => {
          const evCount = Object.keys(t.evidence ?? {}).length;
          const siteOut = outboundLink(t, isAffiliateTool(t.slug) && t.pricingUrl ? "pricing" : "site", "compare_card");
          const pricingOut = t.pricingUrl ? outboundLink(t, "pricing", "compare_card") : null;
          return (
            <div key={t.slug} className="panel flex flex-col justify-between gap-4 rounded-2xl p-6">
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p dir="ltr" className="font-mono text-xs text-muted-foreground [unicode-bidi:isolate]">{hostOf(t.url)}</p>
                  <span className="rounded-full border border-border/70 bg-surface-2 px-2.5 py-0.5 font-mono text-[11px] text-info-verified">
                    {formatTemplate(dict.tool.receiptsCount, { count: evCount })} · {t.verified_at}
                  </span>
                </div>
                <h2 className="font-heading text-2xl font-semibold text-foreground">
                  <Link href={`${p}/tools/${t.slug}`} className="hover:text-primary">{t.name}</Link>
                </h2>
                <p className="text-sm leading-relaxed text-foreground/85">{summaryFor(t, locale)}</p>
              </div>
              <div className="flex flex-col gap-2 border-t border-border/50 pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <a href={siteOut.href} target="_blank" rel={siteOut.rel} className="btn-primary rounded-full px-4 py-2 text-sm">
                    {formatTemplate(dict.compare.visitTool, { name: t.name })}
                    <ExternalLink className="size-3.5" aria-hidden />
                  </a>
                  {pricingOut ? (
                    <a href={pricingOut.href} target="_blank" rel={pricingOut.rel} className="btn-secondary rounded-full px-4 py-2 text-sm">
                      {dict.compare.pricingLink} ↗
                    </a>
                  ) : null}
                  <Link href={`${p}/tools/${t.slug}`} className="inline-flex min-h-9 items-center gap-1 px-2 text-sm font-medium text-primary underline-offset-4 hover:underline">
                    {dict.compare.fullProfile}
                    <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden />
                  </Link>
                </div>
                {siteOut.isAffiliate ? (
                  <p className="font-mono text-[11px] text-muted-foreground">
                    {dict.tool.affiliateNote}
                    {siteOut.promoCode ? (
                      <>
                        {" "}·{" "}
                        <code dir="ltr" className="select-all font-semibold text-primary [unicode-bidi:isolate]">{siteOut.promoCode}</code>
                      </>
                    ) : null}
                  </p>
                ) : null}
              </div>
            </div>
          );
        })}
      </section>

      <SponsorCard
        variant="banner"
        sponsor={compareSponsor}
        locale={locale}
        slotLabel={`compare:${sharedHubSlug ?? "global"}`}
        houseCta={{
          badge: dict.hub.sponsorBadge,
          priceTag: "$89 / 30d",
          title: `${a.name} vs ${b.name} — ${dict.compare.sponsorCta}`,
          body: dict.hub.sponsorBody,
          ctaLabel: dict.hub.sponsorCta,
          href: `${p}/sponsor#category-sponsor`,
        }}
      />

      <section aria-labelledby="verdict-cards-title" className="flex flex-col gap-3">
        <h2 id="verdict-cards-title" className="h2">{dict.compare.quickDecision}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {[
            { tool: a, reasons: chooseA },
            { tool: b, reasons: chooseB },
          ].map(({ tool, reasons }) => (
            <div key={tool.slug} className="panel flex flex-col gap-3 rounded-2xl p-5 sm:p-6">
              <h3 className="font-heading text-lg font-semibold text-foreground">
                <Link href={`${p}/tools/${tool.slug}`} className="text-primary hover:underline">
                  {formatTemplate(dict.compare.chooseIf, { name: tool.name })}
                </Link>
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
            {dict.compare.keyDifferences}
          </h2>
        </div>
        <ul className="mt-3 list-disc space-y-1.5 ps-5 text-sm leading-relaxed text-foreground/90">
          {highlights.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="comparison-table-title" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="comparison-table-title" className="h2">{dict.compare.sideBySide}</h2>
          <CompareCopyTable markdown={markdownTable} aName={a.name} bName={b.name} />
        </div>
        <div className="panel overflow-x-auto rounded-2xl">
          <table className="w-full min-w-[640px] text-start text-sm">
            <thead className="bg-card">
              <tr>
                <th className="p-3 text-start" />
                {[a, b].map((t) => (
                  <th key={t.slug} className="p-3 text-start font-heading text-base">
                    <Link href={`${p}/tools/${t.slug}`} className="hover:text-primary">{t.name}</Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {compareAttributeFields.map((f) => (
                <tr key={f} className="border-t border-border align-top">
                  <th scope="row" className="w-40 p-3 text-start font-mono text-[11px] font-normal uppercase text-muted-foreground">{fl(f, locale)}</th>
                  <td className="p-3">{cell(a, f, locale)}</td>
                  <td className="p-3">{cell(b, f, locale)}</td>
                </tr>
              ))}
              <tr className="border-t border-border">
                <th scope="row" className="p-3 text-start font-mono text-[11px] font-normal uppercase text-muted-foreground">{fl("freeTier", locale)}</th>
                {[a, b].map((t) => (
                  <td key={t.slug} className="p-3 font-mono text-xs">
                    {t.freeTier === true ? `✓ ${uiText("yes", locale)}` : <NotVerified locale={locale} />}
                  </td>
                ))}
              </tr>
              <tr className="border-t border-border">
                <th scope="row" className="p-3 text-start font-mono text-[11px] font-normal uppercase text-muted-foreground">{fl("openSource", locale)}</th>
                {[a, b].map((t) => (
                  <td key={t.slug} className="p-3 font-mono text-xs">
                    {t.openSource ? t.license ?? uiText("yes", locale) : dict.tool.openSourceNo}
                  </td>
                ))}
              </tr>
            </tbody>
            <tfoot>
              <tr className="border-t border-border bg-surface-2/40">
                <th scope="row" className="p-3 text-start font-mono text-[11px] font-normal uppercase text-muted-foreground">{dict.compare.linksCol}</th>
                {[a, b].map((t) => {
                  const out = outboundLink(t, isAffiliateTool(t.slug) && t.pricingUrl ? "pricing" : "site", "compare_table");
                  return (
                    <td key={t.slug} className="p-3">
                      <a href={out.href} target="_blank" rel={out.rel} className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground transition-transform hover:-translate-y-px">
                        {formatTemplate(dict.compare.tryTool, { name: t.name })}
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
      <p className="text-xs text-muted-foreground">{dict.hub.comparisonTableDesc}</p>

      <section aria-labelledby="capability-diff-title" className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <GitCompareArrows className="size-4 text-primary" aria-hidden />
          <h2 id="capability-diff-title" className="h2">{dict.compare.sharedVsExclusive}</h2>
        </div>
        <div className="grid gap-4">
          {diffs.map((d) => (
            <div key={d.field} className="panel grid gap-4 rounded-2xl p-5 md:grid-cols-3">
              <div className="flex flex-col gap-2">
                <p className="font-mono text-[11px] uppercase tracking-wider text-primary">
                  {formatTemplate(dict.compare.onlyTool, { name: a.name })} · {d.label}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {d.onlyA.length ? (
                    d.onlyA.map((v) => (
                      <span key={v} className="rounded-full border border-primary/35 bg-primary/10 px-2.5 py-0.5 font-mono text-xs text-foreground">
                        {vl(v, locale)}
                      </span>
                    ))
                  ) : (
                    <span className="font-mono text-xs text-muted-foreground">{dict.compare.none}</span>
                  )}
                </div>
              </div>
              <div className="flex flex-col gap-2 md:border-x md:border-border/50 md:px-4">
                <p className="font-mono text-[11px] uppercase tracking-wider text-info-verified">
                  {dict.compare.sharedByBoth} · {d.label}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {d.shared.length ? (
                    d.shared.map((v) => (
                      <span key={v} className="rounded-full border border-info-verified/35 bg-info-verified/10 px-2.5 py-0.5 font-mono text-xs text-foreground">
                        {vl(v, locale)}
                      </span>
                    ))
                  ) : (
                    <span className="font-mono text-xs text-muted-foreground">{dict.compare.noOverlap}</span>
                  )}
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <p className="font-mono text-[11px] uppercase tracking-wider text-primary">
                  {formatTemplate(dict.compare.onlyTool, { name: b.name })} · {d.label}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {d.onlyB.length ? (
                    d.onlyB.map((v) => (
                      <span key={v} className="rounded-full border border-primary/35 bg-primary/10 px-2.5 py-0.5 font-mono text-xs text-foreground">
                        {vl(v, locale)}
                      </span>
                    ))
                  ) : (
                    <span className="font-mono text-xs text-muted-foreground">{dict.compare.none}</span>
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
          <h2 id="vendor-evidence-title" className="h2">{dict.compare.verbatimQuotes}</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {[
            { tool: a, quotes: quotesA },
            { tool: b, quotes: quotesB },
          ].map(({ tool, quotes }) => (
            <div key={tool.slug} className="panel flex flex-col gap-3 rounded-2xl p-5">
              <div className="flex items-center justify-between gap-2 border-b border-border/50 pb-3">
                <h3 className="font-heading text-lg font-semibold text-foreground">{tool.name}</h3>
                <span dir="ltr" className="font-mono text-[11px] text-muted-foreground [unicode-bidi:isolate]">
                  {hostOf(tool.url)} · {tool.verified_at}
                </span>
              </div>
              {quotes.length ? (
                <ul className="space-y-3">
                  {quotes.map((q) => (
                    <li key={q.key} className="rounded-xl border border-border/60 bg-surface-2/60 p-3">
                      <p className="mb-1 font-mono text-[11px] uppercase tracking-wider text-info-verified">{q.label}</p>
                      <blockquote dir="ltr" lang="en" className="text-xs leading-relaxed text-foreground/90 [unicode-bidi:isolate]">
                        &ldquo;{q.quote}&rdquo;
                      </blockquote>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-muted-foreground">
                  {dict.compare.noQuotes}{" "}
                  <Link href={`${p}/tools/${tool.slug}`} className="text-primary underline">{dict.compare.fullProfile}</Link>.
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {relatedComparisons.length ? (
        <section aria-labelledby="related-comparisons-title" className="flex flex-col gap-3">
          <h2 id="related-comparisons-title" className="h2">{dict.compare.relatedComparisons}</h2>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {relatedComparisons.map((pairItem) => {
              const ta = getTool(pairItem.a);
              const tb = getTool(pairItem.b);
              if (!ta || !tb) return null;
              const slug = compareSlug(pairItem.a, pairItem.b);
              const hub = getHub(ta.categories[0]);
              const hubTitle = hub ? getLocalizedHub(hub, locale).title : dict.ui.compare;
              return (
                <Link
                  key={slug}
                  href={`${p}/compare/${slug}`}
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

      <nav aria-label={dict.compare.relatedPages} className="flex flex-col gap-3">
        <h2 className="h2">{dict.compare.relatedPages}</h2>
        <div className="flex flex-wrap gap-2">
          <Link href={`${p}/tools/${a.slug}`} className="btn-secondary rounded-full text-sm">{a.name}</Link>
          <Link href={`${p}/tools/${b.slug}`} className="btn-secondary rounded-full text-sm">{b.name}</Link>
          <Link href={`${p}/alternatives/${a.slug}`} className="btn-secondary rounded-full text-sm">
            {formatTemplate(dict.compare.alternativesLink, { name: a.name })}
          </Link>
          <Link href={`${p}/alternatives/${b.slug}`} className="btn-secondary rounded-full text-sm">
            {formatTemplate(dict.compare.alternativesLink, { name: b.name })}
          </Link>
        </div>
      </nav>

      <section className="panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 text-sm">
        <div className="max-w-xl space-y-1">
          <p className="font-heading text-base font-semibold text-foreground">
            {formatTemplate(dict.compare.spotUpdate, { a: a.name, b: b.name })}
          </p>
          <p className="text-muted-foreground">{dict.compare.spotUpdateDesc}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`${p}/submit`} className="btn-secondary rounded-full px-4 py-2 text-sm">{dict.compare.submitCorrection}</Link>
          <Link href={`${p}/sponsor`} className="btn-primary rounded-full px-4 py-2 text-sm">{dict.compare.sponsorCta}</Link>
        </div>
      </section>

      <AdSenseUnit slotKey="compare" suppressed={Boolean(compareSponsor)} locale={locale} />

      <Faq1 id="faq" title={dict.home.faqTitle} description={dict.tool.faqDesc} items={faq} />
    </div>
  );
}
