import Link from "next/link";
import { Crumbs } from "@/components/crumbs";
import { DirectoryBrowser } from "@/components/directory-browser";
import { Faq1 } from "@/components/blocks/faq-1";
import { siteConfig } from "@/config/site";
import { facets, hubs, tools, toCompact, toolsInHub } from "@/lib/catalog";
import { toolsIndexPageFaq } from "@/lib/page-faq";
import { activeFeaturedSponsors } from "@/lib/sponsors";
import { breadcrumbSchema, faqSchema, itemListSchema, JsonLd } from "@/lib/structured-data";
import type { Locale } from "@/lib/types";

/** /tools and /zh/tools: static page, client-side URL filters, plus a crawlable A–Z index. */
export function ToolsIndexView({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const p = zh ? "/zh" : "";
  const basePath = `${p}/tools`;
  const sorted = tools.toSorted((a, b) => a.name.localeCompare(b.name));
  const items = tools.map((t) => toCompact(t, locale));
  const mcp = tools.filter((t) => t.controlSurface.includes("mcp")).length;
  const api = tools.filter((t) => t.controlSurface.includes("api")).length;
  const free = tools.filter((t) => t.freeTier === true).length;
  const faq = toolsIndexPageFaq(locale);
  const sidebarSponsor = activeFeaturedSponsors()[0] ?? null;
  return (
    <div className="mx-auto flex min-w-0 max-w-content flex-col gap-6 px-4 py-6">
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: zh ? "目录" : "Directory", path: zh ? "/zh" : "/" },
            { name: zh ? "工具" : "Tools", path: basePath },
          ]),
          itemListSchema(zh ? "AI Agent 剪辑工具目录" : "AI agent video editing tools", basePath, sorted.map((t) => ({ name: t.name, path: `${p}/tools/${t.slug}` }))),
          faqSchema(faq),
        ]}
      />
      <Crumbs items={[{ name: zh ? "目录" : "Directory", href: zh ? "/zh" : "/" }, { name: zh ? "工具" : "Tools" }]} />

      <header className="flex flex-col gap-4 rounded-2xl border border-border/60 bg-surface-1 px-5 py-5 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-3xl space-y-1.5">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-primary">
              {zh ? `核验日期 ${siteConfig.verifiedOn}` : `Verified ${siteConfig.verifiedOn}`}
            </p>
            <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
              {zh ? "全部工具" : "Tools"}
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              {zh
                ? `${tools.length} 个 AI Agent 视频剪辑工具。每个属性都来自厂商官网的证据片段。用筛选缩小范围，或切换到表格逐项对比。`
                : `${tools.length} AI agent video editing tools. Every attribute comes from an evidence snippet on the vendor's own page. Filter down, or switch to the table to compare field by field.`}
            </p>
          </div>
          <dl className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border/50 pt-3 font-mono text-xs sm:border-t-0 sm:pt-0">
            <div><dd className="text-lg font-semibold text-foreground tabular-nums">{tools.length}</dd><dt className="text-muted-foreground">{zh ? "收录工具" : "Tools listed"}</dt></div>
            <div><dd className="text-lg font-semibold text-info-control tabular-nums">{mcp}</dd><dt className="text-muted-foreground">{zh ? "支持 MCP" : "MCP servers"}</dt></div>
            <div><dd className="text-lg font-semibold text-info-autonomy tabular-nums">{api}</dd><dt className="text-muted-foreground">{zh ? "提供 API" : "Editing APIs"}</dt></div>
            <div><dd className="text-lg font-semibold text-info-price tabular-nums">{free}</dd><dt className="text-muted-foreground">{zh ? "确认免费档" : "Free tier confirmed"}</dt></div>
          </dl>
        </div>

        <nav aria-label={zh ? "从任务出发" : "Start from the job"} className="flex flex-col gap-2 border-t border-border/50 pt-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              {zh ? "从任务出发" : "Start from the job"}
            </span>
            <span className="text-xs text-muted-foreground">
              {zh ? "分类按你要做的工作归组。下面是全部工具，可筛选。" : "Hubs group tools by the work you are doing. Every listing is below, filterable."}
            </span>
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {hubs.map((h) => (
              <Link
                key={h.slug}
                href={`${p}/category/${h.slug}`}
                className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-background/50 px-3 text-xs font-medium text-foreground/85 transition-colors hover:border-primary/60 hover:text-foreground"
              >
                <span>{zh ? h.titleZh : h.title}</span>
                <span className="font-mono text-[11px] text-muted-foreground">{toolsInHub(h.slug).length}</span>
              </Link>
            ))}
          </div>
        </nav>
      </header>

      <section id="directory" aria-labelledby="directory-title" className="flex scroll-mt-24 flex-col gap-4">
        <h2 id="directory-title" className="sr-only">{zh ? "筛选目录" : "Filter the directory"}</h2>
        <DirectoryBrowser items={items} facets={facets} basePath={basePath} locale={locale} sidebarSponsor={sidebarSponsor} />
      </section>
      <section aria-labelledby="az-title" className="flex flex-col gap-3 border-t border-border/60 pt-8">
        <h2 id="az-title" className="font-heading text-xl font-semibold">{zh ? "A–Z 全部工具" : "Every listing, A to Z"}</h2>
        <ul className="columns-2 gap-6 text-base sm:columns-3 lg:columns-4">
          {sorted.map((t) => (
            <li key={t.slug} className="break-inside-avoid py-1">
              <Link href={`${p}/tools/${t.slug}`} className="text-muted-foreground hover:text-primary">
                {t.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <Faq1 id="faq" title={zh ? "常见问题" : "FAQ"} items={faq} />
    </div>
  );
}
