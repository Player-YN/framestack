import Link from "next/link";
import { Crumbs } from "@/components/crumbs";
import { DirectoryBrowser } from "@/components/directory-browser";
import { Faq1 } from "@/components/blocks/faq-1";
import { Hero20 } from "@/components/blocks/hero-20";
import { JobEntry } from "@/components/job-entry";
import { siteConfig } from "@/config/site";
import { facets, tools, toCompact } from "@/lib/catalog";
import { toolsIndexPageFaq } from "@/lib/page-faq";
import { breadcrumbSchema, faqSchema, itemListSchema, JsonLd } from "@/lib/structured-data";
import type { Locale } from "@/lib/types";

/** /tools and /zh/tools: static page, client-side URL filters, plus a crawlable A–Z index. */
export function ToolsIndexView({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const p = zh ? "/zh" : "";
  const basePath = `${p}/tools`;
  const sorted = [...tools].sort((a, b) => a.name.localeCompare(b.name));
  const items = tools.map((t) => toCompact(t, locale));
  const mcp = tools.filter((t) => t.controlSurface.includes("mcp")).length;
  const api = tools.filter((t) => t.controlSurface.includes("api")).length;
  const free = tools.filter((t) => t.freeTier === true).length;
  const faq = toolsIndexPageFaq(locale);
  return (
    <div className="mx-auto flex min-w-0 max-w-content flex-col gap-10 px-4 py-8">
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
      <Hero20
        eyebrow={zh ? `核验日期 ${siteConfig.verifiedOn}` : `Verified ${siteConfig.verifiedOn}`}
        title={zh ? "全部工具" : "Tools"}
        description={
          <p>
            {zh
              ? `${tools.length} 个 AI Agent 视频剪辑工具。每个属性都来自厂商官网的证据片段。用筛选缩小范围，或切换到表格逐项对比。`
              : `${tools.length} AI agent video editing tools. Every attribute comes from an evidence snippet on the vendor's own page. Filter down, or switch to the table to compare field by field.`}
          </p>
        }
        metrics={[
          { value: tools.length, label: zh ? "收录工具" : "Tools listed" },
          { value: mcp, label: zh ? "支持 MCP" : "MCP servers" },
          { value: api, label: zh ? "提供 API" : "Editing APIs" },
          { value: free, label: zh ? "确认免费档" : "Free tier confirmed" },
        ]}
      />
      <JobEntry
        locale={locale}
        title={zh ? "从任务出发" : "Start from the job"}
        desc={zh ? "分类按你要做的工作归组。下面是全部工具，可筛选。" : "Hubs group tools by the work you are doing. Every listing is below, filterable."}
      />
      <section id="directory" aria-labelledby="directory-title" className="flex scroll-mt-24 flex-col gap-4">
        <h2 id="directory-title" className="h2">{zh ? "筛选目录" : "Filter the directory"}</h2>
        <DirectoryBrowser items={items} facets={facets} basePath={basePath} locale={locale} />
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
