import Link from "next/link";
import { AttrBadge, NotVerified } from "@/components/attr-badge";
import { Crumbs } from "@/components/crumbs";
import { FacetDirectory } from "@/components/facet-directory";
import { HubNav } from "@/components/hub-nav";
import { SectionHeader } from "@/components/section-header";
import { hasEvidence, toolsInHub, type FilterState } from "@/lib/catalog";
import { breadcrumbSchema, faqSchema, itemListSchema, JsonLd } from "@/lib/structured-data";
import type { Hub, Locale } from "@/lib/types";

export function HubView({ hub, locale, state }: { hub: Hub; locale: Locale; state: FilterState }) {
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
      <header className="flex flex-col gap-5">
        <div className="flex flex-col gap-3">
          <p className="meta text-secondary">{zh ? hub.keywordZh : hub.keyword} · {list.length} {zh ? "个工具" : "tools"}</p>
          <h1 className="h1 max-w-4xl">{title}</h1>
          <p className="max-w-3xl text-base text-muted-foreground sm:text-lg">{zh ? hub.introZh : hub.intro}</p>
        </div>
        <div className="panel max-w-4xl border-l-4 border-l-primary p-4">
          <p className="meta mb-1 text-primary">{zh ? "简答" : "Short answer"}</p>
          <p className="text-base leading-relaxed">{answer.replace(/^(Short answer: |简答：)/, "")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href="#compare" className="btn-primary">{zh ? "看对比表" : "See comparison"} ↓</a>
          <a href="#filter" className="btn-secondary">{zh ? "筛选本分类" : "Filter this hub"}</a>
        </div>
      </header>

      <section className="flex scroll-mt-20 flex-col gap-4">
        <SectionHeader id="compare" title={zh ? "对比表" : "Comparison table"} desc={zh ? "✓ 表示该值在厂商官网上有原文证据（电脑悬停查看；手机长按查看）。" : "✓ = quoted on the vendor's own page (hover on desktop, long-press on mobile)."} />
        <div className="panel overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-surface-2 font-mono text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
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
        <FacetDirectory list={list} state={state} basePath={path} locale={locale} />
      </section>

      <section className="flex scroll-mt-20 flex-col gap-4">
        <SectionHeader title={zh ? "常见问题" : "FAQ"} />
        <div className="flex flex-col gap-2">
          {faq.map((f) => (
            <details key={f.q} className="panel group p-4 open:border-primary/50">
              <summary className="h3 cursor-pointer list-none marker:hidden"><span className="mr-2 text-primary group-open:rotate-90 inline-block transition-transform">›</span>{f.q}</summary>
              <p className="mt-2 pl-5 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="flex scroll-mt-20 flex-col gap-4">
        <SectionHeader title={zh ? "其他分类" : "Other hubs"} />
        <HubNav locale={locale} active={hub.slug} compact />
      </section>
    </div>
  );
}
