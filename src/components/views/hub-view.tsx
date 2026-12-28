import Link from "next/link";
import { CheckCircle2, FileSearch, Layers } from "lucide-react";
import { AdSenseUnit } from "@/components/adsense-unit";
import { AttrBadge, NotVerified } from "@/components/attr-badge";
import { Faq1 } from "@/components/blocks/faq-1";
import { Hero20 } from "@/components/blocks/hero-20";
import { Crumbs } from "@/components/crumbs";
import { DirectoryBrowser } from "@/components/directory-browser";
import { ToolLogoPad } from "@/components/hotlink-image";
import { HubNav } from "@/components/hub-nav";
import { FeedFullWidthSponsorBand } from "@/components/monetization/sponsor-slots";
import { SectionHeader } from "@/components/section-header";
import { localePrefix, localizePath } from "@/i18n/config";
import { formatTemplate, getDictionary, getLocalizedHub } from "@/i18n/get-dictionary";
import { compareSlug, curatedComparePairs, facets, getTool, hasEvidence, hostOf, toCompact, toolsInHub } from "@/lib/catalog";
import { fl, uiText } from "@/lib/labels";
import { activeCategorySponsor } from "@/lib/sponsors";
import { breadcrumbSchema, faqSchema, itemListSchema, JsonLd } from "@/lib/structured-data";
import type { Hub, Locale } from "@/lib/types";

