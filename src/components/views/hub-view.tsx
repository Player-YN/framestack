import Link from "next/link";
import { CheckCircle2, FileSearch, Layers } from "lucide-react";
import { AdSenseUnit } from "@/components/adsense-unit";
import { AttrBadge, NotVerified } from "@/components/attr-badge";
import { Crumbs } from "@/components/crumbs";
import { DirectoryBrowser } from "@/components/directory-browser";
import { Faq1 } from "@/components/blocks/faq-1";
import { Hero20 } from "@/components/blocks/hero-20";
import { HubNav } from "@/components/hub-nav";
import { SectionHeader } from "@/components/section-header";
import { SponsorCard } from "@/components/sponsor-card";
import { compareSlug, curatedComparePairs, facets, getTool, hasEvidence, toCompact, toolsInHub } from "@/lib/catalog";
import { activeCategorySponsor } from "@/lib/sponsors";
import { breadcrumbSchema, faqSchema, itemListSchema, JsonLd } from "@/lib/structured-data";
import type { Hub, Locale } from "@/lib/types";

export function HubView({ hub, locale }: { hub: Hub; locale: Locale }) {
  const zh = locale === "zh";
  const p = zh ? "/zh" : "";
  const list = toolsInHub(hub.slug);
  const title = zh ? hub.titleZh : hub.title;
  const top = list.slice(0, 3).map((t) => t.name);
  const mcp = list.filter((t) => t.controlSurface.includes("mcp")).length;
  const api = list.filter((t) => t.controlSurface.includes("api")).length;
  const free = list.filter((t) => t.freeTier === true).length;
  const nle = list.filter((t) => t.exports.some((e) => ["xml-premiere", "fcpxml", "edl", "xml", "premiere", "resolve", "fcp"].includes(e))).length;
  const answer = zh
    ? `简答：本分类共 ${list.length} 个工具，官网证据最充分的是 ${top.join("、")}。其中 ${mcp} 个支持 MCP、${api} 个提供 API、${nle} 个可导出到专业剪辑软件、${free} 个确认有免费档。`
    : `Short answer: Of the ${list.length} tools in this hub, ${top.join(", ")} have the most evidence-backed attributes. ${mcp} expose an MCP server, ${api} an API, ${nle} export a timeline to a pro NLE, and ${free} confirm a free tier on their pricing page.`;
  const faq = hub.faq.map((f) => ({ q: zh ? f.qZh : f.q, a: zh ? f.aZh : f.a }));
  const path = `${p}/category/${hub.slug}`;
  const hubSlugs = new Set(list.map((t) => t.slug));
  const hubComparisons = curatedComparePairs
    .filter((pair) => hubSlugs.has(pair.a) || hubSlugs.has(pair.b))
    .slice(0, 6);
  const categorySponsor = activeCategorySponsor(hub.slug) ?? null;
  return (
    <div className="mx-auto flex min-w-0 max-w-content flex-col gap-12 px-4 py-8">
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: zh ? "目录" : "Directory", path: zh ? "/zh" : "/" },
            { name: title, path },
          ]),
          itemListSchema(title, path, list.map((t) => ({ name: t.name, path: `${p}/tools/${t.slug}` }))),
          faqSchema(faq),
        ]}
      />
      <Crumbs items={[{ name: zh ? "目录" : "Directory", href: zh ? "/zh" : "/" }, { name: title }]} />
      <Hero20
        eyebrow={`${zh ? hub.keywordZh : hub.keyword} · ${list.length} ${zh ? "个工具" : "tools"}`}
        title={title}
        description={<p>{zh ? hub.introZh : hub.intro}</p>}
        actions={
          <>
            <a href="#compare" className="btn-primary rounded-full">{zh ? "看对比表" : "See comparison"} ↓</a>
            <a href="#filter" className="btn-secondary rounded-full">{zh ? "筛选本分类" : "Filter this hub"}</a>
          </>
        }
        aside={
          <div className="rounded-2xl border border-primary/40 bg-background/60 p-5">
            <p className="meta mb-2 text-primary">{zh ? "简答" : "Short answer"}</p>
            <p className="text-base leading-relaxed">{answer.replace(/^(Short answer: |简答：)/, "")}</p>
          </div>
        }
        metrics={[
          { value: list.length, label: zh ? "工具" : "Tools" },
          { value: mcp, label: "MCP" },
          { value: api, label: "API" },
          { value: free, label: zh ? "确认免费档" : "Free tier confirmed" },
        ]}
      />

      {/* C1: Category Hub exclusive sponsor placement */}
      <SponsorCard
        variant="banner"
        sponsor={categorySponsor}
        locale={locale}
        slotLabel={`category:${hub.slug}`}
        houseCta={{
          badge: zh ? "本分类独占赞助位" : "Exclusive Category Sponsor",
          priceTag: "$89 / 30d",
          title: zh ? `独占「${title}」顶部曝光位（屏蔽本页展示广告）` : `Own the exclusive top banner on ${title}`,
          body: zh
            ? "同步覆盖本分类 A vs B 对比页与竞品替代方案页。固定 30 天一次性买断，绝不自动续费。"
            : "Includes matching /compare and /alternatives placements for 30 days (one-time pass, zero auto-renew).",
          ctaLabel: zh ? "预订分类赞助 ($89)" : "Sponsor this hub ($89)",
          href: `${p}/sponsor#category-sponsor`,
        }}
      />

      <section aria-label={zh ? "选型核验清单" : "Evaluation checklist"} className="grid gap-3 md:grid-cols-3">
        <div className="panel flex items-start gap-3 rounded-2xl p-4">
          <FileSearch className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
          <div className="space-y-1 text-sm">
            <p className="font-semibold text-foreground">{zh ? "1. 先看控制方式 ✓" : "1. Check control surface ✓"}</p>
            <p className="text-muted-foreground">
              {zh
                ? "确认是 MCP、API、CLI 还是对话界面，悬停 ✓ 标签可直读厂商官网原文。"
                : "Confirm MCP, API, CLI, or chat control first. Hover any ✓ badge to read the vendor-page quote."}
            </p>
          </div>
        </div>
        <div className="panel flex items-start gap-3 rounded-2xl p-4">
          <Layers className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
          <div className="space-y-1 text-sm">
            <p className="font-semibold text-foreground">{zh ? "2. 确认导出与交接" : "2. Verify export handoff"}</p>
            <p className="text-muted-foreground">
              {zh
                ? "需要进 Premiere / 达芬奇精修的团队，请重点看 XML / FCPXML / EDL 核验标记。"
                : "If editors finish cuts in Premiere or Resolve, check verified XML, FCPXML, or EDL timeline exports."}
            </p>
          </div>
        </div>
        <div className="panel flex items-start gap-3 rounded-2xl p-4">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-info-verified" aria-hidden />
          <div className="space-y-1 text-sm">
            <p className="font-semibold text-foreground">{zh ? "3. 核对免费档与官网" : "3. Confirm free tier & docs"}</p>
            <p className="text-muted-foreground">
              {zh
                ? "未标注处代表官网未明示，点击任意工具名可查看完整证据片段与官方价格页。"
                : "Blanks mean the vendor page did not state it publicly. Open any tool for full receipts and pricing links."}
            </p>
          </div>
        </div>
      </section>

      <section className="flex scroll-mt-20 flex-col gap-4">
        <SectionHeader id="compare" title={zh ? "对比表" : "Comparison table"} desc={zh ? "✓ 表示该值在厂商官网上有原文证据（电脑悬停查看；手机长按查看）。" : "✓ = quoted on the vendor's own page (hover on desktop, long-press on mobile)."} />
        <div className="overflow-x-auto rounded-3xl border border-border/70 bg-card">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-surface-2 font-mono text-sm uppercase tracking-widest text-muted-foreground">
              <tr>
                <th className="p-3">{zh ? "工具" : "Tool"}</th>
                <th className="p-3">{zh ? "控制方式" : "Control surface"}</th>
                <th className="p-3">{zh ? "自主程度" : "Autonomy"}</th>
                <th className="p-3">{zh ? "导出" : "Exports"}</th>
                <th className="p-3">{zh ? "免费档" : "Free tier"}</th>
              </tr>
            </thead>
            <tbody>
              {list.map((t) => (
                <tr key={t.slug} className="border-t border-border align-top">
                  <td className="p-3 font-heading text-[15px] font-semibold">
                    <Link href={`${p}/tools/${t.slug}`} className="hover:text-primary">{t.name}</Link>
                  </td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-1">
                      {t.controlSurface.length ? t.controlSurface.map((v) => <AttrBadge key={v} value={v} locale={locale} kind="control" evidence={hasEvidence(t, "controlSurface", v)} />) : <NotVerified locale={locale} />}
                    </div>
                  </td>
                  <td className="p-3">{t.autonomy ? <AttrBadge value={t.autonomy} locale={locale} kind="autonomy" evidence={hasEvidence(t, "autonomy")} /> : <NotVerified locale={locale} />}</td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-1">
                      {t.exports.length ? t.exports.map((v) => <AttrBadge key={v} value={v} locale={locale} kind="export" evidence={hasEvidence(t, "exports", v)} />) : <NotVerified locale={locale} />}
                    </div>
                  </td>
                  <td className="p-3">{t.freeTier === true ? <AttrBadge value={zh ? "有" : "Yes"} raw locale={locale} kind="price" evidence={hasEvidence(t, "freeTier")} /> : <NotVerified locale={locale} />}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="flex scroll-mt-20 flex-col gap-4">
        <SectionHeader id="filter" title={zh ? "筛选本分类" : "Filter this hub"} />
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
          <SectionHeader
            title={zh ? "本分类热门对比" : "Popular comparisons in this hub"}
            desc={zh ? "并排对照官网核验字段（详情页为英文）。" : "Side-by-side verified attribute comparisons for top tools in this category."}
          />
          <div className="flex flex-wrap gap-2">
            {hubComparisons.map((pair) => {
              const ta = getTool(pair.a);
              const tb = getTool(pair.b);
              if (!ta || !tb) return null;
              return (
                <Link
                  key={compareSlug(pair.a, pair.b)}
                  href={`/compare/${compareSlug(pair.a, pair.b)}`}
                  hrefLang={zh ? "en" : undefined}
                  className="btn-secondary rounded-full text-sm"
                >
                  {ta.name} vs {tb.name}
                  {zh ? <span className="ml-1 font-mono text-[10px] text-muted-foreground">EN</span> : null}
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}

      <Faq1
        id="faq"
        title={zh ? "常见问题" : "FAQ"}
        description={zh ? `关于「${title}」，每个回答都以厂商官网为准。` : `About ${title.toLowerCase()}. Every answer is grounded in vendor pages.`}
        items={faq}
      />

      <section className="panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 text-sm">
        <div className="max-w-xl space-y-1">
          <p className="font-heading text-base font-semibold text-foreground">
            {zh ? `你的产品属于「${title}」吗？` : `Building a tool in ${title}?`}
          </p>
          <p className="text-muted-foreground">
            {zh
              ? "免费提交官网与文档以获得逐项核验收录，或了解明确标注 Sponsored 的首页赞助版位。"
              : "Submit your official site for free evidence-backed verification, or inquire about clearly labeled homepage sponsor slots."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`${p}/submit`} className="btn-secondary rounded-full px-4 py-2 text-sm">
            {zh ? "免费提交收录" : "Submit for free"}
          </Link>
          <Link href={`${p}/sponsor`} className="btn-primary rounded-full px-4 py-2 text-sm">
            {zh ? "查看赞助位" : "See sponsor slots"}
          </Link>
        </div>
      </section>

      {/* C4: Conditional lower-fold AdSense unit — suppressed whenever category sponsor is active */}
      <AdSenseUnit slotKey="hub" suppressed={Boolean(categorySponsor)} locale={locale} />

      <section className="flex scroll-mt-20 flex-col gap-4">
        <SectionHeader title={zh ? "其他分类" : "Other hubs"} />
        <HubNav locale={locale} active={hub.slug} compact />
      </section>
    </div>
  );
}
