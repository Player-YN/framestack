import Link from "next/link";
import { KindDot, Legend, type InfoKind } from "@/components/attr-badge";
import { ToolCard } from "@/components/tool-card";
import {
  activeCount,
  applyFilters,
  facetCount,
  facets,
  filterHref,
  toggleHref,
  type FilterState,
} from "@/lib/catalog";
import { fl, vl } from "@/lib/labels";
import type { Locale, Tool } from "@/lib/types";
import { cn } from "@/lib/utils";

const facetTitle: Record<string, { en: string; zh: string }> = {
  control: { en: "Control surface", zh: "控制方式" },
  autonomy: { en: "Autonomy", zh: "自主程度" },
  ops: { en: "Edit ops", zh: "剪辑能力" },
  export: { en: "Export formats", zh: "导出" },
  hosting: { en: "Hosting", zh: "部署方式" },
  pricing: { en: "Pricing model", zh: "计费模式" },
  free: { en: "Free tier", zh: "免费档" },
  oss: { en: "Open source", zh: "开源" },
};

const facetKind: Record<string, InfoKind> = {
  control: "control",
  autonomy: "autonomy",
  ops: "ops",
  export: "export",
  hosting: "cat",
  pricing: "price",
  free: "price",
  oss: "cat",
};

const selectedClass: Record<InfoKind, string> = {
  control: "border-info-control bg-info-control/20 text-info-control",
  autonomy: "border-info-autonomy bg-info-autonomy/20 text-info-autonomy",
  export: "border-info-export bg-info-export/20 text-info-export",
  price: "border-info-price bg-info-price/20 text-info-price",
  ops: "border-[hsl(34_24%_77%)] bg-[hsl(34_24%_77%/0.15)] text-[hsl(34_30%_88%)]",
  cat: "border-border bg-surface-3 text-foreground",
};

function FacetGroups({ list, state, basePath, locale }: { list: Tool[]; state: FilterState; basePath: string; locale: Locale }) {
  const zh = locale === "zh";
  return (
    <div className="flex flex-col gap-3">
      {facets.map((facet) => (
        <fieldset key={facet.key} className="panel-inset flex flex-col gap-2 p-2.5">
          <legend className="sr-only">{facetTitle[facet.key][locale]}</legend>
          <p aria-hidden className="flex items-center gap-1.5 text-base font-semibold text-foreground">
            <KindDot kind={facetKind[facet.key]} />
            {facetTitle[facet.key][locale]}
            {facet.verified ? <span className="ml-auto font-mono text-sm font-normal text-info-verified" title={zh ? "逐项官网核验" : "Checked value by value on official pages"}>✓ {zh ? "核验" : "verified"}</span> : null}
          </p>
          <div className="flex flex-wrap gap-1" role="group" aria-label={facetTitle[facet.key][locale]}>
            {facet.values.map((value) => {
              const selected = state[facet.key]?.includes(value) ?? false;
              const count = facetCount(list, state, facet, value);
              const label = facet.key === "free" ? (zh ? "有免费档" : "Has free tier") : facet.key === "oss" ? (zh ? "开源" : "Open source") : vl(value, locale);
              return (
                <Link
                  key={value}
                  href={toggleHref(basePath, state, facet.key, value)}
                  rel="nofollow"
                  scroll={false}
                  aria-pressed={selected}
                  className={cn(
                    "facet-chip",
                    selected ? selectedClass[facetKind[facet.key]] : "border-border bg-background/40 text-muted-foreground hover:border-primary/60 hover:text-foreground",
                    count === 0 && !selected && "pointer-events-none opacity-30"
                  )}
                >
                  {selected ? <span aria-hidden>✓</span> : null}
                  {label} <span className={cn("tabular-nums", selected ? "opacity-80" : "text-zinc-500")}>{count}</span>
                </Link>
              );
            })}
          </div>
        </fieldset>
      ))}
    </div>
  );
}

