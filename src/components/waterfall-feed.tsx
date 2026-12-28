"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { ArrowRight, ArrowUp, Search, ShieldCheck, Sparkles, Star, X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { ToolLogoPad } from "@/components/hotlink-image";
import {
  FeedFullWidthSponsorBand,
  WaterfallNativePartnerCard,
  WaterfallSponsoredPin,
} from "@/components/monetization/sponsor-slots";
import { ToolCard, type ToolCardSilhouette } from "@/components/tool-card";
import {
  ToolLightboxModal,
  type WaterfallToolItem,
} from "@/components/tool-lightbox-modal";
import { localePrefix } from "@/i18n/config";
import { SPRING_TACTILE } from "@/lib/motion-tokens";
import type { Sponsor } from "@/lib/sponsors";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

type CategoryKey =
  | "all"
  | "editors-picks"
  | "mcp"
  | "video-gen"
  | "silence-cut"
  | "captions-shorts"
  | "nle-plugins"
  | "free-oss";

type SortKey = "featured" | "receipts" | "upvoted" | "az";

interface CategoryDef {
  key: CategoryKey;
  labelEn: string;
  labelZh: string;
  match: (t: WaterfallToolItem) => boolean;
}

const CATEGORIES: CategoryDef[] = [
  { key: "all", labelEn: "All", labelZh: "全部", match: () => true },
  {
    key: "editors-picks",
    labelEn: "Editor's Picks",
    labelZh: "编辑精选",
    match: (t) => (t.verifiedCount ?? t.ev.length) >= 5,
  },
  {
    key: "mcp",
    labelEn: "MCP Servers",
    labelZh: "MCP 服务",
    match: (t) =>
      t.controlSurface.includes("mcp") || Boolean(t.categories?.includes("mcp-servers")),
  },
  {
    key: "video-gen",
    labelEn: "Video Gen",
    labelZh: "视频生成",
    match: (t) =>
      Boolean(
        t.categories?.some((c) =>
          ["generative-video", "talking-head-avatars", "programmatic-video"].includes(c),
        ),
      ),
  },
  {
    key: "silence-cut",
    labelEn: "Silence & Cut",
    labelZh: "静音粗剪",
    match: (t) =>
      t.editOps.some((o) => ["cut", "silence-removal", "trim", "filler-removal"].includes(o)) ||
      Boolean(t.categories?.includes("podcast-longform-cut")),
  },
  {
    key: "captions-shorts",
    labelEn: "Captions & Shorts",
    labelZh: "字幕与切片",
    match: (t) =>
      Boolean(
        t.categories?.some((c) =>
          ["captions-clipping-reframe", "auto-captions", "shorts-repurposing"].includes(c),
        ),
      ) || t.editOps.includes("captions"),
  },
  {
    key: "nle-plugins",
    labelEn: "NLE Plugins",
    labelZh: "NLE 插件",
    match: (t) =>
      t.controlSurface.includes("plugin") ||
      Boolean(
        t.categories?.some((c) =>
          ["nle-plugins", "premiere-resolve-plugins", "desktop-nle-ai"].includes(c),
        ),
      ) ||
      t.exports.some((e) => ["xml-premiere", "fcpxml", "edl", "resolve", "premiere", "fcp"].includes(e)),
  },
  {
    key: "free-oss",
    labelEn: "Free & OSS",
    labelZh: "免费与开源",
    match: (t) => t.freeTier === true || t.openSource,
  },
];

const SILHOUETTE_CYCLE: readonly ToolCardSilhouette[] = [
  "tall",
  "square",
  "receipt",
  "wide",
  "wide",
  "receipt",
  "tall",
  "square",
];

const HEIGHT_WEIGHT: Record<ToolCardSilhouette | "sponsor" | "partner", number> = {
  tall: 510,
  square: 460,
  receipt: 415,
  wide: 355,
  sponsored: 440,
  sponsor: 465,
  partner: 390,
};

const INITIAL_SSR_BATCH = 48;
const TOP_FOLD_COUNT = 16;
const SCROLL_APPEND_BATCH = 24;
const PARTNER_POSITIONS = new Set([12, 24, 36]);

