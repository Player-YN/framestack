import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  GitCompareArrows,
  Scale,
} from "lucide-react";
import { AttrBadge, fieldKind, NotVerified } from "@/components/attr-badge";
import { Faq1 } from "@/components/blocks/faq-1";
import { CompareCopyTable } from "@/components/compare-copy-table";
import { Crumbs } from "@/components/crumbs";
import { HotlinkImage, ToolLogoPad } from "@/components/hotlink-image";
import { ComparePostVerdictSponsor } from "@/components/monetization/sponsor-slots";
import { StudioPoster } from "@/components/studio-poster";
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
  thumbUrl,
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

function cleanUrl(raw?: string | null): string | null {
  return raw ? raw.replaceAll("&amp;", "&") : null;
}

function cell(tool: Tool, field: CompareAttributeField, locale: Locale) {
  const values = compareValueList(tool, field, hasEvidence);
  if (!values) return <NotVerified locale={locale} />;
  return (
    <div className="flex flex-wrap gap-1">
      {values.map((v) => (
        <AttrBadge
          key={v.value}
          value={v.value}
          locale={locale}
          kind={fieldKind[field] ?? "ops"}
          evidence={v.evidence}
        />
      ))}
    </div>
  );
}

/** Delta-only highlights: suppresses trivial tautologies where both tools are identical. */
function buildDeltaHighlights(a: Tool, b: Tool, locale: Locale): string[] {
  const notes: string[] = [];
  const aMcp = a.controlSurface.includes("mcp");
  const bMcp = b.controlSurface.includes("mcp");
  if (aMcp !== bMcp) {
    notes.push(
      aMcp
        ? `${a.name} lists MCP support on its official pages; ${b.name} does not list a verified MCP control surface.`
        : `${b.name} lists MCP support on its official pages; ${a.name} does not list a verified MCP control surface.`,
    );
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

  if (a.autonomy !== b.autonomy && (a.autonomy || b.autonomy)) {
    notes.push(
      `Autonomy differs: ${a.name} is ${a.autonomy ? vl(a.autonomy, locale) : uiText("notVerified", locale)} vs ${b.name} (${b.autonomy ? vl(b.autonomy, locale) : uiText("notVerified", locale)}).`,
    );
  }

  const aCount = score(a);
  const bCount = score(b);
  if (aCount !== bCount) {
    notes.push(
      `Evidence coverage: ${a.name} records ${aCount} verified vendor-page receipt${aCount === 1 ? "" : "s"} vs ${bCount} for ${b.name}.`,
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
    reasons.push(
      `Timeline handoff to desktop NLEs (${uniqueNle.slice(0, 3).map((e) => vl(e, locale)).join(", ")}).`,
    );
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

function extractVerifiedQuotes(
  tool: Tool,
  locale: Locale,
  limit = 5,
): Array<{ key: string; label: string; quote: string }> {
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

function WinnerDot() {
  return (
    <span
      title="Verified advantage"
      aria-label="Verified advantage"
      className="ms-1.5 inline-block size-2 shrink-0 rounded-full bg-[#0F8B5F]"
    />
  );
}

function rowWinner(a: Tool, b: Tool, field: CompareAttributeField): "a" | "b" | null {
  const listA = compareValueList(a, field, hasEvidence) ?? [];
  const listB = compareValueList(b, field, hasEvidence) ?? [];
  const verA = listA.filter((v) => v.evidence).length;
  const verB = listB.filter((v) => v.evidence).length;
  if (verA !== verB) return verA > verB ? "a" : "b";
  if (listA.length !== listB.length) return listA.length > listB.length ? "a" : "b";
  return null;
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
  const zh = locale === "zh" || locale === "zh-Hant";
  const p = localePrefix(locale);
  const homePath = localizePath("/", locale);
  const faq = comparePageFaq(a, b, hasEvidence);
  const highlights = buildDeltaHighlights(a, b, locale);
  const chooseA = buildChooseReasons(a, b, locale);
  const chooseB = buildChooseReasons(b, a, locale);
  const diffs = (["controlSurface", "exports", "editOps"] as const)
    .map((field) => ({
      field,
      label: fl(field, locale),
      ...diffCapability(a, b, field),
    }))
    // Suppress trivial rows with zero difference when other rows carry deltas
    .filter((d) => d.onlyA.length > 0 || d.onlyB.length > 0);
  const quotesA = extractVerifiedQuotes(a, locale, 5);
  const quotesB = extractVerifiedQuotes(b, locale, 5);
  const markdownTable = buildMarkdownTable(a, b, pair, p);
  const relatedComparisons = relatedComparePairs(a, b, 8);
  const sharedHubSlug = a.categories.find((c) => b.categories.includes(c)) ?? a.categories[0] ?? b.categories[0];
  const compareSponsor = activeAlternativesSponsor(sharedHubSlug, [a.slug, b.slug]) ?? null;

  const jumpLinks = [
    { href: "#verdict", label: zh ? "结论" : "Verdict" },
    { href: "#diffs", label: zh ? "差异" : "Diffs" },
    { href: "#matrix", label: zh ? "矩阵" : "Matrix" },
    { href: "#receipts", label: zh ? "证据" : "Receipts" },
    { href: "#faq", label: "FAQ" },
  ];

  return (
    <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-3.5 py-7 sm:px-6 lg:px-8">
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

      <header className="flex max-w-3xl flex-col gap-2.5">
        <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#FF3D1F]">
          {dict.compare.eyebrow}
        </p>
        <h1 className="font-display text-[clamp(2rem,3.4vw,3rem)] font-extrabold leading-[1.05] tracking-[-0.035em] text-[#0F1115]">
          {a.name} vs {b.name}
        </h1>
        <p className="text-[15.5px] leading-relaxed text-[#4A4F5A]">
          {formatTemplate(dict.compare.detailDesc, { a: a.name, b: b.name })}
        </p>
      </header>

      {/* Sticky Quick-Jump Bar */}
      <nav
        aria-label={zh ? "页面快速跳转" : "Quick jump"}
        className="fs-no-scrollbar sticky top-[58px] z-20 flex w-fit max-w-full items-center gap-1.5 overflow-x-auto rounded-full border border-[rgba(15,17,21,0.08)] bg-[#F5F3EE]/94 px-2 py-1.5 backdrop-blur-xl"
      >
        {jumpLinks.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="inline-flex h-8 shrink-0 items-center rounded-full px-3.5 font-mono text-[12px] font-semibold text-[#31343D] transition-colors hover:bg-white hover:text-[#0F1115]"
          >
            {item.label}
          </a>
        ))}
      </nav>

      {/* Top Verdict Hero Cards with real ToolLogoPad + 16:9 HotlinkImage mini-covers */}
      <section id="verdict" aria-label={`${a.name} vs ${b.name}`} className="grid scroll-mt-32 gap-4 md:grid-cols-2">
        {[
          { tool: a, reasons: chooseA },
          { tool: b, reasons: chooseB },
        ].map(({ tool: t, reasons }) => {
          const evCount = score(t);
          const host = hostOf(t.url);
          const cover = cleanUrl(thumbUrl(t));
          const siteOut = outboundLink(
            t,
            isAffiliateTool(t.slug) && t.pricingUrl ? "pricing" : "site",
            "compare_card",
          );
          const pricingOut = t.pricingUrl ? outboundLink(t, "pricing", "compare_card") : null;
          const poster = (
            <StudioPoster
              slug={t.slug}
              name={t.name}
              host={host}
              categories={t.categories}
              controlSurface={t.controlSurface}
              compact
            />
          );

          return (
            <div
              key={t.slug}
              className="flex flex-col justify-between gap-4 overflow-hidden rounded-3xl border border-[rgba(15,17,21,0.08)] bg-white shadow-[0_12px_32px_-18px_rgba(15,17,21,0.12)]"
            >
              {/* Crisp 16:9 mini-cover */}
              <div className="relative aspect-[16/9] max-h-[210px] w-full overflow-hidden border-b border-[rgba(15,17,21,0.06)] bg-[#ECE8DF]">
                {cover ? (
                  <HotlinkImage
                    src={cover}
                    alt={t.name}
                    width={640}
                    height={360}
                    eager
                    className="absolute inset-0 size-full object-cover"
                    fallback={poster}
                  />
                ) : (
                  poster
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between gap-4 px-5 pb-5 sm:px-6 sm:pb-6">
                <div className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <ToolLogoPad host={host} name={t.name} size={48} />
                      <div className="min-w-0">
                        <h2 className="font-display truncate text-2xl font-extrabold tracking-[-0.025em] text-[#0F1115]">
                          <Link href={`${p}/tools/${t.slug}`} className="hover:text-[#FF3D1F]">
                            {t.name}
                          </Link>
                        </h2>
                        <p
                          dir="ltr"
                          className="font-mono text-xs text-[#6B717E] [unicode-bidi:isolate]"
                        >
                          {host}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full border border-[#0F8B5F]/20 bg-[#E9F6F0] px-2.5 py-0.5 font-mono text-[11px] font-bold tabular-nums text-[#0F8B5F]">
                      {evCount} ✓
                    </span>
                  </div>

                  <p className="text-[14px] leading-relaxed text-[#4A4F5A]">{summaryFor(t, locale)}</p>

                  <div className="rounded-xl border border-[rgba(15,17,21,0.06)] bg-[#F8F6F1] p-3.5">
                    <p className="mb-2 font-mono text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#0F1115]">
                      {formatTemplate(dict.compare.chooseIf, { name: t.name })}
                    </p>
                    <ul className="space-y-1.5 text-[13px] leading-snug text-[#31343D]">
                      {reasons.map((reason) => (
                        <li key={reason} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-[#0F8B5F]" aria-hidden />
                          <span>{reason}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="flex flex-col gap-2 border-t border-[rgba(15,17,21,0.07)] pt-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={siteOut.href}
                      target="_blank"
                      rel={siteOut.rel}
                      className="btn-primary rounded-full px-4 py-2 text-sm"
                    >
                      {formatTemplate(dict.compare.visitTool, { name: t.name })}
                      <ExternalLink className="size-3.5" aria-hidden />
                    </a>
                    {pricingOut ? (
                      <a
                        href={pricingOut.href}
                        target="_blank"
                        rel={pricingOut.rel}
                        className="btn-secondary rounded-full px-4 py-2 text-sm"
                      >
                        {dict.compare.pricingLink}
                      </a>
                    ) : null}
                    <Link
                      href={`${p}/tools/${t.slug}`}
                      className="inline-flex min-h-9 items-center gap-1 px-2 text-sm font-semibold text-[#0F1115] underline-offset-4 hover:text-[#FF3D1F] hover:underline"
                    >
                      <span>{dict.compare.fullProfile}</span>
                      <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden />
                    </Link>
                  </div>
                  {siteOut.isAffiliate ? (
                    <p className="font-mono text-[11px] text-[#6B717E]">
                      {dict.tool.affiliateNote}
                      {siteOut.promoCode ? (
                        <>
                          {" "}·{" "}
                          <code
                            dir="ltr"
                            className="select-all font-bold text-[#845600] [unicode-bidi:isolate]"
                          >
                            {siteOut.promoCode}
                          </code>
                        </>
                      ) : null}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* High-intent Sponsor Slot placed cleanly BELOW the Verdict */}
      <ComparePostVerdictSponsor sponsor={compareSponsor} locale={locale} />

      {/* Delta-Only Key Differences */}
      {highlights.length > 0 ? (
        <section
          id="diffs"
          aria-labelledby="key-differences-title"
          className="scroll-mt-32 rounded-3xl border border-[#FF3D1F]/20 bg-white p-5 shadow-[0_10px_26px_-18px_rgba(15,17,21,0.1)] sm:p-6"
        >
          <div className="flex items-center gap-2 text-[#FF3D1F]">
            <Scale className="size-4" aria-hidden />
            <h2 id="key-differences-title" className="font-mono text-xs font-bold uppercase tracking-[0.14em]">
              {dict.compare.keyDifferences}
            </h2>
          </div>
          <ul className="mt-3 list-disc space-y-1.5 ps-5 text-[14.5px] leading-relaxed text-[#31343D]">
            {highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* Side-by-Side Comparison Matrix with Emerald Winner Dots */}
      <section id="matrix" aria-labelledby="comparison-table-title" className="flex scroll-mt-32 flex-col gap-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="comparison-table-title" className="font-display text-2xl font-bold tracking-[-0.025em] text-[#0F1115]">
            {dict.compare.sideBySide}
          </h2>
          <CompareCopyTable markdown={markdownTable} aName={a.name} bName={b.name} />
        </div>

        <div className="fs-scrollbar overflow-x-auto rounded-3xl border border-[rgba(15,17,21,0.08)] bg-white shadow-[0_12px_32px_-18px_rgba(15,17,21,0.12)]">
          <table className="w-full min-w-[640px] text-start text-sm">
            <thead className="border-b border-[rgba(15,17,21,0.08)] bg-[#F8F6F1]">
              <tr>
                <th className="p-4 text-start font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6B717E]">
                  {zh ? "对比维度" : "Attribute"}
                </th>
                {[a, b].map((t) => (
                  <th key={t.slug} className="p-4 text-start font-display text-base font-bold text-[#0F1115]">
                    <Link href={`${p}/tools/${t.slug}`} className="inline-flex items-center gap-2 hover:text-[#FF3D1F]">
                      <ToolLogoPad host={hostOf(t.url)} name={t.name} size={22} />
                      <span>{t.name}</span>
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {compareAttributeFields.map((f) => {
                const winner = rowWinner(a, b, f);
                return (
                  <tr key={f} className="border-t border-[rgba(15,17,21,0.06)] align-top">
                    <th
                      scope="row"
                      className="w-44 p-4 text-start font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6B717E]"
                    >
                      {fl(f, locale)}
                    </th>
                    <td className="p-4">
                      <div className="flex items-start gap-1">
                        {cell(a, f, locale)}
                        {winner === "a" ? <WinnerDot /> : null}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-start gap-1">
                        {cell(b, f, locale)}
                        {winner === "b" ? <WinnerDot /> : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
              <tr className="border-t border-[rgba(15,17,21,0.06)]">
                <th
                  scope="row"
                  className="p-4 text-start font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6B717E]"
                >
                  {fl("freeTier", locale)}
                </th>
                {[a, b].map((t) => {
                  const other = t.slug === a.slug ? b : a;
                  const won = t.freeTier === true && other.freeTier !== true;
                  return (
                    <td key={t.slug} className="p-4 font-mono text-xs font-semibold text-[#0F8B5F]">
                      {t.freeTier === true ? (
                        <span className="inline-flex items-center">
                          ✓ {uiText("yes", locale)}
                          {won ? <WinnerDot /> : null}
                        </span>
                      ) : (
                        <NotVerified locale={locale} />
                      )}
                    </td>
                  );
                })}
              </tr>
              <tr className="border-t border-[rgba(15,17,21,0.06)]">
                <th
                  scope="row"
                  className="p-4 text-start font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6B717E]"
                >
                  {fl("openSource", locale)}
                </th>
                {[a, b].map((t) => {
                  const other = t.slug === a.slug ? b : a;
                  const won = t.openSource && !other.openSource;
                  return (
                    <td key={t.slug} className="p-4 font-mono text-xs font-medium text-[#31343D]">
                      {t.openSource ? (
                        <span className="inline-flex items-center text-[#0F8B5F]">
                          {t.license ?? uiText("yes", locale)}
                          {won ? <WinnerDot /> : null}
                        </span>
                      ) : (
                        dict.tool.openSourceNo
                      )}
                    </td>
                  );
                })}
              </tr>
            </tbody>
            <tfoot>
              <tr className="border-t border-[rgba(15,17,21,0.08)] bg-[#FAF9F6]">
                <th
                  scope="row"
                  className="p-4 text-start font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6B717E]"
                >
                  {dict.compare.linksCol}
                </th>
                {[a, b].map((t) => {
                  const out = outboundLink(
                    t,
                    isAffiliateTool(t.slug) && t.pricingUrl ? "pricing" : "site",
                    "compare_table",
                  );
                  return (
                    <td key={t.slug} className="p-4">
                      <a
                        href={out.href}
                        target="_blank"
                        rel={out.rel}
                        className="fs-magnetic-btn h-9 bg-[#0F1115] px-4 text-xs font-semibold text-white hover:bg-[#FF3D1F]"
                      >
                        <span>{formatTemplate(dict.compare.tryTool, { name: t.name })}</span>
                        <ExternalLink className="size-3" aria-hidden />
                      </a>
                    </td>
                  );
                })}
              </tr>
            </tfoot>
          </table>
        </div>
        <p className="text-[12.5px] text-[#6B717E]">{dict.hub.comparisonTableDesc}</p>
      </section>

      {/* Capability Delta Breakdown (only non-identical dimensions shown) */}
      {diffs.length > 0 ? (
        <section aria-labelledby="capability-diff-title" className="flex flex-col gap-3.5">
          <div className="flex items-center gap-2">
            <GitCompareArrows className="size-4 text-[#FF3D1F]" aria-hidden />
            <h2 id="capability-diff-title" className="font-display text-2xl font-bold tracking-[-0.025em] text-[#0F1115]">
              {dict.compare.sharedVsExclusive}
            </h2>
          </div>
          <div className="grid gap-4">
            {diffs.map((d) => (
              <div
                key={d.field}
                className="grid gap-4 rounded-2xl border border-[rgba(15,17,21,0.08)] bg-white p-5 shadow-[0_10px_26px_-18px_rgba(15,17,21,0.1)] md:grid-cols-3"
              >
                <div className="flex flex-col gap-2">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#C82C13]">
                    {formatTemplate(dict.compare.onlyTool, { name: a.name })} · {d.label}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {d.onlyA.length ? (
                      d.onlyA.map((v) => (
                        <span
                          key={v}
                          className="rounded-full border border-[#FF3D1F]/22 bg-[#FFF1EE] px-2.5 py-0.5 font-mono text-xs font-medium text-[#C82C13]"
                        >
                          {vl(v, locale)}
                        </span>
                      ))
                    ) : (
                      <span className="font-mono text-xs text-[#6B717E]">{dict.compare.none}</span>
                    )}
                  </div>
                </div>
                <div className="flex flex-col gap-2 md:border-x md:border-[rgba(15,17,21,0.08)] md:px-4">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#0F8B5F]">
                    {dict.compare.sharedByBoth} · {d.label}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {d.shared.length ? (
                      d.shared.map((v) => (
                        <span
                          key={v}
                          className="rounded-full border border-[#0F8B5F]/22 bg-[#E9F6F0] px-2.5 py-0.5 font-mono text-xs font-medium text-[#0F8B5F]"
                        >
                          {vl(v, locale)}
                        </span>
                      ))
                    ) : (
                      <span className="font-mono text-xs text-[#6B717E]">{dict.compare.noOverlap}</span>
                    )}
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#1E4DFF]">
                    {formatTemplate(dict.compare.onlyTool, { name: b.name })} · {d.label}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {d.onlyB.length ? (
                      d.onlyB.map((v) => (
                        <span
                          key={v}
                          className="rounded-full border border-[#1E4DFF]/22 bg-[#EEF2FF] px-2.5 py-0.5 font-mono text-xs font-medium text-[#1E4DFF]"
                        >
                          {vl(v, locale)}
                        </span>
                      ))
                    ) : (
                      <span className="font-mono text-xs text-[#6B717E]">{dict.compare.none}</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Verbatim Vendor Receipts */}
      <section id="receipts" aria-labelledby="vendor-evidence-title" className="flex scroll-mt-32 flex-col gap-3.5">
        <div className="flex items-center gap-2">
          <FileCheck2 className="size-4 text-[#0F8B5F]" aria-hidden />
          <h2 id="vendor-evidence-title" className="font-display text-2xl font-bold tracking-[-0.025em] text-[#0F1115]">
            {dict.compare.verbatimQuotes}
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {[
            { tool: a, quotes: quotesA },
            { tool: b, quotes: quotesB },
          ].map(({ tool, quotes }) => (
            <div
              key={tool.slug}
              className="flex flex-col gap-3 rounded-2xl border border-[rgba(15,17,21,0.08)] bg-white p-5 shadow-[0_10px_26px_-18px_rgba(15,17,21,0.1)]"
            >
              <div className="flex items-center justify-between gap-2 border-b border-[rgba(15,17,21,0.07)] pb-3">
                <div className="flex items-center gap-2.5">
                  <ToolLogoPad host={hostOf(tool.url)} name={tool.name} size={32} />
                  <h3 className="font-display text-lg font-bold text-[#0F1115]">{tool.name}</h3>
                </div>
                <span
                  dir="ltr"
                  className="font-mono text-[11px] text-[#6B717E] [unicode-bidi:isolate]"
                >
                  {hostOf(tool.url)} · {tool.verified_at}
                </span>
              </div>
              {quotes.length ? (
                <ul className="space-y-2.5">
                  {quotes.map((q) => (
                    <li
                      key={q.key}
                      className="rounded-xl border border-[rgba(15,139,95,0.16)] border-s-[2.5px] border-s-[#0F8B5F] bg-[#F8F6F1] p-3"
                    >
                      <p className="mb-1 font-mono text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#0F8B5F]">
                        {q.label}
                      </p>
                      <blockquote
                        dir="ltr"
                        lang="en"
                        className="text-[12.5px] leading-relaxed text-[#31343D] [unicode-bidi:isolate]"
                      >
                        &ldquo;{q.quote}&rdquo;
                      </blockquote>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[#6B717E]">
                  {dict.compare.noQuotes}{" "}
                  <Link href={`${p}/tools/${tool.slug}`} className="font-semibold text-[#FF3D1F] underline">
                    {dict.compare.fullProfile}
                  </Link>
                  .
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {relatedComparisons.length ? (
        <section aria-labelledby="related-comparisons-title" className="flex flex-col gap-3">
          <h2 id="related-comparisons-title" className="font-display text-xl font-bold tracking-[-0.02em] text-[#0F1115]">
            {dict.compare.relatedComparisons}
          </h2>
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
                  className="flex flex-col justify-between gap-1.5 rounded-2xl border border-[rgba(15,17,21,0.08)] bg-white p-4 shadow-[0_8px_22px_-16px_rgba(15,17,21,0.1)] transition-colors hover:border-[#FF3D1F]/50"
                >
                  <span className="font-display text-[14.5px] font-bold text-[#0F1115]">
                    {ta.name} vs {tb.name}
                  </span>
                  <span className="font-mono text-[11px] text-[#6B717E]">{hubTitle}</span>
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}

      <nav aria-label={dict.compare.relatedPages} className="flex flex-col gap-3">
        <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[#0F1115]">
          {dict.compare.relatedPages}
        </h2>
        <div className="flex flex-wrap gap-2">
          <Link href={`${p}/tools/${a.slug}`} className="btn-secondary rounded-full text-sm">
            {a.name}
          </Link>
          <Link href={`${p}/tools/${b.slug}`} className="btn-secondary rounded-full text-sm">
            {b.name}
          </Link>
          <Link href={`${p}/alternatives/${a.slug}`} className="btn-secondary rounded-full text-sm">
            {formatTemplate(dict.compare.alternativesLink, { name: a.name })}
          </Link>
          <Link href={`${p}/alternatives/${b.slug}`} className="btn-secondary rounded-full text-sm">
            {formatTemplate(dict.compare.alternativesLink, { name: b.name })}
          </Link>
        </div>
      </nav>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[rgba(15,17,21,0.08)] bg-white p-5 text-sm shadow-[0_10px_26px_-18px_rgba(15,17,21,0.1)]">
        <div className="max-w-xl space-y-1">
          <p className="font-display text-base font-bold text-[#0F1115]">
            {formatTemplate(dict.compare.spotUpdate, { a: a.name, b: b.name })}
          </p>
          <p className="text-[#4A4F5A]">{dict.compare.spotUpdateDesc}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`${p}/submit`} className="btn-secondary rounded-full px-4 py-2 text-sm">
            {dict.compare.submitCorrection}
          </Link>
          <Link href={`${p}/sponsor`} className="btn-primary rounded-full px-4 py-2 text-sm">
            {dict.compare.sponsorCta}
          </Link>
        </div>
      </section>

      <Faq1 id="faq" title={dict.home.faqTitle} description={dict.tool.faqDesc} items={faq} />
    </div>
  );
}
