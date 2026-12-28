"use client";

import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Bot,
  Check,
  ChevronDown,
  Clapperboard,
  Copy,
  Cpu,
  ExternalLink,
  Film,
  GitCompare,
  Layers,
  Loader2,
  Mic,
  RefreshCw,
  Share2,
  Sparkles,
  Wand2,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AttrBadge } from "@/components/attr-badge";
import { Crumbs } from "@/components/crumbs";
import { ToolLogoPad } from "@/components/hotlink-image";
import { TerminalCodeBlock } from "@/components/terminal-code-block";
import { VerificationRing } from "@/components/verification-ring";
import { localePrefix } from "@/i18n/config";
import type {
  RecommendBudget,
  RecommendResult,
  StackNodeOption,
  StackPipelineNode,
} from "@/lib/recommend-engine";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

const DAYLIGHT_SCOPE =
  "min-w-0 bg-[#F5F3EE] text-[#0F1115] [--background:43_26%_95%] [--foreground:220_18%_7%] [--card:0_0%_100%] [--card-foreground:220_18%_7%] [--muted:40_19%_91%] [--muted-foreground:220_10%_38%] [--border:38_18%_87%] [--primary:8_100%_56%] [--primary-foreground:0_0%_100%]";

const GOALS = [
  {
    id: "shorts-reels",
    labelEn: "Shorts / Reels",
    labelZh: "短视频 / Reels 切片",
    descEn: "Clip long video, burn captions, reframe 9:16",
    descZh: "长视频智能切片、动态字幕、9:16 构图",
    query: "Viral shorts and reels clipping with auto captions and 9:16 reframe",
    icon: Clapperboard,
  },
  {
    id: "podcast-youtube",
    labelEn: "Podcast / YouTube",
    labelZh: "播客 / YouTube 长视频",
    descEn: "Silence removal, multicam cuts, chapters",
    descZh: "去静音气口粗剪、多机位与章节切分",
    query: "Podcast and YouTube talking-head editing with silence removal and rough cut",
    icon: Mic,
  },
  {
    id: "faceless-auto",
    labelEn: "Faceless Automation",
    labelZh: "无人脸自动化出片",
    descEn: "Script, voiceover, B-roll, programmatic render",
    descZh: "脚本、配音、素材编排与批量渲染",
    query: "Faceless video automation pipeline with script, voice, and API rendering",
    icon: Wand2,
  },
  {
    id: "product-demo",
    labelEn: "Product Demo",
    labelZh: "产品演示 / 发布会",
    descEn: "Screen recordings, zooms, Remotion motion",
    descZh: "录屏精修、丝滑运镜与 Remotion 动效",
    query: "Software product demo and launch trailer with Remotion and motion polish",
    icon: Film,
  },
  {
    id: "nle-post",
    labelEn: "NLE Post-Production",
    labelZh: "达芬奇 / PR 专业后期",
    descEn: "Export XML / FCPXML / Resolve timelines",
    descZh: "导出 XML / FCPXML / Resolve 原生时间线",
    query: "DaVinci Resolve and Premiere Pro NLE plugin workflow with timeline XML export",
    icon: Layers,
  },
  {
    id: "agent-pipeline",
    labelEn: "Agent Pipeline",
    labelZh: "AI Agent / MCP 流水线",
    descEn: "Claude / Cursor MCP control + CLI/API render",
    descZh: "Claude / Cursor MCP 编排与 CLI/API 渲染",
    query: "Autonomous AI agent video editing pipeline via MCP server, CLI, and API",
    icon: Bot,
  },
] as const;

const CONTROL_CHIPS = [
  { id: "no-code", labelEn: "Browser Studio", labelZh: "浏览器工作台" },
  { id: "plugin", labelEn: "NLE Plugin", labelZh: "NLE 插件" },
  { id: "mcp", labelEn: "MCP", labelZh: "MCP 协议" },
  { id: "api-cli", labelEn: "API / CLI", labelZh: "API / CLI" },
] as const;

type BudgetUiOption = "free" | "under-30" | "pro" | "local";

const BUDGET_OPTIONS: Array<{
  id: BudgetUiOption;
  labelEn: string;
  labelZh: string;
  subEn: string;
  subZh: string;
}> = [
  { id: "free", labelEn: "Free / OSS", labelZh: "免费 / 开源", subEn: "$0 tiers & open source", subZh: "零成本与开源工具" },
  { id: "under-30", labelEn: "Indie <$30/mo", labelZh: "个人 <$30/月", subEn: "Freemium & one-time", subZh: "轻量订阅或买断" },
  { id: "pro", labelEn: "Team / API", labelZh: "团队 / API", subEn: "Scale & programmatic", subZh: "批量渲染与商业 API" },
  { id: "local", labelEn: "Local Offline", labelZh: "本地离线", subEn: "Desktop & self-hosted", subZh: "桌面端与私有部署" },
];

const QUICK_PROMPTS = [
  {
    en: "Free open-source silence cutter for DaVinci Resolve",
    zh: "适合达芬奇的免费开源去静音粗剪工具链",
  },
  {
    en: "Remotion MCP pipeline for automated product demos",
    zh: "用 Remotion MCP 自动化生成产品演示视频",
  },
  {
    en: "Talking-head podcast editor exporting Premiere XML",
    zh: "口播播客剪辑并导出 Premiere XML 时间线",
  },
] as const;

function isZhLocale(locale: Locale): boolean {
  return locale === "zh" || locale === "zh-Hant";
}