type FeedSlot =
  | { kind: "sponsor-pin"; key: string }
  | { kind: "partner"; key: string }
  | { kind: "tool"; key: string; tool: WaterfallToolItem; silhouette: ToolCardSilhouette; index: number };

function seedUpvotes(slug: string): number {
  let h = 2166136261;
  for (let i = 0; i < slug.length; i += 1) {
    h ^= slug.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return 18 + (Math.abs(h) % 94);
}

function cleanToolThumb(tool: WaterfallToolItem): WaterfallToolItem {
  if (!tool.thumb || !tool.thumb.includes("&amp;")) return tool;
  return { ...tool, thumb: tool.thumb.replaceAll("&amp;", "&") };
}

function distributeIntoColumns<T extends { estHeight: number }>(
  entries: T[],
  colCount: number,
): T[][] {
  const safeCols = Math.max(1, colCount);
  const cols: T[][] = Array.from({ length: safeCols }, () => []);
  const heights = new Array<number>(safeCols).fill(0);

  for (const entry of entries) {
    let shortest = 0;
    for (let i = 1; i < safeCols; i += 1) {
      if (heights[i] < heights[shortest]) shortest = i;
    }
    cols[shortest].push(entry);
    heights[shortest] += entry.estHeight;
  }

  return cols;
}

function HouseSponsoredPinCard({
  locale,
  sampleTools,
}: {
  locale: Locale;
  sampleTools: WaterfallToolItem[];
}) {
  const zh = locale === "zh" || locale === "zh-Hant";
  const prefix = localePrefix(locale);

  return (
    <aside
      data-sponsored="true"
      aria-label={zh ? "首页置顶 #1 开放席位" : "Featured Slot #1 Open"}
      className="fs-ivory-sponsor flex flex-col overflow-hidden rounded-[20px] transition-[transform,box-shadow,border-color] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-[rgba(185,122,0,0.52)] hover:shadow-[0_20px_42px_-18px_rgba(185,122,0,0.28)]"
    >
      <div className="flex items-center justify-between gap-2 border-b border-[rgba(185,122,0,0.22)] bg-[linear-gradient(135deg,#FFFDF4_0%,#FFF1C9_100%)] px-3.5 py-2 font-mono text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#7D5100]">
        <span className="inline-flex items-center gap-1">
          <Star className="size-3 fill-[#B97A00] text-[#B97A00]" aria-hidden />
          <span>{zh ? "置顶 #1 · 开放预订" : "PIN #1 · OPEN SLOT"}</span>
        </span>
        <span className="tabular-nums opacity-85">$49 / $199</span>
      </div>

      <div className="flex flex-col gap-3.5 p-4">
        <div className="flex items-center gap-2">
          {sampleTools.slice(0, 3).map((t) => (
            <ToolLogoPad
              key={t.slug}
              host={t.host}
              name={t.name}
              size={32}
              className="border-[rgba(185,122,0,0.22)]"
            />
          ))}
          <span className="ms-auto rounded-full border border-[rgba(185,122,0,0.28)] bg-white/90 px-2 py-0.5 font-mono text-[10px] font-bold text-[#845600]">
            {zh ? "5 分钟上线" : "<5 MIN LIVE"}
          </span>
        </div>

        <div className="space-y-1.5">
          <h3 className="font-display text-[19px] font-extrabold leading-[1.15] tracking-[-0.025em] text-[#0F1115]">
            {zh ? "把你的 AI 视频工具置顶到瀑布流 #1" : "Pin your AI video tool at position #1"}
          </h3>
          <p className="text-[13px] leading-[1.5] text-[#4A4F5A]">
            {zh
              ? "获永久 dofollow 外链、永久零广告详情页，并直达 MCP 与剪辑选型开发者。"
              : "Permanent dofollow backlink, ad-free profile forever, and top-of-waterfall visibility to AI video builders."}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <div className="rounded-xl border border-[rgba(185,122,0,0.2)] bg-white/90 px-2.5 py-2">
            <strong className="block font-mono text-[13px] font-bold text-[#0F1115]">$49</strong>
            <span className="block text-[11px] text-[#6B717E]">
              {zh ? "Launch 增长包" : "Launch & GEO Pack"}
            </span>
          </div>
          <div className="rounded-xl border border-[rgba(185,122,0,0.2)] bg-white/90 px-2.5 py-2">
            <strong className="block font-mono text-[13px] font-bold text-[#0F1115]">$199</strong>
            <span className="block text-[11px] text-[#6B717E]">
              {zh ? "30 天全站精选" : "Featured 30d"}
            </span>
          </div>
        </div>

        <Link
          href={`${prefix}/checkout?plan=launch-geo-pack`}
          className="fs-magnetic-btn h-10 w-full bg-[#0F1115] px-4 text-[13px] font-semibold text-white hover:bg-[#232732]"
        >
          <Sparkles className="size-3.5 text-[#FFD270]" aria-hidden />
          <span>{zh ? "立即预订置顶席位" : "Feature Your Tool · $49"}</span>
          <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden />
        </Link>

        <p className="flex items-center justify-center gap-1 font-mono text-[10.5px] text-[#6B717E]">
          <ShieldCheck className="size-3 text-[#0F8B5F]" aria-hidden />
          <span>{zh ? "明确标注赞助 · 不影响自然排序" : "Labeled sponsored · Editorial firewall"}</span>
        </p>
      </div>
    </aside>
  );
}

export function WaterfallFeed({
  tools,
  locale,
  activeSponsor = null,
  sponsorCoverUrl = null,
  bookedSlots = 0,
}: {
  tools: WaterfallToolItem[];
  locale: Locale;
  activeSponsor?: Sponsor | null;
  sponsorCoverUrl?: string | null;
  bookedSlots?: number;
}) {
  const zh = locale === "zh" || locale === "zh-Hant";
  const reduced = useReducedMotion();

  const normalizedTools = useMemo(() => tools.map(cleanToolThumb), [tools]);
  const toolBySlug = useMemo(
    () => new Map(normalizedTools.map((t) => [t.slug, t])),
    [normalizedTools],
  );

  const [category, setCategory] = useState<CategoryKey>("all");
  const [sort, setSort] = useState<SortKey>("featured");
  const [query, setQuery] = useState("");
  const [shownCount, setShownCount] = useState(INITIAL_SSR_BATCH);
  const [colCount, setColCount] = useState(4);
  const [lightboxSlug, setLightboxSlug] = useState<string | null>(null);

  const sentinelRef = useRef<HTMLDivElement>(null);
  const loadingMoreRef = useRef(false);

  // Sync masonry column count smoothly on mount & resize (4 >=1280px / 3 >=900px / 2 <900px).
  useEffect(() => {
    const updateCols = () => {
      const w = window.innerWidth;
      setColCount(w >= 1280 ? 4 : w >= 900 ? 3 : 2);
    };
    updateCols();
    window.addEventListener("resize", updateCols, { passive: true });
    return () => window.removeEventListener("resize", updateCols);
  }, []);

  // Listen to Lightbox open events dispatched by KineticHero fan & HomeBannerCarousel.
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<{ slug?: string }>).detail;
      if (detail?.slug && toolBySlug.has(detail.slug)) {
        setLightboxSlug(detail.slug);
      }
    };
    window.addEventListener("fs:open-lightbox", handler);
    return () => window.removeEventListener("fs:open-lightbox", handler);
  }, [toolBySlug]);

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryKey, number> = {
      all: normalizedTools.length,
      "editors-picks": 0,
      mcp: 0,
      "video-gen": 0,
      "silence-cut": 0,
      "captions-shorts": 0,
      "nle-plugins": 0,
      "free-oss": 0,
    };
    for (const t of normalizedTools) {
      for (const cat of CATEGORIES) {
        if (cat.key !== "all" && cat.match(t)) counts[cat.key] += 1;
      }
    }
    return counts;
  }, [normalizedTools]);

  const filteredTools = useMemo(() => {
    const activeCat = CATEGORIES.find((c) => c.key === category) ?? CATEGORIES[0];
    const q = query.trim().toLowerCase();
    const tokens = q ? q.split(/\s+/).filter(Boolean) : [];

    const matched = normalizedTools.filter((t) => {
      if (!activeCat.match(t)) return false;
      if (!tokens.length) return true;
      const hay = `${t.name} ${t.slug} ${t.host} ${t.summaryText} ${(t.categories ?? []).join(" ")} ${t.controlSurface.join(" ")} ${t.editOps.join(" ")} ${t.exports.join(" ")}`.toLowerCase();
      return tokens.every((tok) => hay.includes(tok));
    });

    if (sort === "receipts") {
      return matched.toSorted(
        (a, b) =>
          (b.verifiedCount ?? b.ev.length) - (a.verifiedCount ?? a.ev.length) ||
          a.name.localeCompare(b.name),
      );
    }
    if (sort === "upvoted") {
      return matched.toSorted(
        (a, b) =>
          (b.upvoteSeed ?? seedUpvotes(b.slug)) - (a.upvoteSeed ?? seedUpvotes(a.slug)) ||
          a.name.localeCompare(b.name),
      );
    }
    if (sort === "az") {
      return matched.toSorted((a, b) => a.name.localeCompare(b.name));
    }

    // Featured: prioritize real thumbnails first, then evidence count!
    return matched.toSorted((a, b) => {
      const ta = a.thumb ? 1 : 0;
      const tb = b.thumb ? 1 : 0;
      if (ta !== tb) return tb - ta;
      return (b.verifiedCount ?? b.ev.length) - (a.verifiedCount ?? a.ev.length) || a.name.localeCompare(b.name);
    });
  }, [normalizedTools, category, query, sort]);

  // Reset visible count cleanly when filter/sort/search changes.
  useEffect(() => {
    setShownCount(INITIAL_SSR_BATCH);
  }, [category, query, sort]);

  const totalMatches = filteredTools.length;
  const effectiveShown = Math.min(shownCount, totalMatches);
  const hasMore = effectiveShown < totalMatches;

  const appendNextBatch = useCallback(() => {
    if (loadingMoreRef.current) return;
    loadingMoreRef.current = true;
    setShownCount((prev) => {
      if (prev >= totalMatches) return prev;
      return Math.min(totalMatches, prev + SCROLL_APPEND_BATCH);
    });
    window.requestAnimationFrame(() => {
      loadingMoreRef.current = false;
    });
  }, [totalMatches]);

  // Seamless zero-button infinite shelf: IntersectionObserver + rAF scroll fallback!
  useEffect(() => {
    if (!hasMore) return;
    const node = sentinelRef.current;
    let observer: IntersectionObserver | null = null;
    if (node && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            appendNextBatch();
          }
        },
        { rootMargin: "900px 0px" },
      );
      observer.observe(node);
    }

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const distFromBottom =
          document.documentElement.scrollHeight - (window.scrollY + window.innerHeight);
        if (distFromBottom < 950) {
          appendNextBatch();
        }
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [hasMore, appendNextBatch]);

  const visibleTools = useMemo(
    () => filteredTools.slice(0, effectiveShown),
    [filteredTools, effectiveShown],
  );

  // Build ordered slot stream with Pin #1 sponsor + periodic Partner Spotlight cards (#12, #24, #36).
  const isUnfiltered = category === "all" && !query.trim();
  const { topFoldCols, restCols } = useMemo(() => {
    const slots: Array<FeedSlot & { estHeight: number }> = [];

    if (isUnfiltered && totalMatches > 0) {
      slots.push({ kind: "sponsor-pin", key: "sponsor-pin-1", estHeight: HEIGHT_WEIGHT.sponsor });
    }

    visibleTools.forEach((tool, idx) => {
      const logicalPos = slots.length + 1;
      if (isUnfiltered && PARTNER_POSITIONS.has(logicalPos)) {
        slots.push({
          kind: "partner",
          key: `partner-slot-${logicalPos}`,
          estHeight: HEIGHT_WEIGHT.partner,
        });
      }
      const silhouette: ToolCardSilhouette = tool.thumb
        ? SILHOUETTE_CYCLE[idx % SILHOUETTE_CYCLE.length]
        : idx % 3 === 0
          ? "receipt"
          : "wide";
      slots.push({
        kind: "tool",
        key: tool.slug,
        tool,
        silhouette,
        index: idx,
        estHeight: HEIGHT_WEIGHT[silhouette],
      });
    });

    const topSlice = slots.slice(0, TOP_FOLD_COUNT);
    const restSlice = slots.slice(TOP_FOLD_COUNT);

    return {
      topFoldCols: distributeIntoColumns(topSlice, colCount),
      restCols: distributeIntoColumns(restSlice, colCount),
    };
  }, [visibleTools, colCount, isUnfiltered, totalMatches]);

  const openInspect = useCallback((slug: string) => {
    setLightboxSlug(slug);
  }, []);

  const activeLightboxIndex = useMemo(() => {
    if (!lightboxSlug) return -1;
    const inFiltered = filteredTools.findIndex((t) => t.slug === lightboxSlug);
    return inFiltered >= 0 ? inFiltered : 0;
  }, [lightboxSlug, filteredTools]);

  const activeLightboxTool = lightboxSlug ? (toolBySlug.get(lightboxSlug) ?? null) : null;

  const navList = filteredTools.length > 0 ? filteredTools : normalizedTools;
  const onLightboxPrev = useCallback(() => {
    if (!lightboxSlug || navList.length < 2) return;
    const idx = navList.findIndex((t) => t.slug === lightboxSlug);
    const prevIdx = idx <= 0 ? navList.length - 1 : idx - 1;
    setLightboxSlug(navList[prevIdx].slug);
  }, [lightboxSlug, navList]);

  const onLightboxNext = useCallback(() => {
    if (!lightboxSlug || navList.length < 2) return;
    const idx = navList.findIndex((t) => t.slug === lightboxSlug);
    const nextIdx = idx < 0 || idx >= navList.length - 1 ? 0 : idx + 1;
    setLightboxSlug(navList[nextIdx].slug);
  }, [lightboxSlug, navList]);

  function onCardClickCapture(e: MouseEvent<HTMLDivElement>, slug: string) {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!(e.target instanceof Element)) return;
    const anchor = e.target.closest("a.card-link");
    if (anchor) {
      e.preventDefault();
      setLightboxSlug(slug);
    }
  }

  function renderSlot(slot: FeedSlot): ReactNode {
    if (slot.kind === "sponsor-pin") {
      if (activeSponsor) {
        return (
          <WaterfallSponsoredPin
            key={slot.key}
            sponsor={activeSponsor}
            coverUrl={sponsorCoverUrl}
            locale={locale}
          />
        );
      }
      return (
        <HouseSponsoredPinCard
          key={slot.key}
          locale={locale}
          sampleTools={normalizedTools.slice(0, 3)}
        />
      );
    }

    if (slot.kind === "partner") {
      return <WaterfallNativePartnerCard key={slot.key} locale={locale} />;
    }

    return (
      <div
        key={slot.key}
        onClickCapture={(e) => onCardClickCapture(e, slot.tool.slug)}
        className="min-w-0"
      >
        <ToolCard
          tool={slot.tool}
          locale={locale}
          eagerThumb={slot.index < 12}
          silhouette={slot.silhouette}
          promoCode={slot.tool.promoCode ?? undefined}
          receiptQuote={slot.tool.receiptQuote ?? undefined}
          upvoteCount={slot.tool.upvoteSeed ?? seedUpvotes(slot.tool.slug)}
          onInspect={openInspect}
        />
      </div>
    );
  }

  const gridClass = cn(
    "grid items-start gap-3.5 sm:gap-4",
    colCount === 4
      ? "grid-cols-2 min-[900px]:grid-cols-3 xl:grid-cols-4"
      : colCount === 3
        ? "grid-cols-3"
        : "grid-cols-2",
  );

  return (
    <section id="waterfall" aria-label={zh ? "AI 视频工具核验瀑布流" : "Verified AI video tools waterfall"} className="scroll-mt-[58px]">
      {/* Sticky Frosted Category & Filter Pill Rail */}
      <div className="sticky top-[58px] z-30 border-y border-[rgba(15,17,21,0.08)] bg-[#F5F3EE]/92 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5 sm:px-6 lg:flex-nowrap lg:px-8">
          {/* Horizontally scrollable category pills with spring-gliding obsidian active pill */}
          <nav
            aria-label={zh ? "瀑布流分类筛选" : "Waterfall categories"}
            className="fs-no-scrollbar flex min-w-0 flex-1 items-center gap-1 overflow-x-auto py-0.5 pe-8 [mask-image:linear-gradient(to_right,black_calc(100%-36px),transparent)] rtl:[mask-image:linear-gradient(to_left,black_calc(100%-36px),transparent)]"
          >
            {CATEGORIES.map((cat) => {
              const active = cat.key === category;
              const label = zh ? cat.labelZh : cat.labelEn;
              return (
                <button
                  key={cat.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(cat.key)}
                  className={cn(
                    "relative inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[13px] font-semibold transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                    active ? "text-white" : "text-[#31343D] hover:text-[#0F1115]",
                  )}
                >
                  {active ? (
                    <motion.span
                      layoutId="wf-active-cat-pill"
                      transition={reduced ? { duration: 0 } : SPRING_TACTILE}
                      aria-hidden
                      className="absolute inset-0 rounded-full bg-[#0F1115] shadow-[0_6px_16px_-8px_rgba(15,17,21,0.45)]"
                    />
                  ) : null}
                  <span className="relative z-10">{label}</span>
                  <span
                    className={cn(
                      "relative z-10 font-mono text-[10.5px] font-medium tabular-nums",
                      active ? "text-white/75" : "text-[#6B717E]",
                    )}
                  >
                    {categoryCounts[cat.key]}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Compact inline mini search + Sort + Live count */}
          <div className="flex w-full shrink-0 items-center gap-2 lg:w-auto">
            <label className="relative flex min-w-0 flex-1 items-center lg:w-[210px] lg:flex-none">
              <span className="sr-only">{zh ? "筛选工具" : "Filter tools"}</span>
              <Search
                className="pointer-events-none absolute start-3 size-3.5 text-[#6B717E]"
                aria-hidden
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={zh ? "快搜 MCP / Resolve..." : "Filter MCP, Resolve…"}
                className="h-9 w-full rounded-full border border-[rgba(15,17,21,0.12)] bg-white ps-8 pe-7 text-[12.5px] text-[#0F1115] placeholder:text-[#6B717E] focus:border-[#0F1115] focus:outline-hidden"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label={zh ? "清空筛选" : "Clear filter"}
                  className="absolute end-1.5 grid size-6 place-items-center rounded-full bg-[#ECE8DF] text-[#31343D] hover:bg-[#0F1115] hover:text-white"
                >
                  <X className="size-3" aria-hidden />
                </button>
              ) : null}
            </label>

            <span className="hidden shrink-0 font-mono text-[11px] font-semibold tabular-nums text-[#6B717E] sm:inline">
              {effectiveShown} / {totalMatches}
            </span>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              aria-label={zh ? "排序方式" : "Sort waterfall"}
              className="h-9 shrink-0 cursor-pointer rounded-full border border-[rgba(15,17,21,0.12)] bg-white px-3 text-[12.5px] font-semibold text-[#0F1115] focus:border-[#0F1115] focus:outline-hidden"
            >
              <option value="featured">{zh ? "精选优先" : "Featured"}</option>
              <option value="receipts">{zh ? "证据最多" : "Most Receipts"}</option>
              <option value="upvoted">{zh ? "点赞最多" : "Most Upvoted"}</option>
              <option value="az">{zh ? "名称 A–Z" : "A–Z"}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Masonry Waterfall Container */}
      <div className="mx-auto max-w-[1440px] px-3.5 pb-10 pt-5 sm:px-6 lg:px-8">
        {totalMatches === 0 ? (
          <div className="rounded-3xl border border-dashed border-[rgba(15,17,21,0.16)] bg-white/75 px-6 py-16 text-center">
            <p className="font-display text-lg font-bold text-[#0F1115]">
              {zh ? "没有匹配的工具" : "No matching tools found"}
            </p>
            <p className="mt-1.5 text-sm text-[#4A4F5A]">
              {zh
                ? "试试清空关键词或切换回「全部」分类。"
                : "Try clearing the filter keyword or switching back to All categories."}
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory("all");
                setQuery("");
              }}
              className="fs-magnetic-btn mt-4 h-10 bg-[#0F1115] px-5 text-[13px] text-white hover:bg-[#232732]"
            >
              {zh ? "重置全部筛选" : "Reset filters"}
            </button>
          </div>
        ) : (
          <>
            {/* Top Fold Irregular Masonry (Pin #1 Sponsor + First 15 Cards) */}
            <div className={gridClass}>
              {topFoldCols.map((col, colIdx) => (
                <div key={`top-col-${colIdx}`} className="flex min-w-0 flex-col gap-3.5 sm:gap-4">
                  {col.map(renderSlot)}
                </div>
              ))}
            </div>

            {/* Full-Width Editorial Sponsor Band injected cleanly below initial fold */}
            {restCols.some((c) => c.length > 0) ? (
              <div className="my-7">
                <FeedFullWidthSponsorBand
                  sponsor={activeSponsor}
                  locale={locale}
                  bookedSlots={bookedSlots}
                  maxSlots={2}
                />
              </div>
            ) : null}

            {/* Seamless Infinite Shelf Masonry (auto-appends batches of 24 -> 225/225, ZERO Load More button!) */}
            {restCols.some((c) => c.length > 0) ? (
              <div className={gridClass}>
                {restCols.map((col, colIdx) => (
                  <div key={`rest-col-${colIdx}`} className="flex min-w-0 flex-col gap-3.5 sm:gap-4">
                    {col.map(renderSlot)}
                  </div>
                ))}
              </div>
            ) : null}

            {/* IntersectionObserver Sentinel & Breathing Status Whisper (NO Load More Button!) */}
            <div className="mt-8 flex flex-col items-center gap-3 py-4">
              <div ref={sentinelRef} aria-hidden className="h-1 w-full pointer-events-none" />
              <div
                role="status"
                aria-live="polite"
                className="inline-flex items-center gap-2 rounded-full border border-[rgba(15,17,21,0.09)] bg-white/88 px-4 py-2 font-mono text-[11.5px] font-medium text-[#4A4F5A] shadow-[0_2px_10px_-6px_rgba(15,17,21,0.12)]"
              >
                <span
                  aria-hidden
                  className={cn(
                    "size-2 rounded-full",
                    hasMore
                      ? "bg-[#0F8B5F] motion-safe:animate-pulse"
                      : "bg-[#6B717E]",
                  )}
                />
                <span className="tabular-nums">
                  {hasMore
                    ? zh
                      ? `已展示 ${effectiveShown} / ${totalMatches} 款已核验工具 · 向下滚动自动加载`
                      : `${effectiveShown} / ${totalMatches} verified tools · streaming automatically`
                    : zh
                      ? `已加载全部 ${totalMatches} 款已核验工具`
                      : `All ${totalMatches} verified tools loaded`}
                </span>
                {!hasMore ? (
                  <>
                    <span aria-hidden className="text-[rgba(15,17,21,0.2)]">·</span>
                    <button
                      type="button"
                      onClick={() => window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" })}
                      className="inline-flex cursor-pointer items-center gap-1 font-bold text-[#FF3D1F] hover:underline"
                    >
                      <span>{zh ? "返回顶部" : "Back to top"}</span>
                      <ArrowUp className="size-3" aria-hidden />
                    </button>
                  </>
                ) : null}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Xiaohongshu Split-Screen Immersive Lightbox Modal */}
      <ToolLightboxModal
        tool={activeLightboxTool}
        locale={locale}
        index={activeLightboxIndex}
        total={navList.length}
        onClose={() => setLightboxSlug(null)}
        onPrev={onLightboxPrev}
        onNext={onLightboxNext}
      />
    </section>
  );
}