export function HubView({ hub, locale }: { hub: Hub; locale: Locale }) {
  const dict = getDictionary(locale);
  const locHub = getLocalizedHub(hub, locale);
  const zh = locale === "zh";
  const p = localePrefix(locale);
  const homePath = localizePath("/", locale);
  const list = toolsInHub(hub.slug);
  const title = locHub.title;
  const top = list.slice(0, 3).map((t) => t.name);
  const mcp = list.filter((t) => t.controlSurface.includes("mcp")).length;
  const api = list.filter((t) => t.controlSurface.includes("api")).length;
  const free = list.filter((t) => t.freeTier === true).length;
  const nle = list.filter((t) =>
    t.exports.some((e) => ["xml-premiere", "fcpxml", "edl", "xml", "premiere", "resolve", "fcp"].includes(e)),
  ).length;
  const answer = zh
    ? `本分类共 ${list.length} 个工具，官网证据最充分的是 ${top.join("、")}。其中 ${mcp} 个支持 MCP、${api} 个提供 API、${nle} 个可导出到专业剪辑软件、${free} 个确认有免费档。`
    : `Of the ${list.length} tools in this hub, ${top.join(", ")} have the most evidence-backed attributes. ${mcp} expose an MCP server, ${api} an API, ${nle} export a timeline to a pro NLE, and ${free} confirm a free tier on their pricing page.`;
  const faq = locHub.faq;
  const path = `${p}/category/${hub.slug}`;
  const hubSlugs = new Set(list.map((t) => t.slug));
  const hubComparisons = curatedComparePairs
    .filter((pair) => hubSlugs.has(pair.a) || hubSlugs.has(pair.b))
    .slice(0, 6);
  const categorySponsor = activeCategorySponsor(hub.slug) ?? null;

  return (
    <div className="mx-auto flex min-w-0 max-w-[1440px] flex-col gap-10 px-3.5 py-7 sm:px-6 lg:px-8">
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: dict.ui.directory, path: homePath },
            { name: title, path },
          ]),
          itemListSchema(title, path, list.map((t) => ({ name: t.name, path: `${p}/tools/${t.slug}` }))),
          faqSchema(faq),
        ]}
      />
      <Crumbs items={[{ name: dict.ui.directory, href: homePath }, { name: title }]} />

      <Hero20
        eyebrow={`${locHub.keyword} · ${list.length} ${dict.ui.tools}`}
        title={title}
        description={<p>{locHub.intro}</p>}
        actions={
          <>
            <a href="#compare" className="btn-primary rounded-full">
              {dict.hub.seeComparison} ↓
            </a>
            <a href="#filter" className="btn-secondary rounded-full">
              {dict.hub.filterHub}
            </a>
          </>
        }
        aside={
          <div className="rounded-2xl border border-[#FF3D1F]/22 bg-[#FDF8F5] p-5">
            <p className="mb-2 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#FF3D1F]">
              {dict.hub.shortAnswer}
            </p>
            <p className="text-[15px] leading-relaxed text-[#31343D]">{answer}</p>
          </div>
        }
        metrics={[
          { value: list.length, label: dict.nav.tools },
          { value: mcp, label: "MCP" },
          { value: api, label: "API" },
          { value: free, label: dict.toolsIndex.freeTierConfirmed },
        ]}
      />

      <FeedFullWidthSponsorBand
        sponsor={categorySponsor}
        locale={locale}
        adSlotKey="hub"
        bookedSlots={categorySponsor ? 1 : 0}
        maxSlots={1}
      />

      <section aria-label="Evaluation checklist" className="grid gap-4 md:grid-cols-3">
        <div className="flex items-start gap-3 rounded-2xl border border-[rgba(15,17,21,0.08)] bg-white p-5 shadow-[0_8px_24px_-16px_rgba(15,17,21,0.1)]">
          <FileSearch className="mt-0.5 size-4 shrink-0 text-[#FF3D1F]" aria-hidden />
          <div className="space-y-1 text-sm">
            <p className="font-bold text-[#0F1115]">{dict.hub.evalTitle1}</p>
            <p className="text-[#4A4F5A]">{dict.hub.evalBody1}</p>
          </div>
        </div>
        <div className="flex items-start gap-3 rounded-2xl border border-[rgba(15,17,21,0.08)] bg-white p-5 shadow-[0_8px_24px_-16px_rgba(15,17,21,0.1)]">
          <Layers className="mt-0.5 size-4 shrink-0 text-[#1E4DFF]" aria-hidden />
          <div className="space-y-1 text-sm">
            <p className="font-bold text-[#0F1115]">{dict.hub.evalTitle2}</p>
            <p className="text-[#4A4F5A]">{dict.hub.evalBody2}</p>
          </div>
        </div>
        <div className="flex items-start gap-3 rounded-2xl border border-[rgba(15,17,21,0.08)] bg-white p-5 shadow-[0_8px_24px_-16px_rgba(15,17,21,0.1)]">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#0F8B5F]" aria-hidden />
          <div className="space-y-1 text-sm">
            <p className="font-bold text-[#0F1115]">{dict.hub.evalTitle3}</p>
            <p className="text-[#4A4F5A]">{dict.hub.evalBody3}</p>
          </div>
        </div>
      </section>

      <section className="flex scroll-mt-20 flex-col gap-4">
        <SectionHeader id="compare" title={dict.hub.comparisonTable} desc={dict.hub.comparisonTableDesc} />
        <div className="fs-scrollbar overflow-x-auto rounded-3xl border border-[rgba(15,17,21,0.08)] bg-white shadow-[0_12px_32px_-18px_rgba(15,17,21,0.12)]">
          <table className="w-full min-w-[720px] text-start text-sm">
            <thead className="border-b border-[rgba(15,17,21,0.08)] bg-[#F8F6F1] font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6B717E]">
              <tr>
                <th className="p-3.5 text-start">{dict.hub.tool}</th>
                <th className="p-3.5 text-start">{fl("controlSurface", locale)}</th>
                <th className="p-3.5 text-start">{fl("autonomy", locale)}</th>
                <th className="p-3.5 text-start">{fl("exports", locale)}</th>
                <th className="p-3.5 text-start">{fl("freeTier", locale)}</th>
              </tr>
            </thead>
            <tbody>
              {list.map((t) => (
                <tr
                  key={t.slug}
                  className="border-t border-[rgba(15,17,21,0.06)] align-top transition-colors hover:bg-[#FAF9F6]"
                >
                  <td className="p-3.5">
                    <div className="flex items-center gap-2.5">
                      <ToolLogoPad host={hostOf(t.url)} name={t.name} size={32} />
                      <Link
                        href={`${p}/tools/${t.slug}`}
                        className="font-display text-[14.5px] font-bold text-[#0F1115] transition-colors hover:text-[#FF3D1F]"
                      >
                        {t.name}
                      </Link>
                    </div>
                  </td>
                  <td className="p-3.5">
                    <div className="flex flex-wrap gap-1">
                      {t.controlSurface.length ? (
                        t.controlSurface.map((v) => (
                          <AttrBadge
                            key={v}
                            value={v}
                            locale={locale}
                            kind="control"
                            evidence={hasEvidence(t, "controlSurface", v)}
                          />
                        ))
                      ) : (
                        <NotVerified locale={locale} />
                      )}
                    </div>
                  </td>
                  <td className="p-3.5">
                    {t.autonomy ? (
                      <AttrBadge
                        value={t.autonomy}
                        locale={locale}
                        kind="autonomy"
                        evidence={hasEvidence(t, "autonomy")}
                      />
                    ) : (
                      <NotVerified locale={locale} />
                    )}
                  </td>
                  <td className="p-3.5">
                    <div className="flex flex-wrap gap-1">
                      {t.exports.length ? (
                        t.exports.map((v) => (
                          <AttrBadge
                            key={v}
                            value={v}
                            locale={locale}
                            kind="export"
                            evidence={hasEvidence(t, "exports", v)}
                          />
                        ))
                      ) : (
                        <NotVerified locale={locale} />
                      )}
                    </div>
                  </td>
                  <td className="p-3.5">
                    {t.freeTier === true ? (
                      <AttrBadge
                        value={uiText("yes", locale)}
                        raw
                        locale={locale}
                        kind="price"
                        evidence={hasEvidence(t, "freeTier")}
                      />
                    ) : (
                      <NotVerified locale={locale} />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="flex scroll-mt-20 flex-col gap-4">
        <SectionHeader id="filter" title={dict.hub.filterHub} />
        <DirectoryBrowser
          items={list.map((t) => toCompact(t, locale))}
          facets={facets}
          basePath={path}
          locale={locale}
          sidebarSponsor={categorySponsor}
          showLowerAd={false}
        />
      </section>

      {hubComparisons.length ? (
        <section className="flex flex-col gap-3">
          <SectionHeader title={dict.hub.popularComparisons} desc={dict.hub.popularComparisonsDesc} />
          <div className="flex flex-wrap gap-2">
            {hubComparisons.map((pair) => {
              const ta = getTool(pair.a);
              const tb = getTool(pair.b);
              if (!ta || !tb) return null;
              return (
                <Link
                  key={compareSlug(pair.a, pair.b)}
                  href={`${p}/compare/${compareSlug(pair.a, pair.b)}`}
                  className="btn-secondary rounded-full text-sm"
                >
                  {ta.name} vs {tb.name}
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}

      <Faq1 id="faq" title={dict.home.faqTitle} description={title} items={faq} />

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[rgba(15,17,21,0.08)] bg-white p-6 text-sm shadow-[0_10px_26px_-18px_rgba(15,17,21,0.1)]">
        <div className="max-w-xl space-y-1">
          <p className="font-display text-lg font-bold text-[#0F1115]">
            {formatTemplate(dict.hub.buildInHub, { title })}
          </p>
          <p className="text-[#4A4F5A]">{dict.hub.buildInHubDesc}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`${p}/submit`} className="btn-secondary rounded-full px-4 py-2 text-sm">
            {dict.hub.submitFree}
          </Link>
          <Link href={`${p}/sponsor`} className="btn-primary rounded-full px-4 py-2 text-sm">
            {dict.hub.seeSponsorSlots}
          </Link>
        </div>
      </section>

      <AdSenseUnit slotKey="hub" suppressed={Boolean(categorySponsor)} locale={locale} />

      <section className="flex scroll-mt-20 flex-col gap-4">
        <SectionHeader title={dict.hub.otherHubs} />
        <HubNav locale={locale} active={hub.slug} compact />
      </section>
    </div>
  );
}
