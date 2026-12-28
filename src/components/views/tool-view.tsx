import Link from "next/link";
import { ArrowRight, Layers, ShieldCheck, Sparkles } from "lucide-react";
import { AttrBadge, fieldKind, KindDot, Legend, NotVerified } from "@/components/attr-badge";
import { Faq1 } from "@/components/blocks/faq-1";
import { Hero20 } from "@/components/blocks/hero-20";
import { CompareToggleButton } from "@/components/compare/compare-toggle-button";
import { Crumbs } from "@/components/crumbs";
import { DemoMedia } from "@/components/demo-media";
import { ToolLogoPad } from "@/components/hotlink-image";
import { MarketToolEditorialSection } from "@/components/market/market-view";
import { DetailAdOrSponsorSlot } from "@/components/monetization/sponsor-slots";
import { PromoCodePill } from "@/components/promo-code-pill";
import { SectionHeader } from "@/components/section-header";
import { TerminalCodeBlock, type TerminalTab } from "@/components/terminal-code-block";
import { ToolCard } from "@/components/tool-card";
import { ToolOfficialResources } from "@/components/tool-official-resources";
import { VerificationRing } from "@/components/verification-ring";
import { localePrefix, localizePath } from "@/i18n/config";
import { formatTemplate, getDictionary, getLocalizedHub, getToolTranslation } from "@/i18n/get-dictionary";
import { outboundLink } from "@/lib/affiliates";
import {
  alternativesFor,
  compareSlug,
  getHub,
  getTool,
  hasEvidence,
  hostOf,
  relatedPairs,
  score,
  summaryFor,
  thumbUrl,
  toCompact,
} from "@/lib/catalog";
import { fl, vl } from "@/lib/labels";
import { getMarketTool, isMarketLocale } from "@/lib/markets";
import { getToolNeighbors, type SimilarReasonTag } from "@/lib/neighbors";
import {
  attributeEvidence,
  toolAttributeGroups,
  toolFreeTierValue,
  toolOpenSourceText,
  toolPageFaq,
} from "@/lib/page-faq";
import { activeAlternativesSponsor, isSponsoredToolSlug } from "@/lib/sponsors";
import { breadcrumbSchema, faqSchema, JsonLd, softwareSchema } from "@/lib/structured-data";
import type { Locale, Tool } from "@/lib/types";

const REASON_LABELS: Record<SimilarReasonTag, { en: string; zh: string }> = {
  cheaper: { en: "Free tier / cheaper", zh: "免费档 / 更划算" },
  "open-source": { en: "Open source", zh: "开源" },
  "native-mcp": { en: "Native MCP", zh: "原生 MCP" },
  "local-offline": { en: "Local / offline", zh: "本地离线" },
  "nle-export": { en: "NLE export", zh: "NLE 工程导出" },
};

function buildIntegrationTabs(tool: Tool, zh: boolean): TerminalTab[] {
  const endpoint = tool.officialResources?.globalEndpoint;
  const firstCmd = tool.officialResources?.links?.find((l) => l.command)?.command;
  const hasMcp = tool.controlSurface.includes("mcp") || Boolean(endpoint);
  const hasCli = tool.controlSurface.includes("cli") || Boolean(firstCmd);
  const hasApi = tool.controlSurface.includes("api");

  if (!hasMcp && !hasCli && !hasApi) return [];

  const resolvedUrl = endpoint ?? tool.url;
  const tabs: TerminalTab[] = [];

  if (endpoint) {
    tabs.push({
      id: "endpoint",
      label: zh ? "托管端点" : "Endpoint",
      code: endpoint,
      language: "url",
    });
  }

  if (hasMcp) {
    tabs.push({
      id: "claude-code",
      label: "Claude Code",
      code: endpoint
        ? `claude mcp add --transport http ${tool.slug} ${endpoint}`
        : `# Register ${tool.name} MCP in Claude Code\n# Official docs: ${tool.url}`,
      language: "bash",
    });
    tabs.push({
      id: "cursor-json",
      label: "Cursor JSON",
      code: JSON.stringify(
        {
          mcpServers: {
            [tool.slug]: endpoint
              ? { url: endpoint }
              : {
                  url: resolvedUrl,
                  note: "Verify exact MCP transport URL in official docs",
                },
          },
        },
        null,
        2,
      ),
      language: "json",
    });
  } else if (hasCli) {
    tabs.push({
      id: "cli",
      label: "CLI",
      code: firstCmd ?? `# Install & run ${tool.name} CLI\n# Official docs: ${tool.url}`,
      language: "bash",
    });
  } else if (hasApi) {
    tabs.push({
      id: "api",
      label: "REST API",
      code: `# Official API docs for ${tool.name}\ncurl -I ${tool.url}`,
      language: "bash",
    });
  }

  return tabs;
}

