"use client";

/**
 * Faceted directory: URL <-> state two-way sync, live counts, Grid/Table toggle, paging.
 * Table view adapts React Bits Pro comparison-8 ("Capability matrix with status chips").
 *
 * The page stays static: the server prerenders the Suspense fallback (unfiltered state),
 * and the live component reads the query string on the client. Navigation uses
 * history.pushState, which Next.js syncs into useSearchParams without a server round trip.
 */
import { Suspense, useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { useSearchParams } from "next/navigation";
import { Check, LayoutGrid, Minus, Rows3, Search, X } from "lucide-react";
import { AdSenseUnit } from "@/components/adsense-unit";
import { AttrBadge, KindDot, Legend, NotVerified, type InfoKind } from "@/components/attr-badge";
import { SponsorCard } from "@/components/sponsor-card";
import { ToolCard } from "@/components/tool-card";
import { outboundLink } from "@/lib/affiliates";
import {
  buildFilterHref,
  canonicalToolsHref,
  countActive,
  countFacet,
  filterList,
  parseFilterParams,
  toggleState,
  type CompactTool,
  type FacetDef,
  type FilterState,
} from "@/lib/filter-core";
import { vl } from "@/lib/labels";
import type { Sponsor } from "@/lib/sponsors";
import type { Locale } from "@/lib/types";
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

type View = "grid" | "table";
type SortMode = "evidence" | "recent" | "name";
type Nav = (href: string) => void;

interface Props {
  items: CompactTool[];
  facets: FacetDef[];
  basePath: string;
  locale: Locale;
  pageSize?: number;
  sidebarSponsor?: Sponsor | null;
  showLowerAd?: boolean;
}

function isPlainClick(e: MouseEvent) {
  return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
}

/** A crawlable-but-nofollow link that becomes a client-side URL update when JS is live. */
function NavLink({ href, nav, className, children, ...rest }: { href: string; nav?: Nav; className?: string; children: React.ReactNode } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  return (
    <a
      href={href}
      rel="nofollow"
      className={className}
      onClick={(e) => {
        if (nav && isPlainClick(e)) {
          e.preventDefault();
          nav(href);
        }
      }}
      {...rest}
    >
      {children}
    </a>
  );
}

function FacetGroups({ items, facets, state, view, basePath, locale, nav }: { items: CompactTool[]; facets: FacetDef[]; state: FilterState; view: View; basePath: string; locale: Locale; nav?: Nav }) {
  const zh = locale === "zh";
  const extra = { view: view === "table" ? "table" : undefined };
  return (
    <div className="flex flex-col gap-3">
      {facets.map((facet) => (
        <fieldset key={facet.key} className="flex flex-col gap-2 rounded-xl border border-border/60 bg-surface-2/60 p-3">
          <legend className="sr-only">{facetTitle[facet.key][locale]}</legend>
          <p aria-hidden className="flex items-center gap-1.5 text-base font-semibold text-foreground">
            <KindDot kind={facetKind[facet.key]} />
            {facetTitle[facet.key][locale]}
            {facet.verified ? (
              <span className="ml-auto font-mono text-sm font-normal text-info-verified" title={zh ? "逐项官网核验" : "Checked value by value on official pages"}>
                ✓ {zh ? "核验" : "verified"}
              </span>
            ) : null}
          </p>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={facetTitle[facet.key][locale]}>
            {facet.values.map((value) => {
              const selected = state[facet.key]?.includes(value) ?? false;
              const count = countFacet(items, state, facets, facet, value);
              const label = facet.key === "free" ? (zh ? "有免费档" : "Has free tier") : facet.key === "oss" ? (zh ? "开源" : "Open source") : vl(value, locale);
              const disabled = count === 0 && !selected;
              return (
                <NavLink
                  key={value}
                  href={buildFilterHref(basePath, toggleState(state, facet.key, value), facets, extra)}
                  nav={nav}
                  aria-pressed={selected}
                  aria-disabled={disabled || undefined}
                  tabIndex={disabled ? -1 : undefined}
                  className={cn(
                    "facet-chip rounded-full",
                    selected ? selectedClass[facetKind[facet.key]] : "border-border/70 bg-background/40 text-muted-foreground hover:border-primary/60 hover:text-foreground",
                    disabled && "pointer-events-none opacity-35",
                  )}
                >
                  {selected ? <span aria-hidden>✓</span> : null}
                  {label} <span className={cn("tabular-nums", selected ? "opacity-80" : "text-muted-foreground/80")}>{count}</span>
                </NavLink>
              );
            })}
          </div>
        </fieldset>
      ))}
    </div>
  );
}

function Status({ on, label }: { on: boolean; label: string }) {
  return on ? (
    <span className="flex items-center gap-2">
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-info-verified/20 text-info-verified">
        <Check className="size-3.5" strokeWidth={2.5} aria-hidden />
      </span>
      <span className="text-sm">{label}</span>
    </span>
  ) : (
    <span className="flex items-center gap-2 text-muted-foreground">
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-dashed border-border text-muted-foreground">
        <Minus className="size-3.5" aria-hidden />
      </span>
      <span className="text-sm">{label}</span>
    </span>
  );
}

function ToolTable({ rows, locale }: { rows: CompactTool[]; locale: Locale }) {
  const zh = locale === "zh";
  const p = zh ? "/zh" : "";
  return (
    <div className="relative overflow-hidden rounded-3xl border border-border/70 bg-card shadow-[0_24px_60px_-40px_rgba(0,0,0,0.9)]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] border-collapse text-left">
          <caption className="sr-only">{zh ? "工具能力矩阵" : "Tool capability matrix"}</caption>
          <thead>
            <tr className="border-b border-border/70 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
              <th scope="col" className="sticky left-0 z-10 bg-card px-5 py-4">{zh ? "工具" : "Tool"}</th>
              <th scope="col" className="px-4 py-4">{zh ? "控制方式" : "Control surface"}</th>
              <th scope="col" className="px-4 py-4">{zh ? "自主程度" : "Autonomy"}</th>
              <th scope="col" className="px-4 py-4">{zh ? "导出" : "Exports"}</th>
              <th scope="col" className="px-4 py-4">{zh ? "免费档" : "Free tier"}</th>
              <th scope="col" className="px-4 py-4">{zh ? "开源" : "Open source"}</th>
              <th scope="col" className="px-4 py-4"><span className="sr-only">{zh ? "官网" : "Official site"}</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((t) => {
              const ev = new Set(t.ev);
              const out = outboundLink(t, "site", "table");
              return (
                <tr key={t.slug} className="border-b border-border/50 align-top last:border-0 hover:bg-surface-2/50">
                  <th scope="row" className="sticky left-0 z-10 bg-card px-5 py-4 font-normal">
                    <a href={`${p}/tools/${t.slug}`} className="font-heading text-base font-semibold hover:text-primary">{t.name}</a>
                    <p className="font-mono text-sm text-muted-foreground">{t.host}</p>
                  </th>
                  <td className="px-4 py-4">
                    <div className="flex max-w-56 flex-wrap gap-1">
                      {t.controlSurface.length ? t.controlSurface.map((v) => <AttrBadge key={v} value={v} locale={locale} kind="control" verified={ev.has(`controlSurface:${v}`)} />) : <NotVerified locale={locale} />}
                    </div>
                  </td>
                  <td className="px-4 py-4">{t.autonomy ? <AttrBadge value={t.autonomy} locale={locale} kind="autonomy" verified={ev.has("autonomy")} /> : <NotVerified locale={locale} />}</td>
                  <td className="px-4 py-4">
                    <div className="flex max-w-60 flex-wrap gap-1 [&_.chip]:whitespace-nowrap">
                      {t.exports.length ? (
                        <>
                          {t.exports.slice(0, 3).map((v) => (
                            <AttrBadge key={v} value={v} locale={locale} kind="export" verified={ev.has(`exports:${v}`)} />
                          ))}
                          {t.exports.length > 3 ? (
                            <span className="chip chip-cat whitespace-nowrap">+{t.exports.length - 3}</span>
                          ) : null}
                        </>
                      ) : (
                        <NotVerified locale={locale} />
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-4"><Status on={t.freeTier === true} label={t.freeTier === true ? (zh ? "有" : "Yes") : zh ? "未核验" : "Not verified"} /></td>
                  <td className="px-4 py-4"><Status on={t.openSource} label={t.openSource ? (t.license ?? (zh ? "是" : "Yes")) : zh ? "否/未声明" : "No / not stated"} /></td>
                  <td className="px-4 py-4">
                    <a href={out.href} target="_blank" rel={out.rel} className="whitespace-nowrap text-sm text-primary underline-offset-2 hover:underline">
                      {zh ? "官网" : "Site"} ↗
                    </a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function DirectoryView({
  items,
  facets,
  basePath,
  locale,
  pageSize,
  sidebarSponsor,
  showLowerAd = true,
  state,
  view,
  page,
  nav,
  onQuery,
}: Props & { pageSize: number; state: FilterState; view: View; page: number; nav?: Nav; onQuery?: (q: string) => void }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  const [sort, setSort] = useState<SortMode>("evidence");
  const filtered = useMemo(() => filterList(items, state, facets), [items, state, facets]);
  const results = useMemo(() => {
    if (sort === "recent") {
      return filtered.toSorted((a, b) => (b.verifiedAt ?? "").localeCompare(a.verifiedAt ?? "") || (b.verifiedCount ?? 0) - (a.verifiedCount ?? 0) || a.name.localeCompare(b.name));
    }
    if (sort === "name") {
      return filtered.toSorted((a, b) => a.name.localeCompare(b.name));
    }
    return filtered;
  }, [filtered, sort]);
  const active = countActive(state, facets);
  const facetOnly = active - (state.q ? 1 : 0);
  const shown = results.slice(0, page * pageSize);
  const viewExtra = (v: View) => ({ view: v === "table" ? "table" : undefined });
  const hidden = facets.flatMap((f) => (state[f.key]?.length ? [[f.key, state[f.key]!.join(",")]] : []));
  const [q, setQ] = useState(state.q ?? "");
  // Re-sync the input when the URL query changes (back/forward, Clear) without an effect.
  const [syncedQ, setSyncedQ] = useState(state.q ?? "");
  if ((state.q ?? "") !== syncedQ) {
    setSyncedQ(state.q ?? "");
    setQ(state.q ?? "");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
      <aside className="hidden lg:block" aria-label={zh ? "筛选" : "Filters"}>
        <div className="sticky top-24 flex max-h-[calc(100vh-7rem)] flex-col gap-3 overflow-y-auto">
          <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-surface-1 p-3">
            <div className="flex items-center justify-between px-1">
              <p className="h3">{zh ? "筛选" : "Filters"}</p>
              {active ? (
                <NavLink href={buildFilterHref(basePath, {}, facets, viewExtra(view))} nav={nav} className="text-base text-primary hover:underline">
                  {zh ? "清除" : "Clear"} ({active})
                </NavLink>
              ) : null}
            </div>
            <FacetGroups items={items} facets={facets} state={state} view={view} basePath={basePath} locale={locale} nav={nav} />
          </div>
          {/* D1: Sticky left-rail native SponsorCard */}
          <SponsorCard
            variant="sidebar"
            sponsor={sidebarSponsor ?? null}
            locale={locale}
            slotLabel="directory-rail"
            houseCta={{
              badge: zh ? "推广席位 · 限 2 席" : "Featured Slot · Max 2",
              priceTag: "$199 / 30d",
              title: zh ? "把你的 AI 视频工具置顶到筛选侧栏" : "Pin your tool in this directory rail",
              body: zh
                ? "锁定首页巨幅轮播 + 目录悬浮侧栏 + 分类页赞助，一次性 30 天不自动续费。"
                : "Get pinned in the Hero Carousel, Directory sidebar, and your target hub — one-time 30d pass.",
              ctaLabel: zh ? "查看推广方案" : "Book sponsor slot",
              href: `${prefix}/sponsor#featured`,
            }}
          />
        </div>
      </aside>
      <div className="flex min-w-0 flex-col gap-4">
        <form
          action={basePath}
          method="get"
          role="search"
          className="flex gap-2"
          onSubmit={(e) => {
            if (!onQuery) return;
            e.preventDefault();
            onQuery(q);
          }}
        >
          {hidden.map(([k, v]) => (
            <input key={k} type="hidden" name={k} value={v} />
          ))}
          <label className="relative flex min-w-0 flex-1 items-center">
            <span className="sr-only">{zh ? "搜索工具" : "Search tools"}</span>
            <Search className="pointer-events-none absolute left-3.5 size-5 text-primary" aria-hidden />
            <input
              name="q"
              type="search"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                onQuery?.(e.target.value);
              }}
              placeholder={zh ? "搜索工具或能力（如 captions、MCP）" : "Search tools or ops (e.g. captions, MCP)"}
              className="h-12 w-full min-w-0 rounded-full border border-border/70 bg-surface-1 pl-11 pr-10 text-base focus:border-primary focus:outline-hidden"
            />
            {q ? (
              <button type="button" onClick={() => { setQ(""); onQuery?.(""); }} aria-label={zh ? "清空搜索" : "Clear search"} className="absolute right-2 grid size-8 place-items-center rounded-full text-muted-foreground hover:text-foreground">
                <X className="size-4" aria-hidden />
              </button>
            ) : null}
          </label>
          <button type="submit" className="btn-secondary h-12 rounded-full">
            {zh ? "搜索" : "Search"}
          </button>
        </form>
        <details className="rounded-2xl border border-border/70 bg-surface-1 p-3 lg:hidden" open={active > 0}>
          <summary className="cursor-pointer font-heading text-lg font-semibold">
            {zh ? "筛选" : "Filters"} {active ? `(${active})` : ""}
          </summary>
          <div className="mt-3">
            <FacetGroups items={items} facets={facets} state={state} view={view} basePath={basePath} locale={locale} nav={nav} />
          </div>
        </details>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-base" aria-live="polite">
            <span className="font-heading text-2xl font-semibold tabular-nums">{results.length}</span>
            <span className="text-muted-foreground"> / {items.length} {zh ? "个工具" : "tools"}</span>
          </p>
          <div className="flex flex-wrap items-center gap-3">
            {active ? (
              <NavLink href={buildFilterHref(basePath, {}, facets, viewExtra(view))} nav={nav} className="text-base text-primary hover:underline">
                {zh ? "清除筛选" : "Clear filters"}
              </NavLink>
            ) : null}
            <label className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
              <span className="sr-only">{zh ? "排序方式" : "Sort by"}</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortMode)}
                className="h-10 rounded-full border border-border/70 bg-surface-1 px-3.5 font-mono text-xs text-foreground focus:border-primary focus:outline-hidden"
              >
                <option value="evidence">{zh ? "排序：证据优先" : "Sort: Evidence"}</option>
                <option value="recent">{zh ? "排序：最近核验" : "Sort: Recently verified"}</option>
                <option value="name">{zh ? "排序：名称 A–Z" : "Sort: Name A–Z"}</option>
              </select>
            </label>
            <div role="group" aria-label={zh ? "视图" : "View"} className="inline-flex rounded-full border border-border/70 bg-surface-1 p-1">
              {(["grid", "table"] as const).map((v) => (
                <NavLink
                  key={v}
                  href={buildFilterHref(basePath, state, facets, viewExtra(v))}
                  nav={nav}
                  aria-pressed={view === v}
                  className={cn(
                    "inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 text-base font-medium transition-colors",
                    view === v ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {v === "grid" ? <LayoutGrid className="size-4" aria-hidden /> : <Rows3 className="size-4" aria-hidden />}
                  {v === "grid" ? (zh ? "网格" : "Grid") : zh ? "表格" : "Table"}
                </NavLink>
              ))}
            </div>
          </div>
        </div>
        <Legend locale={locale} />
        {results.length ? (
          view === "table" ? (
            <ToolTable rows={shown} locale={locale} />
          ) : (
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {shown.map((tool) => (
                <li key={tool.slug} className="min-w-0">
                  <ToolCard tool={tool} locale={locale} />
                </li>
              ))}
            </ul>
          )
        ) : (
          <p className="rounded-2xl border border-dashed border-border p-6 text-base text-muted-foreground">
            {facetOnly
              ? zh
                ? "没有工具同时满足这些条件。试试去掉一个筛选。"
                : "No tools match these filters. Remove a filter to widen the results."
              : state.q
                ? zh
                  ? `没有工具匹配「${state.q}」。试试别的关键词，或浏览分类。`
                  : `No tools match “${state.q}”. Try another keyword, or browse the hubs.`
                : zh
                  ? "没有工具可显示。"
                  : "No tools match."}
          </p>
        )}
        {results.length > shown.length ? (
          <div className="flex justify-center">
            <NavLink
              href={buildFilterHref(basePath, state, facets, { ...viewExtra(view), page: String(page + 1) })}
              nav={nav}
              className="btn-secondary rounded-full"
            >
              {zh ? `再显示 ${Math.min(pageSize, results.length - shown.length)} 个（共 ${results.length}）` : `Show ${Math.min(pageSize, results.length - shown.length)} more (${results.length} total)`}
            </NavLink>
          </div>
        ) : null}
        <p className="text-base leading-relaxed text-muted-foreground">
          {zh
            ? "带 ✓ 的筛选（控制方式、自主程度、导出、免费档）已逐项对照官网核验；其余来自官网扫描，尚未逐项核验。"
            : "Facets marked ✓ (control surface, autonomy, export formats, free tier) were checked value by value against official pages. The others come from an official-page scan and are not yet checked field by field."}
        </p>
        {/* D4: Conditional lower-fold AdSense unit (suppressed when directory sponsor active or slots unconfigured) */}
        {showLowerAd ? (
          <AdSenseUnit slotKey="directory" suppressed={Boolean(sidebarSponsor)} locale={locale} />
        ) : null}
      </div>
    </div>
  );
}

function LiveDirectory(props: Props & { pageSize: number }) {
  const sp = useSearchParams();
  const { facets, basePath } = props;
  const state = useMemo(() => parseFilterParams((k) => sp.getAll(k), facets), [sp, facets]);
  const view: View = sp.get("view") === "table" ? "table" : "grid";
  const page = Math.min(50, Math.max(1, Number.parseInt(sp.get("page") ?? "1", 10) || 1));
  useEffect(() => {
    const hadHash = window.location.hash;
    const next = canonicalToolsHref(basePath, sp.toString(), hadHash, facets);
    if (!next) return;
    window.history.replaceState(null, "", next);
    if (!hadHash && next.endsWith("#directory")) {
      document.getElementById("directory")?.scrollIntoView({ block: "start" });
    }
  }, [sp, facets, basePath]);
  const nav = useCallback<Nav>((href) => window.history.pushState(null, "", href), []);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const onQuery = useCallback(
    (q: string) => {
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        const next = { ...state, q: q.trim() ? q.trim().slice(0, 80) : undefined };
        window.history.replaceState(null, "", buildFilterHref(basePath, next, facets, { view: view === "table" ? "table" : undefined }));
      }, 180);
    },
    [state, basePath, facets, view],
  );
  useEffect(() => () => clearTimeout(timer.current), []);
  return <DirectoryView {...props} state={state} view={view} page={page} nav={nav} onQuery={onQuery} />;
}

export function DirectoryBrowser({ pageSize = 24, ...props }: Props) {
  return (
    <Suspense fallback={<DirectoryView {...props} pageSize={pageSize} state={{}} view="grid" page={1} />}>
      <LiveDirectory {...props} pageSize={pageSize} />
    </Suspense>
  );
}
