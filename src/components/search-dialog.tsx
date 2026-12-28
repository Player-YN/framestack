"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  Check,
  CornerDownLeft,
  Cpu,
  GitCompare,
  Layers,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Workflow,
  Wrench,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AttrBadge } from "@/components/attr-badge";
import { useCompare } from "@/components/compare/compare-context";
import { HotlinkImage, ToolLogoPad } from "@/components/hotlink-image";
import { StudioPoster } from "@/components/studio-poster";
import { VerificationRing } from "@/components/verification-ring";
import sponsorsJson from "@/data/sponsors.json" with { type: "json" };
import { localePrefix } from "@/i18n/config";
import {
  loadSearchEngine,
  type FrameStackSearchEngine,
  type GroupedSearchResult,
  type SearchCard,
  type SearchCompareHit,
  type SearchMatchItem,
  type SearchWorkflowPreset,
} from "@/lib/search-engine";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

interface StaticSponsorRow {
  slot: string;
  name: string;
  url: string;
  tagline: string;
  taglineZh?: string;
  promoCode?: string;
  toolSlug?: string;
  start: string;
  end: string;
}

const POPULAR_CHIPS = [
  {
    query: "Best free silence cutter for DaVinci",
    labelEn: "Best free silence cutter for DaVinci",
    labelZh: "DaVinci 免费去静音剪辑",
  },
  {
    query: "MCP for Remotion",
    labelEn: "MCP for Remotion",
    labelZh: "Remotion MCP",
  },
  {
    query: "AI avatar API",
    labelEn: "AI avatar API",
    labelZh: "AI 数字人 API",
  },
  {
    query: "达芬奇本地离线插件",
    labelEn: "达芬奇本地离线插件",
    labelZh: "达芬奇本地离线插件",
  },
] as const;

type RowEntry =
  | { kind: "partner"; key: string; sponsor: StaticSponsorRow | null }
  | { kind: "tool"; key: string; section: "top" | "tools" | "mcp" | "skill"; item: SearchMatchItem }
  | { kind: "compare"; key: string; compare: SearchCompareHit }
  | { kind: "workflow"; key: string; workflow: SearchWorkflowPreset }
  | { kind: "action"; key: string; label: string; sublabel: string; href?: string; onRun?: () => void };

function isZhLocale(locale: Locale): boolean {
  return locale === "zh" || locale === "zh-Hant";
}

