"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  Award,
  Check,
  Globe2,
  LayoutGrid,
  MonitorPlay,
  Play,
  ShieldCheck,
  Sparkles,
  Terminal,
} from "lucide-react";
import { useEffect, useId, useState } from "react";
import { ToolLogoPad } from "@/components/hotlink-image";
import { VerificationRing } from "@/components/verification-ring";
import { DUR_MICRO, EASE_BAY_OUT, SPRING_TACTILE } from "@/lib/motion-tokens";
import {
  extractCleanHost,
  type OfferTierKey,
} from "@/lib/offer-matrix";
import { cn } from "@/lib/utils";

export type PlacementPreviewTab = "hero" | "waterfall" | "profile" | "badge";

export function defaultPreviewTabForTier(tier: OfferTierKey): PlacementPreviewTab {
  if (tier === "featured-sponsor-30d" || tier === "launch-surge-bundle" || tier === "quarterly-pass") {
    return "hero";
  }
  if (tier === "category-sponsor-30d") return "waterfall";
  if (tier === "express-dofollow" || tier === "launch-geo-pack" || tier === "agency-5-pack") {
    return "profile";
  }
  return "badge";
}

const TABS: ReadonlyArray<{
  id: PlacementPreviewTab;
  label: string;
  labelZh: string;
  icon: typeof MonitorPlay;
}> = [
  { id: "hero", label: "TV Hero Banner #01", labelZh: "巨幅轮播 #01", icon: MonitorPlay },
  { id: "waterfall", label: "Waterfall Pin #1", labelZh: "瀑布流置顶 #1", icon: LayoutGrid },
  { id: "profile", label: "22-Lang Ad-Free", labelZh: "22 语种零广告", icon: Globe2 },
  { id: "badge", label: "Verified Badge", labelZh: "核验徽章", icon: Award },
] as const;

/**
 * Interactive daylight WYSIWYG placement previewer shared across `/checkout` and `/sponsor`.
 * Automatically fetches the real favicon for any valid Website URL via `ToolLogoPad`.
 */
