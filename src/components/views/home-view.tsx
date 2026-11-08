import Link from "next/link";
import FadeContent from "@/components/FadeContent";
import { FacetDirectory } from "@/components/facet-directory";
import { FirstScreenPicks } from "@/components/sponsored-blocks";
import { HubNav } from "@/components/hub-nav";
import { ToolCard } from "@/components/tool-card";
import {
  applyFilters,
  facets,
  filterHref,
  toggleHref,
  tools,
  type FacetKey,
  type FilterState,
} from "@/lib/catalog";
import { vl } from "@/lib/labels";
import { siteConfig } from "@/config/site";
import { JsonLd, itemListSchema } from "@/lib/structured-data";
import type { Locale } from "@/lib/types";

const shortKeys = ["control", "autonomy", "free"] as const satisfies readonly FacetKey[];

const questions: Record<(typeof shortKeys)[number], { en: string; zh: string }> = {
  control: { en: "How should the agent drive it?", zh: "Agent 怎么驱动它？" },
  autonomy: { en: "How much should it decide?", zh: "它自己决定多少？" },
  free: { en: "Need a free tier the vendor states?", zh: "需要官网写明的免费档？" },
};

function catalogHref(basePath: string, state: FilterState) {
  const href = filterHref(basePath, state);
  return href.includes("?") ? `${href}&catalog=1` : `${basePath}?catalog=1`;
}