function getActivePartnerSponsor(): StaticSponsorRow | null {
  const today = new Date().toISOString().slice(0, 10);
  const list = Array.isArray(sponsorsJson) ? (sponsorsJson as unknown as StaticSponsorRow[]) : [];
  const preferredOrder = ["featured-1", "featured-2", "carousel-1", "carousel-2", "carousel"];
  for (const slot of preferredOrder) {
    const found = list.find(
      (s) =>
        s &&
        s.slot === slot &&
        /^https:\/\//.test(s.url) &&
        s.name &&
        s.tagline &&
        s.start <= today &&
        today <= s.end,
    );
    if (found) return found;
  }
  return null;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Pure React token highlighter (zero `dangerouslySetInnerHTML`). */
function HighlightText({ text, tokens }: { text: string; tokens: readonly string[] }) {
  if (!text || tokens.length === 0) return <>{text}</>;
  const cleanTokens = [...new Set(tokens.map((t) => t.trim()).filter((t) => t.length >= 2))]
    .sort((a, b) => b.length - a.length)
    .slice(0, 8);
  if (cleanTokens.length === 0) return <>{text}</>;

  const regex = new RegExp(`(${cleanTokens.map(escapeRegExp).join("|")})`, "gi");
  const parts = text.split(regex);
  if (parts.length === 1) return <>{text}</>;

  return (
    <>
      {parts.map((part, idx) =>
        idx % 2 === 1 ? (
          <mark
            key={idx}
            className="rounded-[4px] bg-[#FF3D1F]/14 px-0.5 font-semibold text-[#0F1115]"
          >
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  );
}

function ToolRowPills({ card }: { card: SearchCard }) {
  const pills: Array<{ label: string; cls: string }> = [];
  if (card.controlSurface.includes("mcp")) {
    pills.push({ label: "MCP", cls: "border-[#1E4DFF]/20 bg-[#EEF2FF] text-[#1E4DFF]" });
  }
  if (card.controlSurface.includes("api") && pills.length < 2) {
    pills.push({ label: "API", cls: "border-[#0C6E63]/20 bg-[#EBF7F5] text-[#0C6E63]" });
  }
  if (card.openSource && pills.length < 2) {
    pills.push({ label: "OSS", cls: "border-[#0F8B5F]/20 bg-[#E9F6F0] text-[#0F8B5F]" });
  } else if (card.freeTier === true && pills.length < 2) {
    pills.push({ label: "Free", cls: "border-[#0F8B5F]/20 bg-[#E9F6F0] text-[#0F8B5F]" });
  }
  return (
    <span className="flex shrink-0 items-center gap-1">
      {pills.map((p) => (
        <span
          key={p.label}
          dir="ltr"
          className={cn(
            "rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-semibold leading-none [unicode-bidi:isolate]",
            p.cls,
          )}
        >
          {p.label}
        </span>
      ))}
    </span>
  );
}

function SectionLabel({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-center gap-1.5 px-2.5 pb-1 pt-2.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#6B717E]">
      {icon}
      <span>{children}</span>
    </div>
  );
}

function trackUx(event: string, locale: Locale) {
  if (typeof window !== "undefined") {
    window.__fsTrack?.({ type: "ux", event, locale });
  }
}

/**
 * Bright Archival Raycast Split-Pane `Cmd+K` Spotlight.
 * Powered by static client-side `MiniSearch` + `Uint32Array` bitset (`/search/index-{locale}.json`),
 * zero serverless `/api/search` invocations.
 */
export function SearchDialog({
  open,
  onOpenChange,
  toolCount,
  categories,
  locale,
  onApply,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  toolCount: number;
  categories: Array<{ slug: string; name: string }>;
  locale: Locale;
  onApply: () => void;
}) {
  const router = useRouter();
  const prefix = localePrefix(locale);
  const zh = isZhLocale(locale);
  const compare = useCompare();

  const [query, setQuery] = useState("");
  const [engine, setEngine] = useState<FrameStackSearchEngine | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const itemRefs = useRef<Map<string, HTMLElement>>(new Map());
  const trackedQueryRef = useRef("");

  const activePartner = useMemo(() => getActivePartnerSponsor(), []);

  // Preload static search index immediately on mount & when dialog opens.
  useEffect(() => {
    let cancelled = false;
    if (!engine) {
      if (open) setLoading(true);
      setLoadError(false);
      loadSearchEngine(locale)
        .then((loaded) => {
          if (!cancelled) {
            setEngine(loaded);
            setLoadError(false);
          }
        })
        .catch(() => {
          if (!cancelled && open) setLoadError(true);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }
    return () => {
      cancelled = true;
    };
  }, [locale, open, engine]);

  useEffect(() => {
    if (open) {
      trackUx("search_open", locale);
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      setQuery("");
      trackedQueryRef.current = "";
    }
  }, [open, locale]);

  const trimmed = query.trim();

  const result: GroupedSearchResult | null = useMemo(() => {
    if (!engine) return null;
    return engine.search(trimmed, { limit: 16 });
  }, [engine, trimmed]);

  // Lightweight debounced UX telemetry for non-empty searches (zero PII, zero raw text stored).
  useEffect(() => {
    if (!open || !result || trimmed.length < 2) return;
    if (trackedQueryRef.current === trimmed) return;
    const timer = window.setTimeout(() => {
      trackedQueryRef.current = trimmed;
      trackUx(result.total === 0 ? "search_zero_hit" : "search_query", locale);
    }, 450);
    return () => window.clearTimeout(timer);
  }, [open, result, trimmed, locale]);

  // Flatten grouped results into a deterministic ordered list for keyboard navigation.
  const sections = useMemo(() => {
    const out: Array<{ id: string; title: string; icon: ReactNode; rows: RowEntry[] }> = [];
    if (!result) return out;

    if (!trimmed) {
      out.push({
        id: "partner",
        title: zh ? "精选合作伙伴" : "Featured Partner",
        icon: <Sparkles className="size-3 text-[#B97A00]" aria-hidden />,
        rows: [{ kind: "partner", key: "partner:slot-9", sponsor: activePartner }],
      });

      if (result.mcpServers.length > 0) {
        out.push({
          id: "mcp-top",
          title: zh ? "热门 MCP 服务器" : "Top MCP Servers",
          icon: <Cpu className="size-3 text-[#1E4DFF]" aria-hidden />,
          rows: result.mcpServers.slice(0, 4).map((item) => ({
            kind: "tool" as const,
            key: `mcp:${item.card.slug}`,
            section: "mcp" as const,
            item,
          })),
        });
      }

      if (result.tools.length > 0) {
        const seen = new Set(result.mcpServers.slice(0, 4).map((m) => m.card.slug));
        const popularTools = result.tools.filter((t) => !seen.has(t.card.slug)).slice(0, 5);
        if (popularTools.length > 0) {
          out.push({
            id: "tools-popular",
            title: zh ? "官网核验证据最多" : "Most Verified Receipts",
            icon: <Wrench className="size-3 text-[#0F8B5F]" aria-hidden />,
            rows: popularTools.map((item) => ({
              kind: "tool" as const,
              key: `tool:${item.card.slug}`,
              section: "tools" as const,
              item,
            })),
          });
        }
      }

      out.push({
        id: "actions",
        title: zh ? "快捷操作" : "Quick Actions",
        icon: <ArrowRight className="size-3 text-[#6B717E]" aria-hidden />,
        rows: [
          {
            kind: "action",
            key: "act:recommend",
            label: zh ? "3 步工作流选型器 (/recommend)" : "3-Click Workflow Stack Builder (/recommend)",
            sublabel: zh ? "按目标、控制方式与预算组合工具链" : "Compose a 3-node verified pipeline",
            href: `${prefix}/recommend`,
          },
          {
            kind: "action",
            key: "act:compare",
            label: zh ? "A vs B 实测对比矩阵" : "Side-by-Side A vs B Compares",
            sublabel: zh ? "逐项核验导出、价格与 MCP 能力" : "Compare receipts, exports & pricing",
            href: `${prefix}/compare`,
          },
          {
            kind: "action",
            key: "act:submit",
            label: zh ? "提交你的 AI 视频工具" : "Submit your AI video tool",
            sublabel: zh ? "免费排队或 $49 Launch & GEO 包" : "Free queue or $49 Launch & GEO Pack",
            onRun: () => {
              onOpenChange(false);
              setQuery("");
              onApply();
            },
          },
        ],
      });

      return out;
    }

    // Active query grouped sections:
    // Top Match · Tools · MCP Servers · Agent Skills · A vs B Compares · Workflows
    if (result.topMatch) {
      out.push({
        id: "top",
        title: zh ? "最佳匹配" : "Top Match",
        icon: <Sparkles className="size-3 text-[#FF3D1F]" aria-hidden />,
        rows: [
          {
            kind: "tool",
            key: `top:${result.topMatch.card.slug}`,
            section: "top",
            item: result.topMatch,
          },
        ],
      });
    }

    const topSlug = result.topMatch?.card.slug;
    const otherTools = result.tools.filter((m) => m.card.slug !== topSlug).slice(0, 7);
    if (otherTools.length > 0) {
      out.push({
        id: "tools",
        title: zh ? `工具 (${result.total})` : `Tools (${result.total})`,
        icon: <Wrench className="size-3 text-[#0F1115]" aria-hidden />,
        rows: otherTools.map((item) => ({
          kind: "tool" as const,
          key: `tools:${item.card.slug}`,
          section: "tools" as const,
          item,
        })),
      });
    }

    const mcpRows = result.mcpServers.slice(0, 4);
    if (mcpRows.length > 0) {
      out.push({
        id: "mcp",
        title: zh ? "MCP 服务器" : "MCP Servers",
        icon: <Cpu className="size-3 text-[#1E4DFF]" aria-hidden />,
        rows: mcpRows.map((item) => ({
          kind: "tool" as const,
          key: `mcp:${item.card.slug}`,
          section: "mcp" as const,
          item,
        })),
      });
    }

    const skillRows = result.agentSkills.slice(0, 4);
    if (skillRows.length > 0) {
      out.push({
        id: "skills",
        title: zh ? "Agent 技能" : "Agent Skills",
        icon: <Bot className="size-3 text-[#0C6E63]" aria-hidden />,
        rows: skillRows.map((item) => ({
          kind: "tool" as const,
          key: `skill:${item.card.slug}`,
          section: "skill" as const,
          item,
        })),
      });
    }

    if (result.compares.length > 0) {
      out.push({
        id: "compares",
        title: zh ? "A vs B 对比" : "A vs B Compares",
        icon: <GitCompare className="size-3 text-[#C82C13]" aria-hidden />,
        rows: result.compares.slice(0, 3).map((compareHit) => ({
          kind: "compare" as const,
          key: `cmp:${compareHit.slug}`,
          compare: compareHit,
        })),
      });
    }

    if (result.workflows.length > 0) {
      out.push({
        id: "workflows",
        title: zh ? "推荐工作流" : "Workflows",
        icon: <Workflow className="size-3 text-[#8F5E00]" aria-hidden />,
        rows: result.workflows.slice(0, 3).map((workflow) => ({
          kind: "workflow" as const,
          key: `wf:${workflow.id}`,
          workflow,
        })),
      });
    }

    return out;
  }, [result, trimmed, zh, activePartner, prefix, onOpenChange, onApply]);

  const flatRows = useMemo(() => sections.flatMap((s) => s.rows), [sections]);

  useEffect(() => {
    setActiveIndex(0);
  }, [trimmed]);

  useEffect(() => {
    if (flatRows.length > 0 && activeIndex >= flatRows.length) {
      setActiveIndex(0);
    }
  }, [flatRows.length, activeIndex]);

  const activeRow = flatRows[activeIndex] ?? null;

  useEffect(() => {
    if (!activeRow) return;
    const node = itemRefs.current.get(activeRow.key);
    node?.scrollIntoView({ block: "nearest" });
  }, [activeRow]);

  const closeAndNavigate = useCallback(
    (href: string) => {
      onOpenChange(false);
      setQuery("");
      router.push(href);
    },
    [onOpenChange, router],
  );

  const activateRow = useCallback(
    (row: RowEntry) => {
      trackUx("search_result_click", locale);
      if (row.kind === "tool") {
        closeAndNavigate(`${prefix}/tools/${row.item.card.slug}`);
      } else if (row.kind === "compare") {
        closeAndNavigate(`${prefix}/compare/${row.compare.slug}`);
      } else if (row.kind === "workflow") {
        closeAndNavigate(
          `${prefix}/recommend?q=${encodeURIComponent(zh ? row.workflow.goalZh : row.workflow.goal)}`,
        );
      } else if (row.kind === "partner") {
        if (row.sponsor) {
          window.open(row.sponsor.url, "_blank", "noopener,noreferrer");
          onOpenChange(false);
        } else {
          closeAndNavigate(`${prefix}/checkout?plan=launch-geo-pack`);
        }
      } else if (row.kind === "action") {
        if (row.onRun) row.onRun();
        else if (row.href) closeAndNavigate(row.href);
      }
    },
    [closeAndNavigate, locale, onOpenChange, prefix, zh],
  );

  const toggleCompareForCard = useCallback(
    (card: SearchCard) => {
      compare.toggle({
        slug: card.slug,
        name: card.name,
        host: card.host,
        thumb: card.thumb,
        categories: card.categories,
        controlSurface: card.controlSurface,
      });
    },
    [compare],
  );

  const visitCard = useCallback(
    (card: SearchCard) => {
      window.__fsTrack?.({ type: "tool", slug: card.slug, metric: "outbound_clicks" });
      window.open(`/go/${encodeURIComponent(card.slug)}`, "_blank", "noopener,noreferrer");
    },
    [],
  );

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowDown") {
      if (flatRows.length === 0) return;
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flatRows.length);
      return;
    }
    if (event.key === "ArrowUp") {
      if (flatRows.length === 0) return;
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + flatRows.length) % flatRows.length);
      return;
    }
    if (event.key === "Enter" && activeRow) {
      if (event.metaKey || event.ctrlKey) {
        if (activeRow.kind === "tool") {
          event.preventDefault();
          visitCard(activeRow.item.card);
        }
        return;
      }
      event.preventDefault();
      activateRow(activeRow);
      return;
    }
    const isInputFocused = document.activeElement === inputRef.current;
    const lower = event.key.toLowerCase();
    // Plain C/V shortcuts trigger when not actively typing inside the query input (or with Alt+C / Alt+V anywhere).
    if (activeRow?.kind === "tool") {
      if (lower === "c" && ((!isInputFocused && !event.metaKey && !event.ctrlKey) || event.altKey)) {
        event.preventDefault();
        toggleCompareForCard(activeRow.item.card);
        return;
      }
      if (lower === "v" && ((!isInputFocused && !event.metaKey && !event.ctrlKey) || event.altKey)) {
        event.preventDefault();
        visitCard(activeRow.item.card);
      }
    }
  };

  const count = engine?.cards.length || toolCount;
  const activeToolCard = activeRow?.kind === "tool" ? activeRow.item.card : null;
  const isActiveCompared = activeToolCard ? compare.has(activeToolCard.slug) : false;

  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) setQuery("");
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[#0F1115]/28 backdrop-blur-md transition-opacity duration-150 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          onKeyDown={handleKeyDown}
          className="fixed left-1/2 top-[9dvh] z-50 flex h-[min(74dvh,620px)] w-[calc(100vw-1.5rem)] max-w-[920px] -translate-x-1/2 flex-col overflow-hidden rounded-3xl border border-[#0F1115]/10 bg-white text-[#0F1115] shadow-2xl outline-hidden duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 sm:top-[12dvh]"
        >
          <DialogPrimitive.Title className="sr-only">
            {zh ? "搜索 FrameStack 目录" : "Search FrameStack catalog"}
          </DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">
            {zh
              ? "客户端离线极速检索工具、MCP 服务器、Agent 技能与对比页"
              : "Instant client-side spotlight search across verified tools, MCP servers, skills, and comparisons."}
          </DialogPrimitive.Description>

          {/* Top Omnibar Input */}
          <div className="flex h-15 shrink-0 items-center gap-3 border-b border-[#0F1115]/[0.08] bg-white px-4 sm:px-5">
            <Search className="size-5 shrink-0 text-[#FF3D1F]" aria-hidden />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                zh
                  ? `极速搜索 ${count} 款工具、MCP、Resolve、去静音...`
                  : `Instant search across ${count} tools, MCP, Resolve, silence cutters...`
              }
              aria-label={zh ? "搜索工具与工作流" : "Search tools and workflows"}
              autoComplete="off"
              spellCheck={false}
              className="h-full min-w-0 flex-1 bg-transparent text-[15.5px] font-medium text-[#0F1115] placeholder:font-normal placeholder:text-[#6B717E] focus:outline-hidden"
            />

            {result && trimmed ? (
              <span
                dir="ltr"
                className="hidden shrink-0 items-center gap-1 rounded-full border border-[#0F8B5F]/20 bg-[#E9F6F0] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold tabular-nums text-[#0F8B5F] sm:inline-flex"
              >
                {result.elapsedMs < 1 ? "<1ms" : `${result.elapsedMs.toFixed(1)}ms`}
              </span>
            ) : null}

            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                aria-label={zh ? "清除搜索词" : "Clear search"}
                className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#6B717E] transition-colors hover:bg-[#F5F3EE] hover:text-[#0F1115]"
              >
                <X className="size-4" aria-hidden />
              </button>
            ) : null}

            <DialogPrimitive.Close
              type="button"
              aria-label={zh ? "关闭搜索" : "Close search"}
              className="inline-flex h-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#0F1115]/12 bg-[#F8F6F1] px-2 font-mono text-[10.5px] font-semibold text-[#4A4F5A] transition-colors hover:border-[#0F1115]/30 hover:text-[#0F1115]"
            >
              ESC
            </DialogPrimitive.Close>
          </div>

          {/* Split-Pane Main Body (58% Left / 42% Right on Desktop, 1-Col on Mobile) */}
          <div className="flex min-h-0 flex-1 overflow-hidden">
            {/* LEFT PANE: Instant Grouped Hits */}
            <div
              role="listbox"
              aria-label={zh ? "搜索结果" : "Search results"}
              className="fs-scrollbar flex h-full w-full flex-col overflow-y-auto bg-white p-2.5 md:w-[58%] md:border-e md:border-[#0F1115]/[0.08]"
            >
              {/* Popular Workflow Chips on Empty State */}
              {!trimmed ? (
                <div className="px-2 pb-2 pt-1">
                  <p className="mb-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#6B717E]">
                    {zh ? "热门搜索与工作流" : "Popular Workflows"}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {POPULAR_CHIPS.map((chip) => (
                      <button
                        key={chip.query}
                        type="button"
                        onClick={() => {
                          setQuery(chip.query);
                          inputRef.current?.focus();
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#0F1115]/10 bg-[#F8F6F1] px-2.5 py-1 text-[12px] font-medium text-[#4A4F5A] transition-colors hover:border-[#FF3D1F]/35 hover:bg-[#FFF1EE] hover:text-[#0F1115]"
                      >
                        <Search className="size-3 shrink-0 text-[#6B717E]" aria-hidden />
                        <span>{zh ? chip.labelZh : chip.labelEn}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {loading && !engine ? (
                <div className="flex flex-1 flex-col items-center justify-center gap-2.5 px-4 py-12 text-sm text-[#4A4F5A]">
                  <Loader2 className="size-5 animate-spin text-[#FF3D1F]" aria-hidden />
                  <span>{zh ? "正在加载离线极速索引…" : "Loading instant client search index…"}</span>
                </div>
              ) : loadError ? (
                <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-10 text-center">
                  <p className="text-sm font-medium text-[#0F1115]">
                    {zh ? "无法加载静态搜索索引。" : "Could not load the static search index."}
                  </p>
                  <button
                    type="button"
                    onClick={() => closeAndNavigate(`${prefix}/tools`)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#0F1115] px-4 py-2 text-xs font-semibold text-white hover:bg-[#FF3D1F]"
                  >
                    <span>{zh ? "前往工具目录" : "Open Directory"}</span>
                    <ArrowRight className="size-3.5" aria-hidden />
                  </button>
                </div>
              ) : trimmed && result && result.didYouMean ? (
                <div className="mx-2 mb-1.5 flex items-center justify-between gap-2 rounded-xl border border-[#B97A00]/22 bg-[#FDF8EC] px-3 py-2 text-xs text-[#4A4F5A]">
                  <span>
                    {zh ? "你是不是想找：" : "Did you mean: "}
                    <button
                      type="button"
                      onClick={() => {
                        setQuery(result.didYouMean ?? "");
                        inputRef.current?.focus();
                      }}
                      className="cursor-pointer font-semibold text-[#0F1115] underline decoration-[#FF3D1F] underline-offset-2 hover:text-[#FF3D1F]"
                    >
                      {result.didYouMean}
                    </button>
                    ?
                  </span>
                </div>
              ) : null}

              {/* Grouped Results */}
              {result && flatRows.length > 0 ? (
                (() => {
                  let runningIdx = 0;
                  return sections.map((section) => (
                    <div key={section.id} className="mb-1">
                      <SectionLabel icon={section.icon}>{section.title}</SectionLabel>
                      <div className="space-y-0.5">
                        {section.rows.map((row) => {
                          const rowIdx = runningIdx++;
                          const selected = rowIdx === activeIndex;

                          if (row.kind === "partner") {
                            const s = row.sponsor;
                            return (
                              <button
                                key={row.key}
                                ref={(el) => {
                                  if (el) itemRefs.current.set(row.key, el);
                                  else itemRefs.current.delete(row.key);
                                }}
                                type="button"
                                role="option"
                                aria-selected={selected}
                                onMouseEnter={() => setActiveIndex(rowIdx)}
                                onClick={() => activateRow(row)}
                                className={cn(
                                  "flex w-full cursor-pointer items-center gap-3 rounded-2xl border px-3 py-2.5 text-start transition-colors",
                                  selected
                                    ? "border-[#B97A00]/45 bg-[#FDF8EC] shadow-[0_2px_10px_-4px_rgba(185,122,0,0.22)]"
                                    : "border-[#B97A00]/22 bg-[#FDF8EC]/70 hover:border-[#B97A00]/40",
                                )}
                              >
                                <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-[#B97A00]/25 bg-white text-[#B97A00]">
                                  <Sparkles className="size-4" aria-hidden />
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="flex flex-wrap items-center gap-1.5">
                                    <span className="truncate text-[13.5px] font-semibold text-[#0F1115]">
                                      {s
                                        ? s.name
                                        : zh
                                          ? "赞助席位 #9 · 搜框首屏精选"
                                          : "Slot #9 · Reserve Spotlight Partner"}
                                    </span>
                                    <span className="rounded-full border border-[#B97A00]/30 bg-white/80 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#8F5E00]">
                                      {s ? (zh ? "赞助" : "Sponsored") : zh ? "空席" : "Open Slot"}
                                    </span>
                                  </span>
                                  <span className="block truncate text-[12px] text-[#4A4F5A]">
                                    {s
                                      ? zh && s.taglineZh
                                        ? s.taglineZh
                                        : s.tagline
                                      : zh
                                        ? "编辑防火墙保障：仅限展示标注，永不影响搜索相关性排序"
                                        : "Editorial firewall · Display-only label, never alters search ranking"}
                                  </span>
                                </span>
                                <ArrowUpRight className="size-4 shrink-0 text-[#8F5E00]" aria-hidden />
                              </button>
                            );
                          }

                          if (row.kind === "tool") {
                            const { card, matchedTokens } = row.item;
                            const isTop = row.section === "top";
                            return (
                              <button
                                key={row.key}
                                ref={(el) => {
                                  if (el) itemRefs.current.set(row.key, el);
                                  else itemRefs.current.delete(row.key);
                                }}
                                type="button"
                                role="option"
                                aria-selected={selected}
                                onMouseEnter={() => setActiveIndex(rowIdx)}
                                onClick={() => activateRow(row)}
                                className={cn(
                                  "flex w-full cursor-pointer items-center gap-3 rounded-2xl border px-3 py-2 text-start transition-colors",
                                  selected
                                    ? "border-[#FF3D1F]/30 bg-[#FFF4F1]"
                                    : isTop
                                      ? "border-[#0F1115]/[0.08] bg-[#F8F6F1] hover:bg-[#FFF4F1]"
                                      : "border-transparent hover:bg-[#F8F6F1]",
                                )}
                              >
                                <ToolLogoPad host={card.host} name={card.name} size={32} />
                                <span className="min-w-0 flex-1">
                                  <span className="flex items-center gap-1.5">
                                    <span className="truncate text-[13.5px] font-semibold text-[#0F1115]">
                                      <HighlightText text={card.name} tokens={matchedTokens} />
                                    </span>
                                    {card.verifiedCount > 0 ? (
                                      <span className="shrink-0 font-mono text-[10px] font-semibold tabular-nums text-[#0F8B5F]">
                                        ✓{card.verifiedCount}
                                      </span>
                                    ) : null}
                                  </span>
                                  <span
                                    dir="ltr"
                                    className="block truncate font-mono text-[11px] text-[#6B717E] [unicode-bidi:isolate]"
                                  >
                                    {card.host}
                                    {isTop && card.summary ? ` · ${card.summary.slice(0, 48)}` : ""}
                                  </span>
                                </span>
                                <ToolRowPills card={card} />
                                <CornerDownLeft
                                  className={cn(
                                    "size-3.5 shrink-0 text-[#FF3D1F] transition-opacity",
                                    selected ? "opacity-100" : "opacity-0",
                                  )}
                                  aria-hidden
                                />
                              </button>
                            );
                          }

                          if (row.kind === "compare") {
                            const { a, b } = row.compare;
                            return (
                              <button
                                key={row.key}
                                ref={(el) => {
                                  if (el) itemRefs.current.set(row.key, el);
                                  else itemRefs.current.delete(row.key);
                                }}
                                type="button"
                                role="option"
                                aria-selected={selected}
                                onMouseEnter={() => setActiveIndex(rowIdx)}
                                onClick={() => activateRow(row)}
                                className={cn(
                                  "flex w-full cursor-pointer items-center gap-3 rounded-2xl border px-3 py-2 text-start transition-colors",
                                  selected
                                    ? "border-[#FF3D1F]/30 bg-[#FFF4F1]"
                                    : "border-transparent hover:bg-[#F8F6F1]",
                                )}
                              >
                                <span className="flex shrink-0 -space-x-1.5">
                                  <ToolLogoPad host={a.host} name={a.name} size={22} />
                                  <ToolLogoPad host={b.host} name={b.name} size={22} />
                                </span>
                                <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-[#0F1115]">
                                  {a.name} <span className="font-mono text-[11px] font-normal text-[#6B717E]">vs</span>{" "}
                                  {b.name}
                                </span>
                                <span className="shrink-0 rounded-md border border-[#FF3D1F]/20 bg-[#FFF1EE] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#C82C13]">
                                  VS
                                </span>
                              </button>
                            );
                          }

                          if (row.kind === "workflow") {
                            const wf = row.workflow;
                            return (
                              <button
                                key={row.key}
                                ref={(el) => {
                                  if (el) itemRefs.current.set(row.key, el);
                                  else itemRefs.current.delete(row.key);
                                }}
                                type="button"
                                role="option"
                                aria-selected={selected}
                                onMouseEnter={() => setActiveIndex(rowIdx)}
                                onClick={() => activateRow(row)}
                                className={cn(
                                  "flex w-full cursor-pointer items-center gap-3 rounded-2xl border px-3 py-2 text-start transition-colors",
                                  selected
                                    ? "border-[#FF3D1F]/30 bg-[#FFF4F1]"
                                    : "border-transparent hover:bg-[#F8F6F1]",
                                )}
                              >
                                <span className="grid size-8 shrink-0 place-items-center rounded-[9px] border border-[#B97A00]/22 bg-[#FDF8EC] text-[#8F5E00]">
                                  <Layers className="size-4" aria-hidden />
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate text-[13px] font-semibold text-[#0F1115]">
                                    {zh ? wf.titleZh : wf.title}
                                  </span>
                                  <span className="block truncate text-[11.5px] text-[#4A4F5A]">
                                    {zh ? wf.goalZh : wf.goal}
                                  </span>
                                </span>
                                <ArrowRight className="size-3.5 shrink-0 text-[#6B717E]" aria-hidden />
                              </button>
                            );
                          }

                          return (
                            <button
                              key={row.key}
                              ref={(el) => {
                                if (el) itemRefs.current.set(row.key, el);
                                else itemRefs.current.delete(row.key);
                              }}
                              type="button"
                              role="option"
                              aria-selected={selected}
                              onMouseEnter={() => setActiveIndex(rowIdx)}
                              onClick={() => activateRow(row)}
                              className={cn(
                                "flex w-full cursor-pointer items-center gap-3 rounded-2xl border px-3 py-2 text-start transition-colors",
                                selected
                                  ? "border-[#0F1115]/15 bg-[#F8F6F1]"
                                  : "border-transparent hover:bg-[#F8F6F1]",
                              )}
                            >
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-[13px] font-medium text-[#0F1115]">
                                  {row.label}
                                </span>
                                <span className="block truncate text-[11px] text-[#6B717E]">
                                  {row.sublabel}
                                </span>
                              </span>
                              <ArrowRight className="size-3.5 shrink-0 text-[#6B717E]" aria-hidden />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ));
                })()
              ) : engine && trimmed ? (
                <div className="flex flex-1 flex-col items-start justify-center gap-4 px-4 py-8">
                  <div className="space-y-1">
                    <p className="text-[14.5px] font-semibold text-[#0F1115]">
                      {zh ? `未找到与「${trimmed}」直接匹配的工具` : `No exact catalog hits for "${trimmed}"`}
                    </p>
                    <p className="text-[13px] text-[#4A4F5A]">
                      {zh
                        ? "试试用自然语言进入 3 步工作流选型器，或浏览以下垂直分类。"
                        : "Try our Stack Builder with constraints, or jump straight to a category hub."}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      closeAndNavigate(`${prefix}/recommend?q=${encodeURIComponent(trimmed)}`)
                    }
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#FF3D1F] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#DF2B10]"
                  >
                    <Sparkles className="size-3.5" aria-hidden />
                    <span>{zh ? "用工作流选型器匹配" : "Match in Stack Builder"}</span>
                    <ArrowRight className="size-3.5" aria-hidden />
                  </button>
                  <div className="flex flex-wrap gap-1.5">
                    {categories.slice(0, 8).map((cat) => (
                      <button
                        key={cat.slug}
                        type="button"
                        onClick={() => closeAndNavigate(`${prefix}/category/${cat.slug}`)}
                        className="cursor-pointer rounded-full border border-[#0F1115]/10 bg-[#F8F6F1] px-3 py-1 text-xs font-medium text-[#4A4F5A] hover:border-[#0F1115]/30 hover:text-[#0F1115]"
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            {/* RIGHT PANE: Rich Live Preview Card (hidden <768px) */}
            <aside className="fs-scrollbar hidden h-full w-[42%] flex-col overflow-y-auto bg-[#F8F6F1] p-4 md:flex">
              {activeRow?.kind === "tool" ? (
                <ToolPreviewPane
                  card={activeRow.item.card}
                  locale={locale}
                  zh={zh}
                  isCompared={isActiveCompared}
                  onOpen={() => activateRow(activeRow)}
                  onCompare={() => toggleCompareForCard(activeRow.item.card)}
                  onVisit={() => visitCard(activeRow.item.card)}
                />
              ) : activeRow?.kind === "compare" ? (
                <ComparePreviewPane
                  compare={activeRow.compare}
                  zh={zh}
                  onOpen={() => activateRow(activeRow)}
                />
              ) : activeRow?.kind === "workflow" ? (
                <WorkflowPreviewPane
                  workflow={activeRow.workflow}
                  engine={engine}
                  zh={zh}
                  onOpen={() => activateRow(activeRow)}
                />
              ) : activeRow?.kind === "partner" ? (
                <PartnerPreviewPane
                  sponsor={activeRow.sponsor}
                  zh={zh}
                  onOpen={() => activateRow(activeRow)}
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[#0F1115]/12 bg-white/70 p-6 text-center">
                  <ToolLogoPad name="FS" size={48} className="border-[#0F1115]/10" />
                  <div className="space-y-1">
                    <p className="font-display text-[15px] font-bold text-[#0F1115]">
                      {activeRow?.kind === "action"
                        ? activeRow.label
                        : zh
                          ? "即时预览面板"
                          : "Live Preview Pane"}
                    </p>
                    <p className="text-[12.5px] leading-relaxed text-[#4A4F5A]">
                      {activeRow?.kind === "action"
                        ? activeRow.sublabel
                        : zh
                          ? "使用 ↑↓ 切换结果，实时查看真实产品封面、官网证据数与一键操作。"
                          : "Use ↑↓ to inspect real product covers, verified receipt counts, and quick actions."}
                    </p>
                  </div>
                  {activeRow?.kind === "action" ? (
                    <button
                      type="button"
                      onClick={() => activateRow(activeRow)}
                      className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#0F1115] px-4 py-2 text-xs font-semibold text-white hover:bg-[#FF3D1F]"
                    >
                      <span>{zh ? "前往" : "Open"}</span>
                      <ArrowRight className="size-3.5" aria-hidden />
                    </button>
                  ) : null}
                </div>
              )}
            </aside>
          </div>

          {/* Footer Keyboard Shortcut Legend */}
          <div className="flex h-10 shrink-0 items-center justify-between gap-3 border-t border-[#0F1115]/[0.08] bg-[#F5F3EE] px-4 text-[11px] text-[#4A4F5A]">
            <span className="hidden items-center gap-3 font-mono sm:flex">
              <span>↑↓ {zh ? "移动" : "Move"}</span>
              <span>↵ {zh ? "打开" : "Open"}</span>
              <span title={zh ? "非输入焦点或 Alt+C 触发" : "Press C outside input or Alt+C"}>
                C {zh ? "对比" : "Compare"}
              </span>
              <span title={zh ? "非输入焦点或 Alt+V 触发" : "Press V outside input or Alt+V"}>
                V {zh ? "访问" : "Visit"}
              </span>
              <span>Esc {zh ? "关闭" : "Close"}</span>
            </span>
            <span className="font-mono sm:hidden">
              {trimmed && result
                ? `${result.total} ${zh ? "条结果" : "hits"} · ${result.elapsedMs.toFixed(1)}ms`
                : `${count} ${zh ? "款工具" : "tools"}`}
            </span>
            <button
              type="button"
              onClick={() =>
                closeAndNavigate(
                  trimmed
                    ? `${prefix}/tools?q=${encodeURIComponent(trimmed)}#directory`
                    : `${prefix}/tools#directory`,
                )
              }
              className="inline-flex cursor-pointer items-center gap-1 font-mono text-[11px] font-semibold text-[#C82C13] underline-offset-4 hover:underline"
            >
              <span>
                {trimmed && result
                  ? zh
                    ? `在目录查看全部 ${result.total} 条`
                    : `View all ${result.total} in directory`
                  : zh
                    ? "打开完整目录"
                    : "Open full directory"}
              </span>
              <ArrowRight className="size-3" aria-hidden />
            </button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

function ToolPreviewPane({
  card,
  locale,
  zh,
  isCompared,
  onOpen,
  onCompare,
  onVisit,
}: {
  card: SearchCard;
  locale: Locale;
  zh: boolean;
  isCompared: boolean;
  onOpen: () => void;
  onCompare: () => void;
  onVisit: () => void;
}) {
  return (
    <div className="flex h-full flex-col">
      {/* Real 16:10 HotlinkImage Product Cover + luminous StudioPoster fallback */}
      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-2xl border border-[#0F1115]/10 bg-white shadow-[0_6px_20px_-14px_rgba(15,17,21,0.22)]">
        <HotlinkImage
          src={card.thumb}
          alt={card.name}
          width={480}
          height={300}
          eager
          className={cn(
            "size-full",
            card.thumb && /opengraph\.githubassets\.com/i.test(card.thumb)
              ? "bg-white object-contain p-2"
              : "object-cover object-top",
          )}
          fallback={
            <StudioPoster
              slug={card.slug}
              name={card.name}
              host={card.host}
              categories={card.categories}
              controlSurface={card.controlSurface}
            />
          }
        />
      </div>

      {/* Identity + Verified Receipt Ring */}
      <div className="mt-3.5 flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <ToolLogoPad host={card.host} name={card.name} size={48} />
          <div className="min-w-0">
            <h3 className="truncate font-display text-[17px] font-bold leading-tight tracking-[-0.02em] text-[#0F1115]">
              {card.name}
            </h3>
            <p
              dir="ltr"
              className="truncate font-mono text-[11.5px] font-medium text-[#6B717E] [unicode-bidi:isolate]"
            >
              {card.host}
            </p>
          </div>
        </div>
        <div className="shrink-0">
          <VerificationRing verified={card.verifiedCount} total={15} size={42} strokeWidth={4} />
        </div>
      </div>

      {/* Verified Receipts Count Pill */}
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1 rounded-full border border-[#0F8B5F]/20 bg-[#E9F6F0] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-[#0F8B5F] tabular-nums">
          ✓ {card.verifiedCount} {zh ? "条官网核验证据" : "verified receipts"}
        </span>
        {card.promoCode ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-[#B97A00]/25 bg-[#FDF8EC] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-[#8F5E00]">
            {card.promoCode}
          </span>
        ) : null}
      </div>

      {/* 2-line Summary */}
      <p className="mt-2.5 line-clamp-3 text-[13px] leading-[1.52] text-[#4A4F5A]">
        {card.summary}
      </p>

      {/* Capability Chips (`AttrBadge`) */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {card.controlSurface.slice(0, 3).map((ctrl) => (
          <AttrBadge key={`c-${ctrl}`} value={ctrl} locale={locale} kind="control" />
        ))}
        {card.exports.slice(0, 2).map((exp) => (
          <AttrBadge key={`e-${exp}`} value={exp} locale={locale} kind="export" />
        ))}
        {card.openSource ? (
          <AttrBadge value="free-oss" locale={locale} kind="price" />
        ) : card.freeTier === true ? (
          <AttrBadge value={zh ? "免费档" : "Free tier"} locale={locale} kind="price" raw />
        ) : null}
      </div>

      {/* Pinned Bottom Actions */}
      <div className="mt-auto flex items-center gap-2 border-t border-[#0F1115]/[0.08] pt-3.5">
        <button
          type="button"
          onClick={onOpen}
          className="inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#0F1115] px-3 text-[12px] font-semibold text-white transition-colors hover:bg-[#FF3D1F]"
        >
          <span className="font-mono text-[10.5px] opacity-75">↵</span>
          <span>{zh ? "打开详情" : "Open"}</span>
        </button>
        <button
          type="button"
          onClick={onCompare}
          aria-pressed={isCompared}
          className={cn(
            "inline-flex h-9 cursor-pointer items-center justify-center gap-1 rounded-full border px-3 text-[12px] font-semibold transition-colors",
            isCompared
              ? "border-[#FF3D1F] bg-[#FF3D1F] text-white"
              : "border-[#0F1115]/14 bg-white text-[#0F1115] hover:border-[#0F1115]",
          )}
        >
          {isCompared ? <Check className="size-3.5" aria-hidden /> : <Plus className="size-3.5" aria-hidden />}
          <span>{isCompared ? (zh ? "已对比" : "In Tray") : zh ? "对比" : "Compare"}</span>
        </button>
        <button
          type="button"
          onClick={onVisit}
          className="inline-flex h-9 cursor-pointer items-center justify-center gap-1 rounded-full border border-[#0F1115]/14 bg-white px-3 text-[12px] font-semibold text-[#0F1115] transition-colors hover:border-[#0F1115]"
        >
          <span>{zh ? "访问" : "Visit"}</span>
          <ArrowUpRight className="size-3.5" aria-hidden />
        </button>
      </div>
    </div>
  );
}

function ComparePreviewPane({
  compare,
  zh,
  onOpen,
}: {
  compare: SearchCompareHit;
  zh: boolean;
  onOpen: () => void;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="rounded-2xl border border-[#0F1115]/10 bg-white p-5">
        <span className="inline-flex items-center gap-1 rounded-full border border-[#FF3D1F]/20 bg-[#FFF1EE] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#C82C13]">
          <GitCompare className="size-3" aria-hidden />
          {zh ? "A vs B 实测对比" : "A vs B Comparison"}
        </span>
        <div className="mt-5 flex items-center justify-center gap-4">
          <div className="flex flex-col items-center gap-1.5 text-center">
            <ToolLogoPad host={compare.a.host} name={compare.a.name} size={56} />
            <span className="max-w-[110px] truncate text-xs font-semibold text-[#0F1115]">{compare.a.name}</span>
            <span className="font-mono text-[10px] text-[#0F8B5F]">✓{compare.a.verifiedCount}</span>
          </div>
          <span className="font-display text-lg font-bold text-[#6B717E]">VS</span>
          <div className="flex flex-col items-center gap-1.5 text-center">
            <ToolLogoPad host={compare.b.host} name={compare.b.name} size={56} />
            <span className="max-w-[110px] truncate text-xs font-semibold text-[#0F1115]">{compare.b.name}</span>
            <span className="font-mono text-[10px] text-[#0F8B5F]">✓{compare.b.verifiedCount}</span>
          </div>
        </div>
        <p className="mt-5 text-center text-[12.5px] leading-relaxed text-[#4A4F5A]">
          {zh
            ? "并排核验导出格式、MCP 控制面、免费档与官网原文证据。"
            : "Compare verified exports, MCP control surfaces, pricing models, and official receipts side by side."}
        </p>
      </div>
      <div className="mt-auto border-t border-[#0F1115]/[0.08] pt-3.5">
        <button
          type="button"
          onClick={onOpen}
          className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#0F1115] px-4 text-xs font-semibold text-white hover:bg-[#FF3D1F]"
        >
          <span>{zh ? "↵ 打开完整对比页" : "↵ Open Comparison"}</span>
        </button>
      </div>
    </div>
  );
}

function WorkflowPreviewPane({
  workflow,
  engine,
  zh,
  onOpen,
}: {
  workflow: SearchWorkflowPreset;
  engine: FrameStackSearchEngine | null;
  zh: boolean;
  onOpen: () => void;
}) {
  const steps = workflow.slugs
    .map((slug) => engine?.cardBySlug.get(slug))
    .filter((c): c is SearchCard => Boolean(c));
  return (
    <div className="flex h-full flex-col">
      <div className="rounded-2xl border border-[#0F1115]/10 bg-white p-5">
        <span className="inline-flex items-center gap-1 rounded-full border border-[#B97A00]/25 bg-[#FDF8EC] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#8F5E00]">
          <Workflow className="size-3" aria-hidden />
          {zh ? "预置 3 步工作流" : "Curated Stack Preset"}
        </span>
        <h3 className="mt-3 font-display text-[17px] font-bold leading-snug text-[#0F1115]">
          {zh ? workflow.titleZh : workflow.title}
        </h3>
        <p className="mt-1.5 text-[12.5px] text-[#4A4F5A]">
          {zh ? workflow.goalZh : workflow.goal}
        </p>
        <div className="mt-4 space-y-2">
          {steps.map((card, i) => (
            <div
              key={card.slug}
              className="flex items-center gap-2.5 rounded-xl border border-[#0F1115]/[0.08] bg-[#F8F6F1] px-3 py-2"
            >
              <span className="font-mono text-[10px] font-bold text-[#FF3D1F]">0{i + 1}</span>
              <ToolLogoPad host={card.host} name={card.name} size={22} />
              <span className="min-w-0 flex-1 truncate text-xs font-semibold text-[#0F1115]">{card.name}</span>
              <span className="font-mono text-[10px] text-[#0F8B5F]">✓{card.verifiedCount}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-auto border-t border-[#0F1115]/[0.08] pt-3.5">
        <button
          type="button"
          onClick={onOpen}
          className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#FF3D1F] px-4 text-xs font-semibold text-white hover:bg-[#DF2B10]"
        >
          <span>{zh ? "↵ 在选型器中打开" : "↵ Open in Stack Builder"}</span>
        </button>
      </div>
    </div>
  );
}

function PartnerPreviewPane({
  sponsor,
  zh,
  onOpen,
}: {
  sponsor: StaticSponsorRow | null;
  zh: boolean;
  onOpen: () => void;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="rounded-2xl border border-[#B97A00]/28 bg-[#FDF8EC] p-5">
        <span className="inline-flex items-center gap-1 rounded-full border border-[#B97A00]/30 bg-white/80 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#8F5E00]">
          <Sparkles className="size-3" aria-hidden />
          {sponsor
            ? zh
              ? "赞助合作伙伴"
              : "Sponsored Partner"
            : zh
              ? "Slot #9 · 精选曝光位开放中"
              : "Slot #9 · Open Featured Partner"}
        </span>
        <h3 className="mt-3 font-display text-[19px] font-bold leading-tight text-[#0F1115]">
          {sponsor
            ? sponsor.name
            : zh
              ? "让你的工具出现在每次 Cmd+K 搜索首屏"
              : "Place your tool at the top of Cmd+K"}
        </h3>
        <p className="mt-2 text-[13px] leading-relaxed text-[#4A4F5A]">
          {sponsor
            ? zh && sponsor.taglineZh
              ? sponsor.taglineZh
              : sponsor.tagline
            : zh
              ? "独立编辑防火墙：赞助仅作为明确标注的推荐位展示，绝不篡改官网证据、自然搜索排序或对比矩阵评分。"
              : "Protected by our Editorial Firewall: paid partner slots are clearly labeled and never alter search relevance ranking or verified receipts."}
        </p>
        {sponsor?.promoCode ? (
          <div className="mt-3 inline-flex items-center gap-2 rounded-lg border border-[#B97A00]/25 bg-white px-2.5 py-1 font-mono text-xs font-semibold text-[#8F5E00]">
            <span>CODE:</span>
            <span>{sponsor.promoCode}</span>
          </div>
        ) : null}
        <p className="mt-4 border-t border-[#B97A00]/18 pt-3 font-mono text-[10.5px] text-[#6B717E]">
          {zh
            ? "静态离线索引 · 零 /api/search 调用 · 严格标注 Sponsored"
            : "Static client index · Zero /api/search calls · Transparent labeling"}
        </p>
      </div>
      <div className="mt-auto border-t border-[#0F1115]/[0.08] pt-3.5">
        <button
          type="button"
          onClick={onOpen}
          className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#0F1115] px-4 text-xs font-semibold text-white hover:bg-[#FF3D1F]"
        >
          <span>
            {sponsor
              ? zh
                ? "↵ 访问赞助商官网"
                : "↵ Visit Partner"
              : zh
                ? "↵ 预订 Launch & GEO 包 ($49)"
                : "↵ Launch & GEO Pack ($49)"}
          </span>
        </button>
      </div>
    </div>
  );
}