export function LivePlacementPreviewer({
  toolName,
  websiteUrl,
  promoCode,
  tagline,
  activeTier,
  zh = false,
  compact = false,
  className,
}: {
  toolName?: string;
  websiteUrl?: string;
  promoCode?: string;
  tagline?: string;
  activeTier?: OfferTierKey;
  zh?: boolean;
  compact?: boolean;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const instanceId = useId();
  const [tab, setTab] = useState<PlacementPreviewTab>(
    activeTier ? defaultPreviewTabForTier(activeTier) : "hero",
  );
  const [userPickedTab, setUserPickedTab] = useState(false);

  useEffect(() => {
    if (!activeTier || userPickedTab) return;
    setTab(defaultPreviewTabForTier(activeTier));
  }, [activeTier, userPickedTab]);

  const cleanName = toolName?.trim() || (zh ? "你的 AI 视频工具" : "Your AI Video Tool");
  const cleanHost = extractCleanHost(websiteUrl) || "yourtool.ai";
  const cleanPromo = promoCode?.trim().toUpperCase() || "FRAMESTACK20";
  const cleanTagline =
    tagline?.trim() ||
    (zh
      ? "面向 Claude Code / Cursor 的远程 MCP 自动剪辑与云端渲染引擎。"
      : "Remote MCP server & cloud render API for automated cuts, captions & Premiere XML.");

  const hasHeroBadge =
    activeTier === "featured-sponsor-30d" ||
    activeTier === "launch-surge-bundle" ||
    activeTier === "quarterly-pass";
  const hasAdFree = activeTier !== "free" && activeTier !== "instant-skip";

  return (
    <div
      className={cn(
        "min-w-0 max-w-full overflow-hidden rounded-3xl border border-[#0F1115]/10 bg-white shadow-[0_14px_36px_-22px_rgba(15,17,21,0.16)]",
        className,
      )}
    >
      {/* Top Preview Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0F1115]/[0.08] bg-[#F8F6F1] px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-[#0F8B5F]" aria-hidden />
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#4A4F5A]">
            {zh ? "实时所见即所得预览" : "Live WYSIWYG Preview"}
          </span>
        </div>

        <div
          role="tablist"
          aria-label={zh ? "切换展示位预览" : "Switch placement preview"}
          className="flex max-w-full flex-wrap items-center gap-1"
        >
          {TABS.map((t) => {
            const Icon = t.icon;
            const selected = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  setTab(t.id);
                  setUserPickedTab(true);
                }}
                className={cn(
                  "relative inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[12px] font-semibold transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                  selected ? "text-[#0F1115]" : "text-[#6B717E] hover:text-[#0F1115]",
                )}
              >
                {selected ? (
                  <motion.span
                    layoutId={`fs-preview-tab-${instanceId}`}
                    transition={reduced ? { duration: 0 } : SPRING_TACTILE}
                    aria-hidden
                    className="absolute inset-0 rounded-full border border-[#0F1115]/12 bg-white shadow-[0_2px_6px_-2px_rgba(15,17,21,0.12)]"
                  />
                ) : null}
                <Icon className={cn("relative z-10 size-3.5", selected ? "text-[#FF3D1F]" : "")} aria-hidden />
                <span className="relative z-10">{zh ? t.labelZh : t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Preview Stage */}
      <div className={cn("relative bg-[#F5F3EE] p-4 sm:p-6", compact ? "min-h-[220px]" : "min-h-[250px]")}>
        <AnimatePresence mode="wait" initial={false}>
          {tab === "hero" ? (
            <motion.div
              key="hero"
              initial={reduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: DUR_MICRO, ease: EASE_BAY_OUT }}
              className="relative overflow-hidden rounded-2xl border border-[rgba(185,122,0,0.34)] bg-[linear-gradient(135deg,#FDF8EC_0%,#FFFFFF_52%,#F7F2E6_100%)] p-5 shadow-[0_18px_40px_-24px_rgba(185,122,0,0.35)] sm:p-6"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(185,122,0,0.35)] bg-[#FDF8EC] px-2.5 py-0.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#8F5E00]">
                    <Sparkles className="size-3" aria-hidden />
                    {zh ? "SPONSORED · 轮播 #01" : "SPONSORED · HERO #01"}
                  </span>
                  <span className="font-mono text-[11px] font-medium text-[#6B717E]">
                    {zh ? "全站限 2 席 · 30 天锁位" : "Max 2 sitewide · 30d pinned"}
                  </span>
                </div>
                <div className="flex items-center gap-1" aria-hidden>
                  <span className="h-1.5 w-6 rounded-full bg-[#B97A00]" />
                  <span className="size-1.5 rounded-full bg-[#0F1115]/15" />
                  <span className="size-1.5 rounded-full bg-[#0F1115]/15" />
                  <span className="size-1.5 rounded-full bg-[#0F1115]/15" />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] sm:items-center">
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <ToolLogoPad host={cleanHost} name={cleanName} size={48} />
                    <div className="min-w-0">
                      <p className="truncate font-display text-xl font-bold tracking-tight text-[#0F1115]">
                        {cleanName}
                      </p>
                      <p className="truncate font-mono text-[12px] text-[#6B717E]">{cleanHost}</p>
                    </div>
                  </div>
                  <p className="text-[14px] leading-relaxed text-[#4A4F5A]">{cleanTagline}</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex h-8 items-center gap-1 rounded-full bg-[#0F1115] px-4 text-[12px] font-semibold text-white">
                      {zh ? "访问官网" : "Visit Site"}
                      <ArrowUpRight className="size-3.5" aria-hidden />
                    </span>
                    <span className="inline-flex h-8 items-center rounded-full border border-[rgba(185,122,0,0.35)] bg-[#FDF8EC] px-3 font-mono text-[11px] font-bold text-[#8F5E00]">
                      CODE: {cleanPromo}
                    </span>
                  </div>
                </div>

                {/* Daylight Editorial Film-Frame Mockup */}
                <div className="relative flex aspect-16/10 flex-col justify-between overflow-hidden rounded-xl border border-[#0F1115]/10 bg-[linear-gradient(155deg,#FFFFFF_0%,#F0ECE2_100%)] p-3.5">
                  <div className="flex items-center justify-between font-mono text-[10px] text-[#6B717E]">
                    <span>01 / 05 SPOTLIGHT</span>
                    <span className="text-[#0F8B5F]">HD DEMO</span>
                  </div>
                  <div className="grid place-items-center">
                    <span className="grid size-11 place-items-center rounded-full border border-[#0F1115]/15 bg-white text-[#FF3D1F] shadow-sm">
                      <Play className="ms-0.5 size-4 fill-current" aria-hidden />
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-1 flex-1 rounded-full bg-[#0F1115]/10">
                      <span className="block h-full w-2/3 rounded-full bg-[#FF3D1F]" />
                    </span>
                    <span className="font-mono text-[10px] text-[#4A4F5A]">00:48</span>
                  </div>
                </div>
              </div>

              {!hasHeroBadge && activeTier ? (
                <p className="mt-4 rounded-xl border border-[rgba(185,122,0,0.28)] bg-white/90 px-3 py-2 text-[12.5px] font-medium text-[#8F5E00]">
                  {zh
                    ? "当前档位不含巨幅轮播 — 升级至 $199 全站精选 或 $299 新品全案即可解锁此位置。"
                    : "TV Hero Banner is included with $199 Featured TV, $299 Launch Surge, or $499 Quarterly Pass."}
                </p>
              ) : null}
            </motion.div>
          ) : tab === "waterfall" ? (
            <motion.div
              key="waterfall"
              initial={reduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: DUR_MICRO, ease: EASE_BAY_OUT }}
              className="mx-auto grid max-w-md gap-3"
            >
              <div className="rounded-2xl border border-[rgba(185,122,0,0.34)] bg-[linear-gradient(180deg,#FDF8EC_0%,#FFFFFF_55%)] p-5 shadow-[0_14px_32px_-18px_rgba(185,122,0,0.32)]">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full border border-[rgba(185,122,0,0.35)] bg-[#FDF8EC] px-2.5 py-0.5 font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#8F5E00]">
                    {zh ? "SPONSORED · 置顶 #1" : "SPONSORED · PIN #1"}
                  </span>
                  <span className="font-mono text-[11px] text-[#6B717E]">{cleanHost}</span>
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <ToolLogoPad host={cleanHost} name={cleanName} size={36} />
                  <p className="truncate font-display text-lg font-bold text-[#0F1115]">{cleanName}</p>
                </div>
                <p className="mt-2.5 text-[14px] leading-relaxed text-[#4A4F5A]">{cleanTagline}</p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[rgba(185,122,0,0.2)] pt-3">
                  <span className="rounded-full border border-[rgba(185,122,0,0.32)] bg-[#FDF8EC] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#8F5E00]">
                    {cleanPromo}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#FF3D1F]">
                    {zh ? "访问官网" : "Visit site"}
                    <ArrowUpRight className="size-3.5" aria-hidden />
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-[#0F1115]/8 bg-white/75 px-4 py-2.5 text-[12px] text-[#6B717E]">
                <span>{zh ? "#2 自然目录工具" : "#2 Organic directory tool"}</span>
                <span className="font-mono">rel=&quot;noopener&quot;</span>
              </div>
            </motion.div>
          ) : tab === "profile" ? (
            <motion.div
              key="profile"
              initial={reduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: DUR_MICRO, ease: EASE_BAY_OUT }}
              className="rounded-2xl border border-[#0F1115]/10 bg-white p-5 shadow-[0_10px_28px_-18px_rgba(15,17,21,0.16)]"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#0F1115]/[0.08] pb-4">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <ToolLogoPad host={cleanHost} name={cleanName} size={48} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-display text-lg font-bold text-[#0F1115]">{cleanName}</p>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#E9F6F0] px-2 py-0.5 font-mono text-[10.5px] font-bold text-[#0F8B5F]">
                        <Check className="size-3 stroke-[2.5]" aria-hidden />
                        {hasAdFree ? (zh ? "零广告 · Dofollow" : "AD-FREE · DOFOLLOW") : "LISTED"}
                      </span>
                    </div>
                    <p className="break-words font-mono text-[11.5px] text-[#6B717E]">
                      {cleanHost} · EN · 中文 · JA · DE · +18
                    </p>
                  </div>
                </div>
                <VerificationRing verified={12} total={15} size={48} strokeWidth={4} />
              </div>

              <div className="mt-4 grid min-w-0 gap-3 sm:grid-cols-2">
                <div className="min-w-0 overflow-hidden rounded-xl border border-[#0F1115]/8 bg-[#F8F6F1] p-3">
                  <p className="mb-1.5 flex items-center gap-1.5 font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#1E4DFF]">
                    <Terminal className="size-3.5 shrink-0" aria-hidden />
                    MCP / CLI Quickstart
                  </p>
                  <code className="block break-all font-mono text-[11.5px] text-[#0F1115]">
                    npx -y @{cleanHost.split(".")[0] || "tool"}/mcp
                  </code>
                </div>
                <div className="flex flex-col justify-between rounded-xl border border-[#0F8B5F]/25 bg-[#E9F6F0]/65 p-3">
                  <p className="flex items-center gap-1.5 font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#0F8B5F]">
                    <ShieldCheck className="size-3.5" aria-hidden />
                    {zh ? "零竞品干扰" : "Zero Rival Ads"}
                  </p>
                  <p className="text-[12px] font-medium text-[#0F1115]">
                    {zh ? "已屏蔽展示广告与竞品赞助位" : "Display ads & competitor banners disabled"}
                  </p>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="badge"
              initial={reduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: DUR_MICRO, ease: EASE_BAY_OUT }}
              className="flex flex-col items-center justify-center gap-5 py-3"
            >
              <div className="flex flex-wrap items-center justify-center gap-4">
                <div className="flex flex-col items-center gap-2 rounded-2xl border border-[#0F1115]/10 bg-white p-4 shadow-xs">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/badges/listed-on-framestack-light.svg"
                    alt="Listed on FrameStack light badge"
                    width={184}
                    height={50}
                    className="h-auto w-[184px]"
                  />
                  <span className="font-mono text-[11px] font-medium text-[#4A4F5A]">
                    {zh ? "亮色官网 / README 版" : "Light theme / Docs"}
                  </span>
                </div>
                <div className="flex flex-col items-center gap-2 rounded-2xl border border-[#0F1115]/10 bg-[#1B1D22] p-4 shadow-xs">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/badges/listed-on-framestack-dark.svg"
                    alt="Listed on FrameStack dark badge"
                    width={184}
                    height={50}
                    className="h-auto w-[184px]"
                  />
                  <span className="font-mono text-[11px] font-medium text-white/75">
                    {zh ? "暗色页脚 / Landing 版" : "Dark footer / Landing"}
                  </span>
                </div>
              </div>
              <p className="text-center font-mono text-[12px] text-[#4A4F5A]">
                /api/badge/{cleanName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "your-tool"} ·{" "}
                {zh ? "随单永久免费附赠" : "Included with every tier"}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