function estimateCostFromOptions(selected: StackNodeOption[], zh: boolean): {
  estimatedMonthlyUsd: number;
  label: string;
  note: string;
  allFree: boolean;
} {
  let allFree = true;
  let hasPaidOnly = false;
  let estimated = 0;

  for (const p of selected) {
    if (p.openSource || p.pricingModel.includes("free-oss") || p.freeTier === true || p.pricingModel.includes("freemium")) {
      estimated += 0;
    } else if (p.pricingModel.includes("usage-based") || p.pricingModel.includes("credits")) {
      allFree = false;
      hasPaidOnly = true;
      estimated += 15;
    } else if (p.pricingModel.includes("subscription")) {
      allFree = false;
      hasPaidOnly = true;
      estimated += 24;
    } else {
      allFree = false;
      estimated += 19;
    }
  }

  if (allFree) {
    return {
      estimatedMonthlyUsd: 0,
      label: zh ? "$0/月（开源或已核验免费档）" : "$0/mo (OSS / verified free tiers)",
      note: zh
        ? "当前 3 个节点均标注支持开源或官网免费档，可零成本起步。"
        : "All 3 selected tools list open-source licenses or verified free tiers.",
      allFree: true,
    };
  }

  return {
    estimatedMonthlyUsd: estimated,
    label: hasPaidOnly
      ? zh
        ? `约 $${estimated}/月（参考）`
        : `~$${estimated}/mo est.`
      : zh
        ? `$0–$${Math.max(estimated, 20)}/月（参考）`
        : `$0–$${Math.max(estimated, 20)}/mo est.`,
    note: zh
      ? "基于官网已核验计费模式动态估算；精确价格取决于渲染时长与用量。"
      : "Directional estimate recalculated live from verified pricing models; vendor usage tiers vary.",
    allFree: false,
  };
}

function buildSnippetsClient(
  nodes: Array<{ step: string; stageLabel: string; stageLabelZh: string; option: StackNodeOption; roleSummary: string; handoff: string | null }>,
  title: string,
  zh: boolean,
): { mcpJson: string; cli: string; markdown: string } {
  const mcpServers: Record<string, unknown> = {};
  for (const n of nodes) {
    const opt = n.option;
    if (opt.controlSurface.includes("mcp")) {
      mcpServers[opt.slug] = {
        command: "npx",
        args: ["-y", opt.slug],
        docs: opt.url,
      };
    }
  }
  if (Object.keys(mcpServers).length === 0 && nodes.length > 0) {
    mcpServers["framestack-catalog"] = {
      command: "npx",
      args: ["-y", "framestack-mcp"],
      stackTools: nodes.map((n) => n.option.slug),
    };
  }

  const cliLines = [`# ${title}`];
  for (const n of nodes) {
    const label = zh ? n.stageLabelZh : n.stageLabel;
    if (n.option.slug === "auto-editor") {
      cliLines.push(`# ${n.step} ${label}: auto-editor`);
      cliLines.push("pip install auto-editor && auto-editor input.mp4 --export resolve");
    } else if (n.option.controlSurface.includes("mcp")) {
      cliLines.push(`# ${n.step} ${label}: ${n.option.name} (MCP)`);
      cliLines.push(`npx -y ${n.option.slug} # docs: ${n.option.url}`);
    } else {
      cliLines.push(`# ${n.step} ${label}: ${n.option.name}`);
      cliLines.push(`# Official setup: ${n.option.url}`);
    }
  }

  const mdLines = [
    `## ${title}`,
    "",
    ...nodes.map(
      (n) =>
        `- **${n.step} ${zh ? n.stageLabelZh : n.stageLabel}**: [${n.option.name}](${n.option.url}) — ${n.roleSummary}${
          n.handoff ? ` → *${n.handoff}*` : ""
        }`,
    ),
    "",
    zh
      ? `> 由 FrameStack 核验目录生成（累计 ${nodes.reduce((sum, n) => sum + n.option.verifiedCount, 0)} 条官网证据）。`
      : `> Built with FrameStack verified catalog (${nodes.reduce((sum, n) => sum + n.option.verifiedCount, 0)} vendor-page receipts).`,
  ];

  return {
    mcpJson: JSON.stringify({ mcpServers }, null, 2),
    cli: cliLines.join("\n"),
    markdown: mdLines.join("\n"),
  };
}