export function ToolView({ tool, locale }: { tool: Tool; locale: Locale }) {
  const dict = getDictionary(locale);
  const zh = locale === "zh" || locale === "zh-Hant";
  const p = localePrefix(locale);
  const homePath = localizePath("/", locale);
  const hub = getHub(tool.categories[0]);
  const summary = summaryFor(tool, locale);
  const toolOverlay = getToolTranslation(tool.slug, locale);
  const groups = toolAttributeGroups(tool);
  const evKey = (field: string, v: string) => attributeEvidence(tool, field, v, hasEvidence);
  const hubsShown = tool.categories.flatMap((c) => {
    const h = getHub(c);
    return h ? [{ slug: c, label: getLocalizedHub(h, locale).title }] : [];
  });
  const pairs = relatedPairs(tool);
  const compareLabels = pairs.map((pair) => {
    const other = getTool(pair.a === tool.slug ? pair.b : pair.a);
    return `${tool.name} vs ${other?.name}`;
  });
  const cards = alternativesFor(tool).slice(0, 3).map((entry) => toCompact(entry, locale));
  const faq = toolPageFaq({
    tool,
    locale,
    evidence: hasEvidence,
    hubLabels: hubsShown.map((h) => h.label),
    compareLabels,
    cards,
  });
  const siteOut = outboundLink(tool, "site", "tool_hero");
  const pricingOut = tool.pricingUrl ? outboundLink(tool, "pricing", "tool_hero") : null;
  const isPaid = Boolean(tool.paidTier || tool.adFree);
  const isSponsored = isSponsoredToolSlug(tool.slug);
  const suppressAds = isPaid || isSponsored || siteOut.isAffiliate;
  const sponsoredAlt = !isPaid && !isSponsored ? (activeAlternativesSponsor(hub?.slug, tool.slug) ?? null) : null;
  const showClaimBar = !isPaid && !isSponsored && (Boolean(tool.freeNofollow) || !siteOut.isAffiliate);
  const claimHref = `${p}/checkout?plan=express-dofollow&tool=${encodeURIComponent(tool.slug)}`;
  const hasMarketGuide = isMarketLocale(locale) && Boolean(getMarketTool(locale, tool.slug));
  const host = hostOf(tool.url);
  const integrationTabs = buildIntegrationTabs(tool, zh);
  const { similar, pairedWith } = getToolNeighbors(tool.slug);
  const evidenceCount = score(tool);

  const compareItem = {
    slug: tool.slug,
    name: tool.name,
    host,
    thumb: thumbUrl(tool),
    categories: tool.categories,
    controlSurface: tool.controlSurface,
  };

  return (
    <article className="mx-auto flex max-w-[1440px] flex-col gap-10 px-3.5 py-7 sm:px-6 lg:px-8">
      <JsonLd
        data={[
          softwareSchema(tool, summary),
          breadcrumbSchema([
            { name: dict.ui.directory, path: homePath },
            ...(hub ? [{ name: getLocalizedHub(hub, locale).title, path: `${p}/category/${hub.slug}` }] : []),
            { name: tool.name, path: `${p}/tools/${tool.slug}` },
          ]),
          faqSchema(faq),
        ]}
      />
      <Crumbs
        items={[
          { name: dict.ui.directory, href: homePath },
          ...(hub ? [{ name: getLocalizedHub(hub, locale).title, href: `${p}/category/${hub.slug}` }] : []),
          { name: tool.name },
        ]}
      />

      {showClaimBar ? (
        <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[rgba(185,122,0,0.28)] bg-[#FDF8EC] px-4 py-2.5 text-[13px] sm:px-5">
          <p className="flex items-center gap-2 text-[#4A4F5A]">
            <Sparkles className="size-3.5 shrink-0 text-[#B97A00]" aria-hidden />
            <span>{formatTemplate(dict.tool.claimBar, { name: tool.name })}</span>
          </p>
          <Link
            href={claimHref}
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#0F1115] px-3.5 py-1 font-mono text-[11px] font-semibold text-white transition-colors hover:bg-[#FF3D1F]"
          >
            <span>
              {zh
                ? "永久移除广告与 Dofollow · $29 →"
                : "Remove ads & get Dofollow · $29 →"}
            </span>
          </Link>
        </div>
      ) : null}

      <Hero20
        eyebrow={host}
        title={
          <span className="flex items-center gap-3.5">
            <ToolLogoPad host={host} name={tool.name} size={56} />
            <span className="min-w-0">{tool.name}</span>
          </span>
        }
        description={
          <div className="flex flex-col gap-4">
            <p className="text-[15.5px] leading-relaxed text-[#31343D] sm:text-[17px]">{summary}</p>
            {toolOverlay?.localizedNote && !hasMarketGuide ? (
              <p className="rounded-xl border border-[rgba(15,17,21,0.08)] bg-[#F8F6F1] px-3.5 py-2.5 text-sm leading-relaxed text-[#4A4F5A]">
                {toolOverlay.localizedNote}
              </p>
            ) : null}
            <div className="flex flex-wrap gap-1.5">
              {hubsShown.map((h) => (
                <Link
                  key={h.slug}
                  href={`${p}/category/${h.slug}`}
                  className="inline-flex items-center rounded-md border border-[rgba(185,122,0,0.22)] bg-[#FDF8EC] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#845600] transition-colors hover:border-[#B97A00]"
                >
                  {h.label}
                </Link>
              ))}
            </div>
          </div>
        }
        actions={
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <a href={siteOut.href} target="_blank" rel={siteOut.rel} className="btn-primary rounded-full">
                {dict.tool.officialSite} ↗
              </a>
              {pricingOut ? (
                <a href={pricingOut.href} target="_blank" rel={pricingOut.rel} className="btn-secondary rounded-full">
                  {dict.tool.pricingPage} ↗
                </a>
              ) : null}
              <CompareToggleButton item={compareItem} locale={locale} compact={false} />
              {siteOut.promoCode ? (
                <PromoCodePill code={siteOut.promoCode} slug={tool.slug} locale={locale} />
              ) : null}
            </div>
            <p className="font-mono text-[11.5px] text-[#6B717E]">
              {siteOut.isAffiliate ? (
                <>
                  {dict.tool.affiliateNote} (
                  <Link href={`${p}/about#methodology`} className="underline hover:text-[#FF3D1F]">
                    {dict.ui.about}
                  </Link>
                  )
                </>
              ) : (
                formatTemplate(dict.tool.independentNote, { date: tool.verified_at })
              )}
            </p>
          </div>
        }
        aside={
          tool.demo ? (
            <DemoMedia demo={tool.demo} name={tool.name} locale={locale} />
          ) : (
            <div className="fs-linen-mat grid aspect-video place-items-center rounded-2xl border border-dashed border-[rgba(15,17,21,0.16)] p-6 text-center text-sm text-[#6B717E]">
              <div className="flex flex-col items-center gap-2.5">
                <ToolLogoPad host={host} name={tool.name} size={56} />
                <span>{dict.tool.noDemo}</span>
              </div>
            </div>
          )
        }
        metrics={[
          {
            label: fl("freeTier", locale),
            value:
              tool.freeTier === true ? (
                <AttrBadge
                  value={toolFreeTierValue(locale)}
                  raw
                  locale={locale}
                  kind="price"
                  evidence={hasEvidence(tool, "freeTier")}
                />
              ) : (
                <NotVerified locale={locale} />
              ),
          },
          {
            label: fl("openSource", locale),
            value: <span className="font-mono text-base">{toolOpenSourceText(tool, locale)}</span>,
          },
          {
            label: fl("agent_features_since", locale),
            value: tool.agent_features_since ? (
              <span
                dir="ltr"
                className="font-mono text-base [unicode-bidi:isolate]"
                title={tool.agent_features_source ?? undefined}
              >
                {tool.agent_features_since}
              </span>
            ) : (
              <NotVerified locale={locale} />
            ),
          },
          {
            label: fl("verified_at", locale),
            value: (
              <span dir="ltr" className="font-mono text-base [unicode-bidi:isolate]">
                {tool.verified_at}
              </span>
            ),
          },
        ]}
      />

      {/* Daylight Verification Summary Strip with SVG VerificationRing */}
      <section
        aria-label={dict.tool.verifiedReceipts}
        className="grid gap-5 rounded-3xl border border-[rgba(15,139,95,0.2)] bg-white p-5 shadow-[0_12px_32px_-18px_rgba(15,139,95,0.12)] sm:grid-cols-2 lg:grid-cols-4 lg:p-6"
      >
        <div className="flex items-center gap-3">
          <VerificationRing
            verified={evidenceCount}
            total={12}
            size={60}
            label={formatTemplate(dict.tool.receiptsCount, { count: evidenceCount })}
            sublabel={formatTemplate(dict.tool.checkedOn, { date: tool.verified_at })}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#6B717E]">
            {fl("controlSurface", locale)}
          </span>
          <div className="flex flex-wrap gap-1">
            {tool.controlSurface.length ? (
              tool.controlSurface.map((v) => (
                <AttrBadge
                  key={v}
                  value={v}
                  locale={locale}
                  kind="control"
                  evidence={evKey("controlSurface", v)}
                />
              ))
            ) : (
              <NotVerified locale={locale} />
            )}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#6B717E]">
            {fl("exports", locale)}
          </span>
          <div className="flex flex-wrap gap-1">
            {tool.exports.length ? (
              tool.exports.slice(0, 4).map((v) => (
                <AttrBadge
                  key={v}
                  value={v}
                  locale={locale}
                  kind="export"
                  evidence={evKey("exports", v)}
                />
              ))
            ) : (
              <NotVerified locale={locale} />
            )}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#6B717E]">
            {fl("autonomy", locale)}
          </span>
          <div className="flex flex-wrap gap-1">
            {tool.autonomy ? (
              <AttrBadge
                value={tool.autonomy}
                locale={locale}
                kind="autonomy"
                evidence={evKey("autonomy", tool.autonomy)}
              />
            ) : (
              <NotVerified locale={locale} />
            )}
          </div>
        </div>
      </section>

      {/* Unified Light Archival Integration Console (Endpoint / Claude Code / Cursor JSON) */}
      {integrationTabs.length > 0 ? (
        <section aria-labelledby="integration-title" className="flex flex-col gap-3.5">
          <SectionHeader
            id="integration-title"
            eyebrow={zh ? "快速接入" : "QUICKSTART"}
            title={zh ? `接入 ${tool.name} 到你的 Agent 工作流` : `Connect ${tool.name} to your agent workflow`}
            desc={
              zh
                ? "一键复制端点或 IDE MCP JSON 配置（均对照官方文档整理）。"
                : "Copy verified endpoint URLs, Claude Code commands, or Cursor JSON snippets."
            }
          />
          <TerminalCodeBlock
            title={`${tool.name} Config`}
            tabs={integrationTabs}
            copyLabel={dict.ui.copy}
            copiedLabel={dict.ui.copied}
          />
        </section>
      ) : null}

      {hasMarketGuide && isMarketLocale(locale) ? (
        <MarketToolEditorialSection locale={locale} slug={tool.slug} />
      ) : null}

      <ToolOfficialResources tool={tool} locale={locale} />

      <section className="flex flex-col gap-4">
        <SectionHeader
          eyebrow={zh ? "属性与证据" : "ATTRIBUTES & EVIDENCE"}
          title={dict.tool.attributesTitle}
          desc={dict.tool.attributesDesc}
        />
        <Legend locale={locale} />
        <div className="grid gap-4 md:grid-cols-2">
          {groups.map((group) => {
            const evidences = group.rows.flatMap((row) =>
              row.verified
                ? row.values.flatMap((v) =>
                    evKey(row.field, v) ? [{ field: row.field, v, ev: evKey(row.field, v)! }] : [],
                  )
                : [],
            );
            const anyVerified = group.rows.some((r) => r.verified);
            return (
              <div
                key={group.title}
                className="flex flex-col gap-4 rounded-2xl border border-[rgba(15,17,21,0.08)] bg-white p-5 shadow-[0_10px_26px_-18px_rgba(15,17,21,0.1)]"
              >
                <div className="flex items-center justify-between gap-2 border-b border-[rgba(15,17,21,0.06)] pb-2.5">
                  <h3 className="font-display text-[17px] font-bold text-[#0F1115]">
                    {zh ? group.titleZh : group.title}
                  </h3>
                  <span
                    className={
                      anyVerified
                        ? "rounded-full bg-[#E9F6F0] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-[#0F8B5F]"
                        : "rounded-full bg-[#F8F6F1] px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-[#6B717E]"
                    }
                  >
                    {anyVerified ? dict.tool.checkedPerValue : dict.tool.officialScan}
                  </span>
                </div>
                {group.rows.map((row) => (
                  <div key={row.field} className="flex flex-col gap-1.5">
                    <p className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6B717E]">
                      <KindDot kind={fieldKind[row.field] ?? "ops"} />
                      <span>{fl(row.field, locale)}</span>
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {row.values.length ? (
                        row.values.map((v) => (
                          <AttrBadge
                            key={v}
                            value={v}
                            locale={locale}
                            kind={fieldKind[row.field] ?? "ops"}
                            evidence={row.verified ? evKey(row.field, v) : undefined}
                          />
                        ))
                      ) : (
                        <NotVerified locale={locale} />
                      )}
                    </div>
                  </div>
                ))}
                {evidences.length ? (
                  <details className="receipt">
                    <summary className="cursor-pointer font-mono text-xs font-semibold">
                      {formatTemplate(dict.tool.showEvidence, { count: evidences.length })}
                    </summary>
                    <ul className="mt-2.5 flex flex-col gap-2">
                      {evidences.map((e) => (
                        <li key={`${e.field}-${e.v}`} className="text-[12.5px] leading-relaxed text-[#4A4F5A]">
                          <span className="font-mono font-semibold text-[#0F1115]">
                            {vl(e.v, locale)}
                          </span>{" "}
                          <span dir="ltr" lang="en" className="[unicode-bidi:isolate]">
                            “…{e.ev}…”
                          </span>
                        </li>
                      ))}
                    </ul>
                  </details>
                ) : null}
              </div>
            );
          })}
        </div>

        <p className="text-[13px] text-[#6B717E]">
          {dict.tool.evidenceFootnote}
          {tool.note ? ` ${tool.note}` : ""}
        </p>

        <div className="mt-1 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[rgba(15,17,21,0.08)] bg-white px-5 py-4 text-sm shadow-[0_10px_26px_-18px_rgba(15,17,21,0.1)]">
          <div className="space-y-0.5">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#FF3D1F]">
              {formatTemplate(dict.tool.representTitle, { name: tool.name })}
            </p>
            <p className="text-[#4A4F5A]">{dict.tool.representDesc}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <Link
              href={`${p}/submit`}
              className="rounded-full border border-[rgba(15,17,21,0.14)] bg-[#F8F6F1] px-3.5 py-2 text-[#0F1115] transition-colors hover:border-[#0F1115] hover:bg-white"
            >
              {dict.tool.suggestFix}
            </Link>
            <Link
              href={`${p}/badge?tool=${encodeURIComponent(tool.slug)}`}
              className="rounded-full border border-[rgba(15,17,21,0.14)] bg-[#F8F6F1] px-3.5 py-2 text-[#0F1115] transition-colors hover:border-[#0F1115] hover:bg-white"
            >
              {dict.tool.embedBadge}
            </Link>
            <Link
              href={claimHref}
              className="rounded-full bg-[#FF3D1F] px-3.5 py-2 font-semibold text-white transition-colors hover:bg-[#DF2B10]"
            >
              {dict.tool.upgradeCta}
            </Link>
          </div>
        </div>
      </section>

      {/* Free-listing Native Ad/Partner slot ONLY when not adFree / paid / sponsored / affiliate */}
      <DetailAdOrSponsorSlot
        toolSlug={tool.slug}
        toolName={tool.name}
        adFree={suppressAds}
        sponsor={sponsoredAlt}
        locale={locale}
      />

      {/* Best Paired With Horizontal Shelf (from src/lib/neighbors.ts) */}
      {pairedWith.length > 0 ? (
        <section aria-labelledby="paired-with-title" className="flex flex-col gap-3.5">
          <SectionHeader
            id="paired-with-title"
            eyebrow={zh ? "黄金搭档" : "BEST PAIRED WITH"}
            title={zh ? `与 ${tool.name} 协同的最佳工具链` : `Best paired with ${tool.name}`}
            desc={
              zh
                ? "根据导出格式与工作流交接阶段自动计算的互补工具。"
                : "Complementary tools computed from verified export formats and pipeline handoff stages."
            }
          />
          <div className="fs-no-scrollbar flex gap-3.5 overflow-x-auto pb-2">
            {pairedWith.map((entry) => (
              <Link
                key={entry.tool.slug}
                href={`${p}/tools/${entry.tool.slug}`}
                className="group flex w-[280px] shrink-0 flex-col justify-between gap-3 rounded-2xl border border-[rgba(15,17,21,0.08)] bg-white p-4 shadow-[0_10px_26px_-18px_rgba(15,17,21,0.12)] transition-[transform,border-color] hover:-translate-y-0.5 hover:border-[#0F1115]/25"
              >
                <div className="flex items-start gap-3">
                  <ToolLogoPad host={hostOf(entry.tool.url)} name={entry.tool.name} size={36} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-[15px] font-bold text-[#0F1115] group-hover:text-[#FF3D1F]">
                      {entry.tool.name}
                    </p>
                    <p className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-[#EEF2FF] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#1E4DFF]">
                      <Layers className="size-2.5" aria-hidden />
                      <span>{entry.stage}</span>
                    </p>
                  </div>
                </div>
                <p className="line-clamp-2 text-[13px] leading-snug text-[#4A4F5A]">
                  {zh ? entry.handoffZh : entry.handoff}
                </p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* Smart Alternatives Horizontal Shelf (from src/lib/neighbors.ts) */}
      {similar.length > 0 ? (
        <section aria-labelledby="smart-alts-title" className="flex flex-col gap-3.5">
          <SectionHeader
            id="smart-alts-title"
            eyebrow={zh ? "智能替代" : "SMART ALTERNATIVES"}
            title={zh ? `与 ${tool.name} 互补或可替代的方案` : `Smart alternatives to ${tool.name}`}
            action={
              <Link
                href={`${p}/alternatives/${tool.slug}`}
                className="font-mono text-xs font-bold text-[#FF3D1F] hover:underline"
              >
                {dict.tool.allAlternatives}
              </Link>
            }
          />
          <div className="fs-no-scrollbar flex gap-3.5 overflow-x-auto pb-2">
            {similar.map((entry) => (
              <Link
                key={entry.tool.slug}
                href={`${p}/tools/${entry.tool.slug}`}
                className="group flex w-[264px] shrink-0 flex-col gap-2.5 rounded-2xl border border-[rgba(15,17,21,0.08)] bg-white p-4 shadow-[0_10px_26px_-18px_rgba(15,17,21,0.12)] transition-[transform,border-color] hover:-translate-y-0.5 hover:border-[#0F1115]/25"
              >
                <div className="flex items-center gap-2.5">
                  <ToolLogoPad host={hostOf(entry.tool.url)} name={entry.tool.name} size={36} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-[15px] font-bold text-[#0F1115] group-hover:text-[#FF3D1F]">
                      {entry.tool.name}
                    </p>
                    <span className="inline-flex items-center gap-1 font-mono text-[10.5px] font-semibold text-[#0F8B5F]">
                      <ShieldCheck className="size-3" aria-hidden />
                      {score(entry.tool)}
                    </span>
                  </div>
                </div>
                {entry.reasons.length > 0 ? (
                  <div className="flex flex-wrap gap-1">
                    {entry.reasons.slice(0, 2).map((reason) => (
                      <span
                        key={reason}
                        className="rounded-md border border-[#0F8B5F]/20 bg-[#E9F6F0] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#0F8B5F]"
                      >
                        {zh ? REASON_LABELS[reason].zh : REASON_LABELS[reason].en}
                      </span>
                    ))}
                  </div>
                ) : null}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {pairs.length ? (
        <section className="flex flex-col gap-3">
          <SectionHeader title={dict.tool.compareSection} />
          <div className="flex flex-wrap gap-2">
            {pairs.map((pair, index) => (
              <Link
                key={compareSlug(pair.a, pair.b)}
                href={`${p}/compare/${compareSlug(pair.a, pair.b)}`}
                className="btn-secondary rounded-full text-sm"
              >
                {compareLabels[index]}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {cards.length ? (
        <section className="flex flex-col gap-3">
          <div className="flex items-end justify-between gap-3">
            <SectionHeader title={formatTemplate(dict.tool.alternativesTitle, { name: tool.name })} />
            <Link
              href={`${p}/alternatives/${tool.slug}`}
              className="inline-flex shrink-0 items-center gap-1 font-mono text-xs font-bold text-[#FF3D1F] hover:underline"
            >
              <span>{dict.tool.allAlternatives}</span>
              <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {cards.map((t) => (
              <ToolCard key={t.slug} tool={t} locale={locale} />
            ))}
          </div>
        </section>
      ) : null}

      <Faq1 id="faq" title={dict.home.faqTitle} description={dict.tool.faqDesc} items={faq} />
    </article>
  );
}