export function HomeView({
  locale,
  state,
  showCatalog = false,
}: {
  locale: Locale;
  state: FilterState;
  showCatalog?: boolean;
}) {
  const zh = locale === "zh";
  const p = zh ? "/zh" : "";
  const basePath = zh ? "/zh" : "/";
  const shortKeySet = new Set<FacetKey>(shortKeys);
  const otherActive = facets.some((facet) => !shortKeySet.has(facet.key) && (state[facet.key]?.length ?? 0) > 0);
  const shortActive = shortKeys.some((key) => (state[key]?.length ?? 0) > 0);
  const catalogOpen = showCatalog || Boolean(state.q) || otherActive;
  const matches = applyFilters(tools, state);
  const preview = shortActive && !catalogOpen ? matches.slice(0, 6) : [];

  return (
    <div className="mx-auto flex min-w-0 max-w-content flex-col gap-16 px-4 py-10 [&>*]:min-w-0">
      <JsonLd
        data={itemListSchema(
          zh ? "AI Agent 视频剪辑工具" : "AI agent video editing tools",
          zh ? "/zh" : "/",
          tools.map((tool) => ({ name: tool.name, path: `${p}/tools/${tool.slug}` })),
        )}
      />

      <FadeContent trigger="mount" duration={0.45} initialOpacity={0.84} blur={false} ease="power2.out" className="min-w-0">
      <section className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(18rem,0.75fr)]">
        <div className="flex min-w-0 max-w-[44rem] flex-col gap-6">
          <h1 className="h1">
            {zh ? "AI Agent 视频剪辑工具目录，每项都有官网证据。" : "A directory of AI agent video editing tools, with receipts."}
          </h1>
          <p className="max-w-[40rem] text-xl leading-relaxed text-foreground/90">
            {zh
              ? "对话式剪辑、Premiere/达芬奇/剪映 MCP、剪辑 API、自动粗剪、字幕与切片。没确认的字段就留空。"
              : "Chat editors, MCP servers for Premiere, Resolve and CapCut, editing APIs, auto rough cut, captions and clipping. If the vendor's page doesn't say it, we leave it blank."}
          </p>
          <p className="text-lg text-muted-foreground">
            {zh
              ? `核验日期 ${siteConfig.verifiedOn}。目录收录 ${tools.length} 个工具。`
              : `Verified ${siteConfig.verifiedOn}. ${tools.length} tools in the directory.`}
          </p>
          <div className="flex flex-wrap gap-3">
            <a href="#hubs" className="btn-primary">{zh ? "选一个分类" : "Pick a hub"}</a>
            <a href="#questions" className="btn-secondary">{zh ? "回答三个问题" : "Answer three questions"}</a>
          </div>
        </div>
        <figure className="film-frame min-h-0 gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={zh ? "/how-to-zh.webp" : "/how-to.webp"}
            width={640}
            height={400}
            alt={zh ? "FrameStack 使用演示：选择分类、勾选 MCP 筛选、打开工具页查看证据" : "FrameStack walkthrough: open a hub, tick the MCP filter, open a tool page with evidence"}
            className="aspect-[16/10] w-full rounded-sm object-cover"
          />
          <figcaption className="text-lg leading-snug text-muted-foreground">
            {zh ? "选分类，或回答三个问题。完整目录收在页面下方。" : "Pick a hub, or answer three questions. The full catalog stays folded below."}
          </figcaption>
        </figure>
      </section>
      </FadeContent>

      <section id="hubs" className="flex scroll-mt-28 flex-col gap-4">
        <div className="flex max-w-2xl flex-col gap-2">
          <h2 className="h2">{zh ? "选一个分类" : "Pick a hub"}</h2>
          <p className="text-lg leading-relaxed text-muted-foreground">
            {zh ? "每个分类有简答、对比表和常见问题。" : "Each hub opens with a short answer, a comparison table and an FAQ."}
          </p>
        </div>
        <HubNav locale={locale} filmstrip />
      </section>

      <section id="questions" className="flex scroll-mt-24 flex-col gap-5">
        <div className="flex max-w-2xl flex-col gap-2">
          <h2 className="h2">{zh ? "或者回答三个问题" : "Or answer three questions"}</h2>
          <p className="text-lg leading-relaxed text-muted-foreground">
            {zh
              ? "控制方式、自主程度、免费档。带 ✓ 的选项已逐项对照官网。"
              : "Control surface, autonomy, and free tier. Checked values quote the vendor page."}
          </p>
        </div>
        <div className="flex flex-col gap-5">
          {shortKeys.map((key) => {
            const facet = facets.find((item) => item.key === key);
            if (!facet) return null;
            return (
              <fieldset key={key} className="flex min-w-0 flex-col gap-2">
                <legend className="mb-2 text-lg font-semibold">{questions[key][locale]}</legend>
                <div className="flex flex-wrap gap-2">
                  {facet.values.map((value) => {
                    const selected = state[key]?.includes(value) ?? false;
                    const label = key === "free" ? (zh ? "有免费档" : "Has free tier") : vl(value, locale);
                    return (
                      <Link
                        key={value}
                        href={toggleHref(basePath, state, key, value)}
                        rel="nofollow"
                        scroll={false}
                        aria-pressed={selected}
                        className={selected ? "facet-chip border-primary bg-primary/15 text-foreground" : "facet-chip border-border bg-card text-muted-foreground hover:border-primary/70 hover:text-foreground"}
                      >
                        {selected ? <span aria-hidden>✓</span> : null}
                        {label}
                      </Link>
                    );
                  })}
                </div>
              </fieldset>
            );
          })}
        </div>
        {shortActive ? (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-lg text-muted-foreground">
                <span className="font-heading text-2xl font-semibold text-foreground tabular-nums">{matches.length}</span>
                {zh ? " 个工具符合这些回答" : matches.length === 1 ? " tool matches these answers" : " tools match these answers"}
              </p>
              <Link href={filterHref(basePath, {})} className="text-base text-primary underline underline-offset-2">
                {zh ? "清除回答" : "Clear answers"}
              </Link>
            </div>
            {preview.length ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {preview.map((tool) => (
                  <ToolCard key={tool.slug} tool={tool} locale={locale} spotlight />
                ))}
              </div>
            ) : (
              <p className="rounded-md border border-dashed border-border p-5 text-base text-muted-foreground">
                {zh ? "没有工具同时满足这些回答。去掉一个条件再试。" : "No tools match these answers. Remove one to widen the set."}
              </p>
            )}
            {matches.length > preview.length ? (
              <a href={catalogHref(basePath, state)} className="text-base font-semibold text-primary underline underline-offset-2">
                {zh ? `在目录中查看全部 ${matches.length} 个` : `See all ${matches.length} in the catalog`}
              </a>
            ) : null}
          </div>
        ) : null}
      </section>

      <FirstScreenPicks locale={locale} />

      <details id="tools" className="panel scroll-mt-24 p-4 sm:p-5" {...(catalogOpen ? { open: true } : {})}>
        <summary className="catalog-toggle font-heading text-xl font-semibold">
          {shortActive || otherActive || state.q
            ? zh
              ? `浏览全部 ${matches.length} 个匹配`
              : `Browse all ${matches.length} matches`
            : zh
              ? `浏览全部 ${tools.length} 个工具`
              : `Browse all ${tools.length} tools`}
        </summary>
        <div className="mt-5 min-w-0">
          <FacetDirectory list={tools} state={state} basePath={basePath} locale={locale} />
        </div>
      </details>

      <section className="flex flex-col items-start justify-between gap-4 border-t border-border pt-8 sm:flex-row sm:items-center">
        <div className="flex max-w-xl flex-col gap-1">
          <h2 className="font-heading text-2xl font-semibold">{zh ? "收录你的工具" : "List your tool"}</h2>
          <p className="text-lg text-muted-foreground">
            {zh ? "免费提交工具，所有属性按官网证据审核。" : "Submit your tool for free. Every attribute is reviewed against official sources."}
          </p>
        </div>
        <Link href={zh ? "/zh/submit" : "/submit"} className="btn-secondary">
          {zh ? "提交收录" : "Submit a listing"}
        </Link>
      </section>
    </div>
  );
}
