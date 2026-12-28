"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { ArrowUpRight, Check, LayoutGrid, Minus, Rows3, Search, X } from "lucide-react";
import { AdSenseUnit } from "@/components/adsense-unit";
import { AttrBadge, KindDot, Legend, NotVerified, type InfoKind } from "@/components/attr-badge";
import { ToolLogoPad } from "@/components/hotlink-image";
import { interpolate, useOptionalI18n } from "@/components/i18n-context";
import {
  WaterfallNativePartnerCard,
  WaterfallSponsoredPin,
} from "@/components/monetization/sponsor-slots";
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
import { fl, uiText, vl } from "@/lib/labels";
import { localePrefix } from "@/i18n/config";
import type { Sponsor } from "@/lib/sponsors";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

const facetField: Record<string, string> = {
  control: "controlSurface",
  autonomy: "autonomy",
  ops: "editOps",
  export: "exports",
  hosting: "hosting",
  pricing: "pricingModel",
  free: "freeTier",
  oss: "openSource",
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
  control: "border-[#1E4DFF] bg-[#EEF2FF] text-[#1E4DFF] font-semibold",
  autonomy: "border-[#0C6E63] bg-[#EBF7F5] text-[#0C6E63] font-semibold",
  export: "border-[#FF3D1F] bg-[#FFF1EE] text-[#C82C13] font-semibold",
  price: "border-[#0F8B5F] bg-[#E9F6F0] text-[#0F8B5F] font-semibold",
  ops: "border-[#0F1115] bg-[#0F1115] text-white font-semibold",
  cat: "border-[#B97A00] bg-[#FDF8EC] text-[#845600] font-semibold",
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

function NavLink({
  href,
  nav,
  className,
  children,
  ...rest
}: {
  href: string;
  nav?: Nav;
  className?: string;
  children: React.ReactNode;
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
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

function FacetGroups({
  items,
  facets,
  state,
  view,
  basePath,
  locale,
  nav,
}: {
  items: CompactTool[];
  facets: FacetDef[];
  state: FilterState;
  view: View;
  basePath: string;
  locale: Locale;
  nav?: Nav;
}) {
  const zh = locale === "zh";
  const extra = { view: view === "table" ? "table" : undefined };
  return (
    <div className="flex flex-col gap-3">
      {facets.map((facet) => {
        const title = fl(facetField[facet.key] ?? facet.field, locale);
        return (
          <fieldset
            key={facet.key}
            className="flex flex-col gap-2 rounded-xl border border-[rgba(15,17,21,0.08)] bg-[#F8F6F1] p-3"
          >
            <legend className="sr-only">{title}</legend>
            <p aria-hidden className="flex items-center gap-1.5 text-[13px] font-bold text-[#0F1115]">
              <KindDot kind={facetKind[facet.key]} />
              <span>{title}</span>
              {facet.verified ? (
                <span
                  className="ms-auto font-mono text-[10.5px] font-semibold text-[#0F8B5F]"
                  title={zh ? "逐项官网核验" : "Checked value by value on official pages"}
                >
                  ✓ {zh ? "核验" : uiText("verified", locale)}
                </span>
              ) : null}
            </p>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label={title}>
              {facet.values.map((value) => {
                const selected = state[facet.key]?.includes(value) ?? false;
                const count = countFacet(items, state, facets, facet, value);
                const label =
                  facet.key === "free"
                    ? zh
                      ? "有免费档"
                      : locale === "en"
                        ? "Has free tier"
                        : fl("freeTier", locale)
                    : facet.key === "oss"
                      ? fl("openSource", locale)
                      : vl(value, locale);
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
                      "inline-flex min-h-7 items-center gap-1 rounded-full border px-2.5 py-1 text-[12px] font-medium leading-tight transition-colors",
                      selected
                        ? selectedClass[facetKind[facet.key]]
                        : "border-[rgba(15,17,21,0.1)] bg-white text-[#4A4F5A] hover:border-[#0F1115] hover:text-[#0F1115]",
                      disabled && "pointer-events-none opacity-40",
                    )}
                  >
                    {selected ? <span aria-hidden>✓</span> : null}
                    <span>{label}</span>
                    <span
                      className={cn(
                        "font-mono text-[10.5px] tabular-nums",
                        selected ? "opacity-80" : "text-[#6B717E]",
                      )}
                    >
                      {count}
                    </span>
                  </NavLink>
                );
              })}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}

function Status({ on, label }: { on: boolean; label: string }) {
  return on ? (
    <span className="flex items-center gap-2">
      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#E9F6F0] text-[#0F8B5F]">
        <Check className="size-3" strokeWidth={2.5} aria-hidden />
      </span>
      <span className="text-[13px] font-medium text-[#0F1115]">{label}</span>
    </span>
  ) : (
    <span className="flex items-center gap-2 text-[#6B717E]">
      <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-dashed border-[rgba(15,17,21,0.18)] text-[#6B717E]">
        <Minus className="size-3" aria-hidden />
      </span>
      <span className="text-[13px]">{label}</span>
    </span>
  );
}

function ToolTable({ rows, locale }: { rows: CompactTool[]; locale: Locale }) {
  const i18n = useOptionalI18n();
  const p = localePrefix(locale);
  const yesLabel = uiText("yes", locale);
  const notVerLabel = uiText("notVerified", locale);
  const ossNoLabel = i18n?.dict.tool.openSourceNo ?? (locale === "zh" ? "否/未声明" : "No / not stated");
  const siteLabel = uiText("officialSite", locale);

  return (
    <div className="relative overflow-hidden rounded-3xl border border-[rgba(15,17,21,0.08)] bg-white shadow-[0_12px_32px_-18px_rgba(15,17,21,0.12)]">
      <div className="fs-scrollbar overflow-x-auto">
        <table className="w-full min-w-[820px] border-collapse text-start">
          <caption className="sr-only">{locale === "zh" ? "工具能力矩阵" : "Tool capability matrix"}</caption>
          <thead>
            <tr className="border-b border-[rgba(15,17,21,0.08)] bg-[#F8F6F1] font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6B717E]">
              <th scope="col" className="sticky start-0 z-10 bg-[#F8F6F1] px-5 py-3.5 text-start">
                {locale === "zh" ? "工具" : "Tool"}
              </th>
              <th scope="col" className="px-4 py-3.5 text-start">
                {fl("controlSurface", locale)}
              </th>
              <th scope="col" className="px-4 py-3.5 text-start">
                {fl("autonomy", locale)}
              </th>
              <th scope="col" className="px-4 py-3.5 text-start">
                {fl("exports", locale)}
              </th>
              <th scope="col" className="px-4 py-3.5 text-start">
                {fl("freeTier", locale)}
              </th>
              <th scope="col" className="px-4 py-3.5 text-start">
                {fl("openSource", locale)}
              </th>
              <th scope="col" className="px-4 py-3.5">
                <span className="sr-only">{siteLabel}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((t) => {
              const ev = new Set(t.ev);
              const out = outboundLink(t, "site", "table");
              return (
                <tr
                  key={t.slug}
                  className="border-b border-[rgba(15,17,21,0.06)] align-top transition-colors last:border-0 hover:bg-[#FAF9F6]"
                >
                  <th scope="row" className="sticky start-0 z-10 bg-white px-5 py-3.5 text-start font-normal">
                    <div className="flex items-center gap-2.5">
                      <ToolLogoPad host={t.host} name={t.name} size={32} />
                      <div className="min-w-0">
                        <a
                          href={`${p}/tools/${t.slug}`}
                          className="font-display text-[14.5px] font-bold text-[#0F1115] transition-colors hover:text-[#FF3D1F]"
                        >
                          {t.name}
                        </a>
                        <p
                          dir="ltr"
                          className="font-mono text-[11px] text-[#6B717E] [unicode-bidi:isolate]"
                        >
                          {t.host}
                        </p>
                      </div>
                    </div>
                  </th>
                  <td className="px-4 py-3.5">
                    <div className="flex max-w-56 flex-wrap gap-1">
                      {t.controlSurface.length ? (
                        t.controlSurface.map((v) => (
                          <AttrBadge
                            key={v}
                            value={v}
                            locale={locale}
                            kind="control"
                            verified={ev.has(`controlSurface:${v}`)}
                          />
                        ))
                      ) : (
                        <NotVerified locale={locale} />
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    {t.autonomy ? (
                      <AttrBadge
                        value={t.autonomy}
                        locale={locale}
                        kind="autonomy"
                        verified={ev.has("autonomy")}
                      />
                    ) : (
                      <NotVerified locale={locale} />
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex max-w-60 flex-wrap gap-1">
                      {t.exports.length ? (
                        <>
                          {t.exports.slice(0, 3).map((v) => (
                            <AttrBadge
                              key={v}
                              value={v}
                              locale={locale}
                              kind="export"
                              verified={ev.has(`exports:${v}`)}
                            />
                          ))}
                          {t.exports.length > 3 ? (
                            <span className="inline-flex items-center rounded-md border border-[rgba(15,17,21,0.1)] bg-[#F8F6F1] px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#4A4F5A]">
                              +{t.exports.length - 3}
                            </span>
                          ) : null}
                        </>
                      ) : (
                        <NotVerified locale={locale} />
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <Status on={t.freeTier === true} label={t.freeTier === true ? yesLabel : notVerLabel} />
                  </td>
                  <td className="px-4 py-3.5">
                    <Status
                      on={t.openSource}
                      label={t.openSource ? (t.license ?? yesLabel) : ossNoLabel}
                    />
                  </td>
                  <td className="px-4 py-3.5">
                    <a
                      href={out.href}
                      target="_blank"
                      rel={out.rel}
                      className="inline-flex items-center gap-1 whitespace-nowrap font-mono text-xs font-semibold text-[#0F1115] transition-colors hover:text-[#FF3D1F]"
                    >
                      <span>{siteLabel}</span>
                      <ArrowUpRight className="size-3.5" aria-hidden />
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
}: Props & {
  pageSize: number;
  state: FilterState;
  view: View;
  page: number;
  nav?: Nav;
  onQuery?: (q: string) => void;
}) {
  const i18n = useOptionalI18n();
  const zh = locale === "zh";
  const [sort, setSort] = useState<SortMode>("evidence");
  const filtered = useMemo(() => filterList(items, state, facets), [items, state, facets]);
  const results = useMemo(() => {
    if (sort === "recent") {
      return filtered.toSorted(
        (a, b) =>
          (b.verifiedAt ?? "").localeCompare(a.verifiedAt ?? "") ||
          (b.verifiedCount ?? 0) - (a.verifiedCount ?? 0) ||
          a.name.localeCompare(b.name),
      );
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
  const [syncedQ, setSyncedQ] = useState(state.q ?? "");
  if ((state.q ?? "") !== syncedQ) {
    setSyncedQ(state.q ?? "");
    setQ(state.q ?? "");
  }

  const ti = i18n?.dict.toolsIndex;
  const filtersLabel = uiText("filters", locale);
  const clearLabel = uiText("clear", locale);
  const toolsWord = uiText("tools", locale);
  const remainingCount = Math.min(pageSize, results.length - shown.length);
  const showMoreText = ti?.showMore
    ? interpolate(ti.showMore, { more: remainingCount, total: results.length })
    : zh
      ? `再显示 ${remainingCount} 个（共 ${results.length}）`
      : `Show ${remainingCount} more (${results.length} total)`;

  const quickPills: Array<{ key: "control" | "free" | "oss" | "export"; val: string; label: string }> = [
    { key: "control", val: "mcp", label: "MCP" },
    { key: "control", val: "api", label: "API" },
    { key: "free", val: "1", label: zh ? "免费档" : "Free tier" },
    { key: "oss", val: "1", label: zh ? "开源" : "OSS" },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-[19rem_minmax(0,1fr)]">
      {/* Desktop Sticky Daylight Facet Rail */}
      <aside className="hidden lg:block" aria-label={filtersLabel}>
        <div className="sticky top-[74px] flex max-h-[calc(100vh-5.5rem)] flex-col gap-4 overflow-y-auto fs-scrollbar pe-1">
          <div className="flex flex-col gap-3 rounded-2xl border border-[rgba(15,17,21,0.08)] bg-white p-3.5 shadow-[0_10px_26px_-18px_rgba(15,17,21,0.1)]">
            <div className="flex items-center justify-between px-1">
              <p className="font-display text-[15px] font-bold text-[#0F1115]">{filtersLabel}</p>
              {active ? (
                <NavLink
                  href={buildFilterHref(basePath, {}, facets, viewExtra(view))}
                  nav={nav}
                  className="font-mono text-xs font-semibold text-[#FF3D1F] hover:underline"
                >
                  {clearLabel} ({active})
                </NavLink>
              ) : null}
            </div>
            <FacetGroups
              items={items}
              facets={facets}
              state={state}
              view={view}
              basePath={basePath}
              locale={locale}
              nav={nav}
            />
          </div>

          {sidebarSponsor ? (
            <WaterfallSponsoredPin sponsor={sidebarSponsor} locale={locale} />
          ) : (
            <WaterfallNativePartnerCard locale={locale} />
          )}
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-col gap-4">
        {/* Compact Sticky Filter Pill + Mini Search + Sort + Grid/Table Bar (NO duplicate giant search bar!) */}
        <div className="sticky top-[58px] z-20 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[rgba(15,17,21,0.08)] bg-[#F5F3EE]/94 px-3 py-2.5 backdrop-blur-xl">
          <div className="flex flex-wrap items-center gap-1.5">
            {quickPills.map((pill) => {
              const selected = state[pill.key]?.includes(pill.val) ?? false;
              return (
                <NavLink
                  key={`${pill.key}-${pill.val}`}
                  href={buildFilterHref(basePath, toggleState(state, pill.key, pill.val), facets, viewExtra(view))}
                  nav={nav}
                  aria-pressed={selected}
                  className={cn(
                    "inline-flex h-8 items-center rounded-full border px-3 text-[12px] font-semibold transition-colors",
                    selected
                      ? "border-[#0F1115] bg-[#0F1115] text-white"
                      : "border-[rgba(15,17,21,0.12)] bg-white text-[#31343D] hover:border-[#0F1115]",
                  )}
                >
                  {pill.label}
                </NavLink>
              );
            })}
            <p className="ms-1 text-[13px]" aria-live="polite">
              <span className="font-display font-bold tabular-nums text-[#0F1115]">{results.length}</span>
              <span className="text-[#6B717E]"> / {items.length} {toolsWord}</span>
            </p>
          </div>

          <div className="flex flex-1 flex-wrap items-center justify-end gap-2 sm:flex-none">
            <form
              action={basePath}
              method="get"
              role="search"
              className="flex min-w-0 flex-1 items-center gap-1.5 sm:w-[220px] sm:flex-none"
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
                <span className="sr-only">{uiText("search", locale)}</span>
                <Search
                  className="pointer-events-none absolute start-2.5 size-3.5 text-[#6B717E]"
                  aria-hidden
                />
                <input
                  name="q"
                  type="search"
                  value={q}
                  onChange={(e) => {
                    setQ(e.target.value);
                    onQuery?.(e.target.value);
                  }}
                  placeholder={
                    ti?.searchPlaceholder ??
                    (zh ? "搜索工具或能力（如 captions、MCP）" : "Search tools or ops (e.g. captions, MCP)")
                  }
                  className="h-9 w-full min-w-0 rounded-full border border-[rgba(15,17,21,0.12)] bg-white ps-8 pe-7 text-[12.5px] text-[#0F1115] placeholder:text-[#6B717E] focus:border-[#0F1115] focus:outline-hidden"
                />
                {q ? (
                  <button
                    type="button"
                    onClick={() => {
                      setQ("");
                      onQuery?.("");
                    }}
                    aria-label={clearLabel}
                    className="absolute end-1.5 grid size-5 place-items-center rounded-full bg-[#ECE8DF] text-[#31343D] hover:bg-[#0F1115] hover:text-white"
                  >
                    <X className="size-3" aria-hidden />
                  </button>
                ) : null}
              </label>
            </form>

            <label className="inline-flex items-center">
              <span className="sr-only">{ti?.sortEvidence ?? "Sort"}</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortMode)}
                className="h-9 cursor-pointer rounded-full border border-[rgba(15,17,21,0.12)] bg-white px-3 font-mono text-[11.5px] font-semibold text-[#0F1115] focus:border-[#0F1115] focus:outline-hidden"
              >
                <option value="evidence">{ti?.sortEvidence ?? (zh ? "排序：证据优先" : "Sort: Evidence")}</option>
                <option value="recent">{ti?.sortRecent ?? (zh ? "排序：最近核验" : "Sort: Recently verified")}</option>
                <option value="name">{ti?.sortName ?? (zh ? "排序：名称 A–Z" : "Sort: Name A–Z")}</option>
              </select>
            </label>

            <div
              role="group"
              aria-label="View"
              className="inline-flex rounded-full border border-[rgba(15,17,21,0.12)] bg-white p-0.5"
            >
              {(["grid", "table"] as const).map((v) => (
                <NavLink
                  key={v}
                  href={buildFilterHref(basePath, state, facets, viewExtra(v))}
                  nav={nav}
                  aria-pressed={view === v}
                  className={cn(
                    "inline-flex h-8 items-center gap-1 rounded-full px-3 text-[12px] font-semibold transition-colors",
                    view === v
                      ? "bg-[#0F1115] text-white"
                      : "text-[#6B717E] hover:text-[#0F1115]",
                  )}
                >
                  {v === "grid" ? (
                    <LayoutGrid className="size-3.5" aria-hidden />
                  ) : (
                    <Rows3 className="size-3.5" aria-hidden />
                  )}
                  <span>{v === "grid" ? (ti?.grid ?? (zh ? "网格" : "Grid")) : ti?.table ?? (zh ? "表格" : "Table")}</span>
                </NavLink>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile Collapsible Filters */}
        <details
          className="rounded-2xl border border-[rgba(15,17,21,0.08)] bg-white p-3.5 lg:hidden"
          open={active > 0}
        >
          <summary className="cursor-pointer font-display text-[15px] font-bold text-[#0F1115]">
            {filtersLabel} {active ? `(${active})` : ""}
          </summary>
          <div className="mt-3">
            <FacetGroups
              items={items}
              facets={facets}
              state={state}
              view={view}
              basePath={basePath}
              locale={locale}
              nav={nav}
            />
          </div>
        </details>

        <Legend locale={locale} />

        {results.length ? (
          view === "table" ? (
            <ToolTable rows={shown} locale={locale} />
          ) : (
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {shown.map((tool, i) => (
                <li key={tool.slug} className="min-w-0">
                  <ToolCard tool={tool} locale={locale} eagerThumb={i < 6} />
                </li>
              ))}
            </ul>
          )
        ) : (
          <p className="rounded-2xl border border-dashed border-[rgba(15,17,21,0.16)] bg-white/80 p-8 text-center text-[14.5px] text-[#4A4F5A]">
            {facetOnly
              ? ti?.noMatchesFilters ??
                (zh
                  ? "没有工具同时满足这些条件。试试去掉一个筛选。"
                  : "No tools match these filters. Remove a filter to widen the results.")
              : state.q
                ? ti?.noMatchesQuery
                  ? interpolate(ti.noMatchesQuery, { query: state.q })
                  : zh
                    ? `没有工具匹配「${state.q}」。试试别的关键词，或浏览分类。`
                    : `No tools match “${state.q}”. Try another keyword, or browse the hubs.`
                : ti?.noMatches ?? (zh ? "没有工具可显示。" : "No tools match.")}
          </p>
        )}

        {results.length > shown.length ? (
          <div className="flex justify-center pt-1">
            <NavLink
              href={buildFilterHref(basePath, state, facets, { ...viewExtra(view), page: String(page + 1) })}
              nav={nav}
              className="fs-magnetic-btn h-10 border border-[rgba(15,17,21,0.16)] bg-white px-5 text-[13.5px] text-[#0F1115] hover:border-[#0F1115] hover:bg-[#F8F6F1]"
            >
              {showMoreText}
            </NavLink>
          </div>
        ) : null}

        <p className="text-[13.5px] leading-relaxed text-[#6B717E]">
          {ti?.facetsFootnote ??
            (zh
              ? "带 ✓ 的筛选（控制方式、自主程度、导出、免费档）已逐项对照官网核验；其余来自官网扫描，尚未逐项核验。"
              : "Facets marked ✓ (control surface, autonomy, export formats, free tier) were checked value by value against official pages. The others come from an official-page scan and are not yet checked field by field.")}
        </p>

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
        window.history.replaceState(
          null,
          "",
          buildFilterHref(basePath, next, facets, { view: view === "table" ? "table" : undefined }),
        );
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