export function FacetDirectory({
  list,
  state,
  basePath,
  locale,
}: {
  list: Tool[];
  state: FilterState;
  basePath: string;
  locale: Locale;
}) {
  const zh = locale === "zh";
  const results = applyFilters(list, state);
  const active = activeCount(state);
  const facetOnly = active - (state.q ? 1 : 0);
  const hidden = facets.flatMap((f) => (state[f.key]?.length ? [[f.key, state[f.key]!.join(",")]] : []));
  return (
    <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
      <aside className="hidden lg:block">
        <div className="panel sticky top-20 flex max-h-[calc(100vh-6rem)] flex-col gap-3 overflow-y-auto p-3">
          <div className="flex items-center justify-between px-1">
            <p className="h3">{zh ? "筛选" : "Filters"}</p>
            {active ? (
              <Link href={filterHref(basePath, {})} scroll={false} className="text-base text-primary hover:underline">
                {zh ? "清除" : "Clear"} ({active})
              </Link>
            ) : null}
          </div>
          <FacetGroups list={list} state={state} basePath={basePath} locale={locale} />
        </div>
      </aside>
      <div className="flex min-w-0 flex-col gap-4">
        <form action={basePath} method="get" className="flex gap-2" role="search">
          {hidden.map(([k, v]) => (
            <input key={k} type="hidden" name={k} value={v} />
          ))}
          <input
            name="q"
            defaultValue={state.q ?? ""}
            placeholder={zh ? "搜索工具或能力（如 captions、MCP）" : "Search tools or ops (e.g. captions, MCP)"}
            className="h-11 min-w-0 flex-1 rounded-md border border-border bg-surface-1 px-3 text-base focus:border-primary focus:outline-none"
          />
          <button type="submit" className="btn-secondary h-11">
            {zh ? "搜索" : "Search"}
          </button>
        </form>
        <details className="panel p-3 lg:hidden" open={active > 0}>
          <summary className="cursor-pointer font-heading text-lg font-semibold">
            {zh ? "筛选" : "Filters"} {active ? `(${active})` : ""}
          </summary>
          <div className="mt-3">
            <FacetGroups list={list} state={state} basePath={basePath} locale={locale} />
          </div>
        </details>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-base" aria-live="polite">
            <span className="font-heading text-2xl font-semibold tabular-nums">{results.length}</span>
            <span className="text-muted-foreground"> / {list.length} {zh ? "个工具" : "tools"}</span>
          </p>
          <Legend locale={locale} />
          {active ? (
            <Link href={filterHref(basePath, {})} className="text-base text-primary hover:underline">
              {zh ? "清除筛选" : "Clear filters"}
            </Link>
          ) : null}
        </div>
        {results.length ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {results.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} locale={locale} />
            ))}
          </div>
        ) : (
          <p className="rounded-lg border border-dashed border-border p-6 text-base text-muted-foreground">
            {facetOnly
              ? (zh ? "没有工具同时满足这些条件。试试去掉一个筛选。" : "No tools match these filters. Remove a filter to widen the results.")
              : state.q
                ? (zh ? `没有工具匹配「${state.q}」。试试别的关键词，或浏览分类。` : `No tools match “${state.q}”. Try another keyword, or browse the hubs.`)
                : (zh ? "没有工具可显示。" : "No tools match.")}
          </p>
        )}
        <p className="text-base leading-relaxed text-muted-foreground">
          {zh
            ? `带 ✓ 的筛选（${fl("controlSurface", "zh")}、${fl("autonomy", "zh")}、${fl("exports", "zh")}、${fl("freeTier", "zh")}）已逐项对照官网核验；其余来自官网扫描，尚未逐项核验。`
            : "Facets marked ✓ (control surface, autonomy, export formats, free tier) were checked value by value against official pages. The others come from an official-page scan and are not yet checked field by field."}
        </p>
      </div>
    </div>
  );
}