function RecommendBuilderInner({ locale }: { locale: Locale }) {
  const zh = isZhLocale(locale);
  const prefix = localePrefix(locale);
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [selectedGoal, setSelectedGoal] = useState<string>("");
  const [selectedControls, setSelectedControls] = useState<string[]>([]);
  const [budgetUi, setBudgetUi] = useState<BudgetUiOption | null>(null);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<RecommendResult | null>(null);
  // Active swapped option slug per step (`01`, `02`, `03`)
  const [swappedSlugs, setSwappedSlugs] = useState<Record<string, string>>({});
  const [openSwapStep, setOpenSwapStep] = useState<string | null>(null);

  const [sharing, setSharing] = useState(false);
  const [shareResult, setShareResult] = useState<{ id: string; url: string; storage: string } | null>(null);
  const [shareError, setShareError] = useState<string | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  const autoTriggeredRef = useRef(false);
  const pipelineRef = useRef<HTMLDivElement | null>(null);

  const toggleControl = (id: string) => {
    setSelectedControls((prev) => (prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]));
  };

  const buildStack = useCallback(
    async (overrides?: {
      query?: string;
      goal?: string;
      controls?: string[];
      budgetUi?: BudgetUiOption | null;
      scrollToResult?: boolean;
    }) => {
      const effectiveQuery = (overrides?.query ?? query).trim();
      const effectiveGoalId = overrides?.goal ?? selectedGoal;
      const effectiveGoalObj = GOALS.find((g) => g.id === effectiveGoalId);
      const effectiveControlsUi = overrides?.controls ?? selectedControls;
      const effectiveBudgetUi = overrides?.budgetUi !== undefined ? overrides.budgetUi : budgetUi;

      const expandedControls: string[] = [];
      for (const c of effectiveControlsUi) {
        if (c === "api-cli") {
          expandedControls.push("api", "cli");
        } else {
          expandedControls.push(c);
        }
      }

      const apiBudget: RecommendBudget =
        effectiveBudgetUi === "free"
          ? "free"
          : effectiveBudgetUi === "under-30"
            ? "under-30"
            : effectiveBudgetUi === "pro"
              ? "pro"
              : "any";

      const hosting =
        effectiveBudgetUi === "local"
          ? ["local-desktop", "open-source-self-host", "self-host", "desktop"]
          : [];

      setLoading(true);
      setErrorMsg(null);
      setShareResult(null);
      setShareError(null);
      setOpenSwapStep(null);

      try {
        const res = await fetch("/api/recommend", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "stack",
            query: effectiveQuery || effectiveGoalObj?.query || "",
            goal: effectiveGoalObj ? (zh ? effectiveGoalObj.labelZh : effectiveGoalObj.labelEn) : "",
            controls: expandedControls,
            budget: apiBudget,
            hosting,
            locale: zh ? "zh" : "en",
          }),
        });

        const data = (await res.json()) as RecommendResult & { error?: string };
        if (!res.ok) {
          setErrorMsg(data.error || (zh ? "暂时无法生成方案，请稍后重试。" : "Could not build stack. Please retry."));
          return;
        }

        setResult(data);
        setSwappedSlugs({});
        window.__fsTrack?.({ type: "ux", event: "stack_generated", locale });
        if (overrides?.scrollToResult) {
          window.setTimeout(() => {
            pipelineRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }, 80);
        }
      } catch {
        setErrorMsg(zh ? "网络请求失败，请检查连接后重试。" : "Network error while building your workflow stack.");
      } finally {
        setLoading(false);
      }
    },
    [query, selectedGoal, selectedControls, budgetUi, zh, locale],
  );

  // Track builder open + auto-run once when arriving via `?q=` (from Cmd+K workflow or Fork).
  useEffect(() => {
    window.__fsTrack?.({ type: "ux", event: "stack_builder_open", locale });
    const qParam = searchParams.get("q")?.trim();
    if (qParam && !autoTriggeredRef.current) {
      autoTriggeredRef.current = true;
      setQuery(qParam);
      void buildStack({ query: qParam });
    }
  }, [locale, searchParams, buildStack]);

  // Close Swap popover on outside click or Escape
  useEffect(() => {
    if (!openSwapStep) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenSwapStep(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openSwapStep]);

  // Hydrate currently selected option per pipeline node (honoring live swaps!).
  const activeNodes = useMemo(() => {
    if (!result?.nodes) return [];
    return result.nodes.map((node: StackPipelineNode) => {
      const options: StackNodeOption[] = [node.primary, ...node.alternatives];
      const chosenSlug = swappedSlugs[node.step];
      const chosen = options.find((o) => o.slug === chosenSlug) ?? node.primary;
      const isSwapped = chosen.slug !== node.primary.slug;
      const roleSummary = isSwapped
        ? zh
          ? `${chosen.name} 替代负责「${node.stageLabelZh}」：${chosen.summary.slice(0, 72)}`
          : `${chosen.name} handles ${node.stageLabel.toLowerCase()}: ${chosen.summary.slice(0, 96)}`
        : node.roleSummary;
      return {
        node,
        options,
        chosen,
        isSwapped,
        roleSummary,
      };
    });
  }, [result, swappedSlugs, zh]);

  const anySwapped = activeNodes.some((n) => n.isSwapped);

  const liveCost = useMemo(() => {
    if (activeNodes.length === 0) return null;
    if (!anySwapped && result?.cost) {
      return {
        estimatedMonthlyUsd: result.cost.estimatedMonthlyUsd ?? 0,
        label: zh ? result.cost.rangeLabelZh : result.cost.rangeLabel,
        note: zh ? result.cost.notesZh : result.cost.notes,
        allFree: result.cost.freeStackPossible,
      };
    }
    return estimateCostFromOptions(
      activeNodes.map((n) => n.chosen),
      zh,
    );
  }, [activeNodes, anySwapped, result, zh]);

  const liveSnippets = useMemo(() => {
    if (activeNodes.length === 0) return null;
    if (!anySwapped && result?.snippets) {
      return result.snippets;
    }
    return buildSnippetsClient(
      activeNodes.map((item) => ({
        step: item.node.step,
        stageLabel: item.node.stageLabel,
        stageLabelZh: item.node.stageLabelZh,
        option: item.chosen,
        roleSummary: item.roleSummary,
        handoff: item.node.handoffToNext,
      })),
      result?.stackTitle || (zh ? "3 步 AI 视频工作流" : "3-Step Verified AI Video Workflow"),
      zh,
    );
  }, [activeNodes, anySwapped, result, zh]);

  const handleShareStack = async () => {
    if (activeNodes.length < 2) return;
    setSharing(true);
    setShareError(null);
    setCopiedShare(false);
    try {
      const forkedFrom = searchParams.get("fork") || null;
      const res = await fetch("/api/stacks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: result?.stackTitle || (zh ? "自定义 3 步 AI 视频工作流" : "Custom 3-Step AI Video Stack"),
          notes: query.trim() || undefined,
          useCase: selectedGoal || undefined,
          locale: zh ? "zh" : "en",
          slugs: activeNodes.map((n) => n.chosen.slug),
          steps: activeNodes.map((n) => ({
            stage: `${n.node.step} ${zh ? n.node.stageLabelZh : n.node.stageLabel}`,
            slug: n.chosen.slug,
            role: n.roleSummary.slice(0, 150),
            ...(n.node.handoffToNext ? { handoff: n.node.handoffToNext.slice(0, 110) } : {}),
          })),
          estimatedMonthlyUsd: liveCost?.estimatedMonthlyUsd ?? null,
          source: forkedFrom ? "fork" : "ai_recommender",
          forkedFrom: forkedFrom && /^[A-Za-z0-9_-]{6,12}$/.test(forkedFrom) ? forkedFrom : null,
        }),
      });
      const data = (await res.json()) as { id?: string; url?: string; storage?: string; error?: string };
      if (!res.ok || !data.id || !data.url) {
        setShareError(data.error || (zh ? "生成分享链接失败，请重试。" : "Failed to create shareable stack link."));
        return;
      }
      setShareResult({ id: data.id, url: data.url, storage: data.storage || "stateless" });
      window.__fsTrack?.({ type: "ux", event: "stack_shared", locale });
    } catch {
      setShareError(zh ? "网络错误，未能保存工作流链接。" : "Network error while saving stack permalink.");
    } finally {
      setSharing(false);
    }
  };

  const copyShareUrl = async () => {
    if (!shareResult) return;
    const full = `${window.location.origin}${shareResult.url}`;
    try {
      await navigator.clipboard.writeText(full);
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const totalReceipts = activeNodes.reduce((sum, item) => sum + item.chosen.verifiedCount, 0);
  const compareHref =
    activeNodes.length >= 2
      ? `${prefix}/compare?tools=${encodeURIComponent(activeNodes.map((n) => n.chosen.slug).join(","))}`
      : `${prefix}/compare`;

  return (
    <div className={cn(DAYLIGHT_SCOPE, "pb-20 pt-8 sm:pt-12")}>
      <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8">
        {/* Crumbs */}
        <Crumbs
          items={[
            { name: zh ? "首页" : "Home", href: prefix || "/" },
            { name: zh ? "工作流选型器" : "Stack Builder" },
          ]}
        />

        {/* Editorial Hero Header */}
        <header className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF3D1F]/25 bg-[#FFF1EE] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#C82C13]">
                <Layers className="size-3.5" aria-hidden />
                {zh ? "3 步工作流编排" : "3-Click Workflow Builder"}
              </span>
              {result ? (
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-semibold",
                    result.engine === "hybrid-ai"
                      ? "border-[#1E4DFF]/25 bg-[#EEF2FF] text-[#1E4DFF]"
                      : "border-[#0F8B5F]/25 bg-[#E9F6F0] text-[#0F8B5F]",
                  )}
                >
                  {result.engine === "hybrid-ai" ? (
                    <Sparkles className="size-3" aria-hidden />
                  ) : (
                    <Cpu className="size-3" aria-hidden />
                  )}
                  <span>
                    {result.engine === "hybrid-ai"
                      ? "Hybrid AI"
                      : "Instant Match Engine"}
                  </span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0F1115]/10 bg-white px-3 py-1 font-mono text-[11px] font-medium text-[#4A4F5A]">
                  <Cpu className="size-3 text-[#0F8B5F]" aria-hidden />
                  <span>{zh ? "确定性匹配 · 可无缝升级 Hybrid AI" : "Instant Match Engine · Zero Fake AI"}</span>
                </span>
              )}
            </div>
            <h1 className="font-display text-[32px] font-bold leading-[1.08] tracking-[-0.03em] text-[#0F1115] sm:text-[44px]">
              {zh
                ? "组合你的 3 步 AI 视频剪辑工作流"
                : "Compose your 3\u2011step AI video stack"}
            </h1>
            <p className="text-[15.5px] leading-relaxed text-[#4A4F5A]">
              {zh
                ? "点选目标、控制方式与预算（或直接输入自然语言需求），自动串联经官网证据核验的工具节点，支持实时替换备选、一键复制 MCP/CLI 配置并生成永久分享链接。"
                : "Pick a goal, control surface, and budget — or describe your pipeline in plain language. Every node links to verified official-page receipts, swaps live with runner-ups, and exports real MCP/CLI config."}
            </p>
          </div>
          {result ? (
            <div className="shrink-0 rounded-2xl border border-[#0F1115]/10 bg-white px-4 py-3 text-start shadow-[0_2px_10px_-6px_rgba(15,17,21,0.12)] lg:max-w-xs">
              <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#6B717E]">
                {result.engine === "hybrid-ai" ? "Hybrid AI" : "Instant Match Engine"} · {result.elapsedMs}ms
                {result.cached ? " · cached" : ""}
              </p>
              <p className="mt-1 text-[12px] leading-snug text-[#4A4F5A]">{result.engineNotice}</p>
            </div>
          ) : null}
        </header>

        {/* Interactive Configurator Card */}
        <section
          aria-label={zh ? "工作流配置器" : "Workflow configurator"}
          className="mt-8 rounded-3xl border border-[#0F1115]/10 bg-white p-5 shadow-[0_12px_36px_-22px_rgba(15,17,21,0.18)] sm:p-7"
        >
          {/* Free-text natural-language input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void buildStack({ scrollToResult: true });
            }}
            className="space-y-6"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="stack-query-input"
                  className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6B717E]"
                >
                  {zh ? "01 · 描述你的剪辑流程（可选）" : "01 · Describe your workflow (optional)"}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_PROMPTS.map((p) => {
                    const text = zh ? p.zh : p.en;
                    return (
                      <button
                        key={p.en}
                        type="button"
                        onClick={() => {
                          setQuery(text);
                          void buildStack({ query: text, scrollToResult: true });
                        }}
                        className="cursor-pointer rounded-full border border-[#0F1115]/10 bg-[#F8F6F1] px-2.5 py-0.5 text-[11px] font-medium text-[#4A4F5A] transition-colors hover:border-[#FF3D1F]/35 hover:bg-[#FFF1EE] hover:text-[#0F1115]"
                      >
                        {text}
                      </button>
                    );
                  })}
                </div>
              </div>
              <textarea
                id="stack-query-input"
                rows={2}
                maxLength={240}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  zh
                    ? "例如：我需要把 1 小时播客自动去静音、出中文字幕，最后导出 DaVinci Resolve 时间线，最好免费开源…"
                    : "e.g. Auto-cut silence from 1h podcasts, burn dynamic captions, and export a DaVinci Resolve XML timeline — free or OSS preferred…"
                }
                className="mt-2.5 w-full resize-none rounded-2xl border border-[#0F1115]/12 bg-[#F8F6F1] px-4 py-3 text-[14.5px] leading-relaxed text-[#0F1115] placeholder:text-[#6B717E] focus:border-[#FF3D1F] focus:bg-white focus:outline-hidden"
              />
            </div>

            {/* 6 Visual Goal Tiles */}
            <div>
              <p className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6B717E]">
                {zh ? "02 · 选择核心目标（点选即刻推荐）" : "02 · Pick a goal (click to build instantly)"}
              </p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {GOALS.map((g) => {
                  const Icon = g.icon;
                  const active = selectedGoal === g.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setSelectedGoal(g.id);
                        void buildStack({ goal: g.id, scrollToResult: true });
                      }}
                      className={cn(
                        "group flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 text-start transition-all",
                        active
                          ? "border-[#FF3D1F] bg-[#FFF4F1] shadow-[0_6px_18px_-12px_rgba(255,61,31,0.45)]"
                          : "border-[#0F1115]/10 bg-[#F8F6F1]/70 hover:border-[#0F1115]/25 hover:bg-white",
                      )}
                    >
                      <span
                        className={cn(
                          "grid size-9 shrink-0 place-items-center rounded-xl border transition-colors",
                          active
                            ? "border-[#FF3D1F]/25 bg-[#FF3D1F] text-white"
                            : "border-[#0F1115]/10 bg-white text-[#0F1115] group-hover:border-[#FF3D1F]/30 group-hover:text-[#FF3D1F]",
                        )}
                      >
                        <Icon className="size-4" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13.5px] font-semibold text-[#0F1115]">
                          {zh ? g.labelZh : g.labelEn}
                        </span>
                        <span className="mt-0.5 block text-[12px] leading-snug text-[#4A4F5A]">
                          {zh ? g.descZh : g.descEn}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Control Chips + Budget Selector + Submit */}
            <div className="grid gap-5 border-t border-[#0F1115]/[0.08] pt-5 lg:grid-cols-[1fr_1fr_auto] lg:items-end">
              <div>
                <p className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6B717E]">
                  {zh ? "控制方式（可多选）" : "Control Surface"}
                </p>
                <div className="flex flex-wrap gap-2">
                  {CONTROL_CHIPS.map((chip) => {
                    const active = selectedControls.includes(chip.id);
                    return (
                      <button
                        key={chip.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleControl(chip.id)}
                        className={cn(
                          "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-[12.5px] font-semibold transition-colors",
                          active
                            ? "border-[#1E4DFF] bg-[#EEF2FF] text-[#1E4DFF]"
                            : "border-[#0F1115]/12 bg-[#F8F6F1] text-[#4A4F5A] hover:border-[#0F1115]/30 hover:text-[#0F1115]",
                        )}
                      >
                        {active ? <Check className="size-3.5" aria-hidden /> : null}
                        <span>{zh ? chip.labelZh : chip.labelEn}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6B717E]">
                  {zh ? "预算 / 部署偏好" : "Budget & Hosting"}
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {BUDGET_OPTIONS.map((b) => {
                    const active = budgetUi === b.id;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setBudgetUi((prev) => (prev === b.id ? null : b.id))}
                        className={cn(
                          "cursor-pointer rounded-xl border px-2.5 py-2 text-start transition-colors",
                          active
                            ? "border-[#0F8B5F] bg-[#E9F6F0] text-[#0F8B5F]"
                            : "border-[#0F1115]/10 bg-[#F8F6F1] text-[#4A4F5A] hover:border-[#0F1115]/25 hover:text-[#0F1115]",
                        )}
                      >
                        <span className="block text-[12px] font-semibold">{zh ? b.labelZh : b.labelEn}</span>
                        <span className="block text-[11.5px] opacity-80">{zh ? b.subZh : b.subEn}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#FF3D1F] px-6 text-[14px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(255,61,31,0.55)] transition-all hover:bg-[#DF2B10] disabled:cursor-not-allowed disabled:opacity-65"
              >
                {loading ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                ) : (
                  <Sparkles className="size-4" aria-hidden />
                )}
                <span>{loading ? (zh ? "正在编排…" : "Building…") : zh ? "生成 3 步方案" : "Build My Stack"}</span>
              </button>
            </div>
          </form>

          {errorMsg ? (
            <div className="mt-4 rounded-2xl border border-[#C82C13]/25 bg-[#FFF1EE] px-4 py-3 text-[13px] font-medium text-[#C82C13]">
              {errorMsg}
            </div>
          ) : null}
        </section>

        {/* Results: Bright Luminous 3-Node Horizontal Pipeline */}
        <div ref={pipelineRef} className="mt-10 scroll-mt-20">
          {activeNodes.length > 0 && result ? (
            <div className="space-y-6">
              {/* Stack Heading Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-[24px] font-bold tracking-[-0.025em] text-[#0F1115]">
                      {result.stackTitle}
                    </h2>
                    {anySwapped ? (
                      <span className="rounded-full border border-[#1E4DFF]/25 bg-[#EEF2FF] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-[#1E4DFF]">
                        {zh ? "已自定义替换" : "Customized"}
                      </span>
                    ) : null}
                  </div>
                  <p className="font-mono text-[11.5px] text-[#4A4F5A]">
                    {zh
                      ? `共 ${totalReceipts} 条官网核验证据 · 点击节点底部「替换」可切换第 2/3 名备选`
                      : `${totalReceipts} verified vendor-page receipts · Use Swap ▾ on any card to test runner-ups`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void buildStack()}
                  disabled={loading}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#0F1115]/12 bg-white px-3.5 text-xs font-semibold text-[#0F1115] hover:border-[#0F1115]"
                >
                  <RefreshCw className={cn("size-3.5", loading && "animate-spin")} aria-hidden />
                  <span>{zh ? "重新匹配" : "Recompute"}</span>
                </button>
              </div>

              {/* 3-Node Pipeline Grid (Horizontal Desktop / Vertical Mobile) */}
              <div className="grid grid-cols-1 items-stretch gap-3 lg:grid-cols-[1fr_auto_1fr_auto_1fr]">
                {activeNodes.map((item, idx) => {
                  const { node, options, chosen, isSwapped, roleSummary } = item;
                  const menuOpen = openSwapStep === node.step;
                  return (
                    <div key={node.step} className="contents">
                      <article className="relative flex flex-col rounded-3xl border border-[#0F1115]/10 bg-white p-5 shadow-[0_6px_24px_-16px_rgba(15,17,21,0.16)] transition-shadow hover:shadow-[0_14px_34px_-18px_rgba(15,17,21,0.24)]">
                        {/* Step header */}
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="rounded-full bg-[#FF3D1F] px-2.5 py-0.5 font-mono text-[10.5px] font-bold tracking-[0.06em] text-white">
                              STEP {node.step}
                            </span>
                            <span className="font-mono text-[11px] font-semibold text-[#4A4F5A]">
                              {zh ? node.stageLabelZh : node.stageLabel}
                            </span>
                          </div>
                          <span
                            className={cn(
                              "shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10.5px] font-semibold tabular-nums",
                              chosen.matchPct >= 85
                                ? "border-[#0F8B5F]/25 bg-[#E9F6F0] text-[#0F8B5F]"
                                : "border-[#1E4DFF]/20 bg-[#EEF2FF] text-[#1E4DFF]",
                            )}
                          >
                            {chosen.matchPct}% {zh ? "匹配" : "match"}
                          </span>
                        </div>

                        {/* Tool identity */}
                        <div className="mt-4 flex items-start justify-between gap-2.5">
                          <Link
                            href={`${prefix}/tools/${chosen.slug}`}
                            className="group flex min-w-0 items-center gap-3"
                          >
                            <ToolLogoPad host={chosen.host} name={chosen.name} size={48} />
                            <div className="min-w-0">
                              <h3 className="truncate font-display text-[17px] font-bold leading-tight text-[#0F1115] group-hover:text-[#FF3D1F]">
                                {chosen.name}
                              </h3>
                              <p
                                dir="ltr"
                                className="truncate font-mono text-[11.5px] text-[#6B717E] [unicode-bidi:isolate]"
                              >
                                {chosen.host}
                              </p>
                            </div>
                          </Link>
                          <VerificationRing verified={chosen.verifiedCount} total={15} size={38} strokeWidth={3.8} />
                        </div>

                        {/* Receipt count */}
                        <div className="mt-3 flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center rounded-full border border-[#0F8B5F]/20 bg-[#E9F6F0] px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[#0F8B5F] tabular-nums">
                            ✓ {chosen.verifiedCount} {zh ? "条官网证据" : "receipts"}
                          </span>
                          {isSwapped ? (
                            <span className="rounded-full border border-[#1E4DFF]/20 bg-[#EEF2FF] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#1E4DFF]">
                              {zh ? "已切换" : "Swapped"}
                            </span>
                          ) : null}
                        </div>

                        {/* 2-line Rationale */}
                        <p className="mt-3 line-clamp-3 text-[13px] leading-[1.55] text-[#4A4F5A]">
                          {roleSummary}
                        </p>

                        {/* Capability Chips */}
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {chosen.controlSurface.slice(0, 2).map((ctrl) => (
                            <AttrBadge key={ctrl} value={ctrl} locale={locale} kind="control" />
                          ))}
                          {chosen.exports.slice(0, 1).map((exp) => (
                            <AttrBadge key={exp} value={exp} locale={locale} kind="export" />
                          ))}
                          {chosen.openSource ? (
                            <AttrBadge value="free-oss" locale={locale} kind="price" />
                          ) : chosen.freeTier === true ? (
                            <AttrBadge value={zh ? "免费档" : "Free tier"} locale={locale} kind="price" raw />
                          ) : null}
                        </div>

                        {/* Handoff cue */}
                        {node.handoffToNext ? (
                          <p className="mt-3.5 rounded-xl border border-[#0F1115]/[0.07] bg-[#F8F6F1] px-3 py-2 text-[11.5px] leading-snug text-[#4A4F5A]">
                            <span className="font-mono font-semibold text-[#0F1115]">
                              {zh ? "衔接 → " : "Handoff → "}
                            </span>
                            {node.handoffToNext}
                          </p>
                        ) : null}

                        {/* Bottom Actions + Swap Popover */}
                        <div className="mt-auto pt-4">
                          <div className="flex items-center justify-between gap-2 border-t border-[#0F1115]/[0.08] pt-3.5">
                          <div className="relative">
                            <button
                              type="button"
                              aria-expanded={menuOpen}
                              onClick={() => setOpenSwapStep((prev) => (prev === node.step ? null : node.step))}
                              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-[#0F1115]/14 bg-[#F8F6F1] px-3 font-mono text-[11px] font-semibold text-[#0F1115] transition-colors hover:border-[#FF3D1F] hover:bg-[#FFF4F1]"
                            >
                              <span>{zh ? "替换" : "Swap"}</span>
                              <ChevronDown
                                className={cn("size-3 transition-transform", menuOpen && "rotate-180")}
                                aria-hidden
                              />
                            </button>

                            {menuOpen ? (
                              <div
                                role="menu"
                                className="absolute bottom-10 start-0 z-30 w-64 rounded-2xl border border-[#0F1115]/12 bg-white p-1.5 shadow-[0_20px_50px_-14px_rgba(15,17,21,0.28)]"
                              >
                                <p className="px-2.5 pb-1 pt-1 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#6B717E]">
                                  {zh ? "备选工具（实时重算成本）" : "Runner-ups (live recalculation)"}
                                </p>
                                {options.map((opt, optIdx) => {
                                  const selected = opt.slug === chosen.slug;
                                  return (
                                    <button
                                      key={opt.slug}
                                      type="button"
                                      role="menuitem"
                                      onClick={() => {
                                        setSwappedSlugs((prev) => ({ ...prev, [node.step]: opt.slug }));
                                        setOpenSwapStep(null);
                                        setShareResult(null);
                                        window.__fsTrack?.({ type: "ux", event: "stack_node_swap", locale });
                                      }}
                                      className={cn(
                                        "flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-start transition-colors",
                                        selected ? "bg-[#FFF4F1]" : "hover:bg-[#F8F6F1]",
                                      )}
                                    >
                                      <ToolLogoPad host={opt.host} name={opt.name} size={22} />
                                      <span className="min-w-0 flex-1">
                                        <span className="block truncate text-[12.5px] font-semibold text-[#0F1115]">
                                          {opt.name}
                                        </span>
                                        <span className="font-mono text-[10px] text-[#6B717E]">
                                          #{optIdx + 1} · {opt.matchPct}% · ✓{opt.verifiedCount}
                                        </span>
                                      </span>
                                      {selected ? <Check className="size-3.5 text-[#FF3D1F]" aria-hidden /> : null}
                                    </button>
                                  );
                                })}
                              </div>
                            ) : null}
                          </div>

                          <div className="flex items-center gap-1.5">
                            <Link
                              href={`${prefix}/tools/${chosen.slug}`}
                              className="inline-flex h-8 items-center gap-1 rounded-full border border-[#0F1115]/12 bg-white px-2.5 text-[11.5px] font-semibold text-[#0F1115] hover:border-[#0F1115]"
                            >
                              <span>{zh ? "详情" : "Specs"}</span>
                            </Link>
                            <a
                              href={`/go/${encodeURIComponent(chosen.slug)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex h-8 items-center gap-1 rounded-full bg-[#0F1115] px-2.5 text-[11.5px] font-semibold text-white hover:bg-[#FF3D1F]"
                            >
                              <span>{zh ? "官网" : "Visit"}</span>
                              <ArrowUpRight className="size-3" aria-hidden />
                            </a>
                          </div>
                          </div>
                        </div>
                      </article>

                      {idx < activeNodes.length - 1 ? (
                        <div
                          aria-hidden
                          className="flex items-center justify-center py-1 lg:px-0.5 lg:py-0"
                        >
                          <span className="grid size-8 place-items-center rounded-full border border-[#0F1115]/10 bg-white text-[#FF3D1F] shadow-sm">
                            <ArrowRight className="hidden size-4 lg:block rtl:rotate-180" />
                            <ArrowDown className="size-4 lg:hidden" />
                          </span>
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>

              {/* Tasteful Native Official Stack Partner Slot */}
              <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#B97A00]/28 bg-[#FDF8EC] p-5 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#B97A00]/30 bg-white/85 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#8F5E00]">
                      <Sparkles className="size-3" aria-hidden />
                      {zh ? "官方工作流合作席位 · Sponsored" : "Official Stack Partner · Sponsored"}
                    </span>
                    <span className="font-mono text-[10.5px] text-[#6B717E]">
                      {zh ? "编辑防火墙：不影响推荐算法" : "Editorial Firewall: never alters match ranking"}
                    </span>
                  </div>
                  <p className="text-[14px] font-semibold text-[#0F1115]">
                    {zh
                      ? "希望你的工具作为官方核验节点被 ChatGPT / Claude 与开发者工作流引用？"
                      : "Want your tool verified across FrameStack's catalog, MCP server & llms.txt citations?"}
                  </p>
                </div>
                <Link
                  href={`${prefix}/checkout?plan=launch-geo-pack`}
                  className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#0F1115] px-5 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#FF3D1F]"
                >
                  <span>{zh ? "Launch & GEO 包 · $49" : "Launch & GEO Pack · $49"}</span>
                  <ArrowRight className="size-3.5" aria-hidden />
                </Link>
              </div>

              {/* Action Strip: Cost Summary + Share My Stack + TerminalCodeBlock */}
              <section className="space-y-5 rounded-3xl border border-[#0F1115]/10 bg-white p-5 shadow-[0_10px_30px_-20px_rgba(15,17,21,0.16)] sm:p-6">
                <div className="flex flex-col justify-between gap-4 border-b border-[#0F1115]/[0.08] pb-5 lg:flex-row lg:items-center">
                  <div className="space-y-1">
                    <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#6B717E]">
                      {zh ? "组合成本估算" : "Combined Monthly Estimate"}
                    </span>
                    <div className="flex flex-wrap items-baseline gap-2.5">
                      <span className="font-display text-[26px] font-bold tracking-[-0.03em] text-[#0F1115] tabular-nums">
                        {liveCost?.label}
                      </span>
                      {liveCost?.allFree ? (
                        <span className="rounded-full border border-[#0F8B5F]/25 bg-[#E9F6F0] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-[#0F8B5F]">
                          {zh ? "可 $0 跑通" : "Zero-cost possible"}
                        </span>
                      ) : null}
                    </div>
                    <p className="text-[12.5px] text-[#4A4F5A]">{liveCost?.note}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      href={compareHref}
                      className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#0F1115]/14 bg-[#F8F6F1] px-4 text-[12.5px] font-semibold text-[#0F1115] hover:border-[#0F1115]"
                    >
                      <GitCompare className="size-3.5" aria-hidden />
                      <span>{zh ? "对比这 3 款" : "Compare All 3"}</span>
                    </Link>

                    <button
                      type="button"
                      onClick={handleShareStack}
                      disabled={sharing}
                      className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-[#FF3D1F] px-5 text-[12.5px] font-semibold text-white shadow-[0_6px_18px_-8px_rgba(255,61,31,0.5)] transition-colors hover:bg-[#DF2B10] disabled:opacity-60"
                    >
                      {sharing ? (
                        <Loader2 className="size-3.5 animate-spin" aria-hidden />
                      ) : (
                        <Share2 className="size-3.5" aria-hidden />
                      )}
                      <span>{zh ? "分享我的工作流" : "Share My Stack"}</span>
                    </button>
                  </div>
                </div>

                {/* Share Permalink Output */}
                {shareResult ? (
                  <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#0F8B5F]/25 bg-[#E9F6F0] px-4 py-3 sm:flex-row sm:items-center">
                    <div className="min-w-0 space-y-0.5">
                      <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#0F8B5F]">
                        {shareResult.storage === "neon"
                          ? zh
                            ? "永久分享链接已生成（Neon 短链）"
                            : "Shareable Permalink Created (Neon)"
                          : zh
                            ? "便携分享链接已生成（无状态 Token）"
                            : "Portable Share Link Created (Stateless Token)"}
                      </p>
                      <p dir="ltr" className="truncate font-mono text-[12px] font-medium text-[#0F1115]">
                        {shareResult.url}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={copyShareUrl}
                        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-[#0F8B5F]/30 bg-white px-3 text-xs font-semibold text-[#0F8B5F] hover:bg-[#0F8B5F] hover:text-white"
                      >
                        {copiedShare ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
                        <span>{copiedShare ? (zh ? "已复制" : "Copied") : zh ? "复制链接" : "Copy URL"}</span>
                      </button>
                      <Link
                        href={shareResult.url}
                        className="inline-flex h-8 items-center gap-1 rounded-full bg-[#0F1115] px-3 text-xs font-semibold text-white hover:bg-[#FF3D1F]"
                      >
                        <span>{zh ? "打开" : "Open"}</span>
                        <ExternalLink className="size-3" aria-hidden />
                      </Link>
                    </div>
                  </div>
                ) : null}

                {shareError ? (
                  <p className="rounded-xl border border-[#C82C13]/25 bg-[#FFF1EE] px-4 py-2.5 text-xs font-medium text-[#C82C13]">
                    {shareError}
                  </p>
                ) : null}

                {/* Light Archival TerminalCodeBlock: MCP JSON | CLI / Install | Markdown */}
                {liveSnippets ? (
                  <TerminalCodeBlock
                    title={zh ? "工作流配置与安装指令" : "Stack Configuration"}
                    copyLabel={zh ? "复制" : "Copy"}
                    copiedLabel={zh ? "已复制" : "Copied"}
                    tabs={[
                      {
                        id: "mcp",
                        label: "MCP JSON",
                        code: liveSnippets.mcpJson,
                        language: "json",
                        note: zh
                          ? "可直接粘贴至 Claude Desktop / Cursor MCP 配置。"
                          : "Drop into Claude Desktop, Cursor, or Codex MCP settings.",
                      },
                      {
                        id: "cli",
                        label: "CLI / Install",
                        code: liveSnippets.cli,
                        language: "bash",
                      },
                      {
                        id: "md",
                        label: "Markdown",
                        code: liveSnippets.markdown,
                        language: "text",
                      },
                    ]}
                  />
                ) : null}
              </section>
            </div>
          ) : (
            /* Empty Archival Preview Encouraging First Click (zero idle serverless invocations!) */
            <div className="rounded-3xl border border-dashed border-[#0F1115]/14 bg-white/75 p-8 text-center sm:p-10">
              <div className="mx-auto grid max-w-2xl grid-cols-3 items-center gap-3">
                {[
                  { step: "01", en: "Ingest & Rough Cut", zh: "粗剪 / 去静音" },
                  { step: "02", en: "Edit & Captions", zh: "剪辑 / 字幕" },
                  { step: "03", en: "MCP & Export", zh: "MCP / 导出" },
                ].map((s) => (
                  <div
                    key={s.step}
                    className="rounded-2xl border border-[#0F1115]/[0.08] bg-[#F8F6F1] px-3 py-4 text-center"
                  >
                    <span className="font-mono text-[10px] font-bold text-[#FF3D1F]">STEP {s.step}</span>
                    <p className="mt-1 text-[12px] font-semibold text-[#0F1115] sm:text-[13px]">
                      {zh ? s.zh : s.en}
                    </p>
                  </div>
                ))}
              </div>
              <p className="mx-auto mt-5 max-w-md text-[14px] leading-relaxed text-[#4A4F5A]">
                {zh
                  ? "点击上方任意「核心目标」卡片或输入需求，即可在 1 秒内生成基于官网真实证据的 3 步视频工作流与配置代码。"
                  : "Click any Goal tile above or type your workflow requirement to assemble a verified 3-node pipeline with live Swap options and copyable MCP/CLI config."}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function RecommendView({ locale }: { locale: Locale }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] bg-[#F5F3EE] px-6 py-16 text-center font-mono text-sm text-[#6B717E]">
          Loading Stack Builder…
        </div>
      }
    >
      <RecommendBuilderInner locale={locale} />
    </Suspense>
  );
}
