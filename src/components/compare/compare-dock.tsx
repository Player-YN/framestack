"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { ArrowRight, GitCompareArrows, Trash2, X } from "lucide-react";
import { useCompare } from "@/components/compare/compare-context";
import { ToolLogoPad } from "@/components/hotlink-image";
import { SPRING_TACTILE } from "@/lib/motion-tokens";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Floating bottom warm-glass spring Compare Tray Dock (`bg-[#FFFFFF]/92`).
 * Appears automatically whenever 1–3 tools are selected via `+ Compare` on any card.
 */
export function CompareTrayDock({ locale = "en" }: { locale?: Locale }) {
  const { items, maxItems, remove, clear, compareHref } = useCompare();
  const reduced = useReducedMotion();
  const zh = locale === "zh" || locale === "zh-Hant";

  return (
    <AnimatePresence>
      {items.length > 0 ? (
        <motion.aside
          key="fs-compare-dock"
          aria-label={zh ? "工具对比托盘" : "Tool comparison tray"}
          initial={reduced ? { opacity: 0 } : { y: 96, opacity: 0, scale: 0.96 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={reduced ? { opacity: 0 } : { y: 96, opacity: 0, scale: 0.96 }}
          transition={reduced ? { duration: 0.12 } : SPRING_TACTILE}
          className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-3 pb-[max(1rem,env(safe-area-inset-bottom))]"
        >
          <div className="pointer-events-auto flex w-full max-w-[700px] flex-wrap items-center gap-2.5 rounded-2xl border border-[#0F1115]/12 bg-white/92 p-2.5 shadow-[0_24px_60px_-16px_rgba(15,17,21,0.24),0_4px_14px_-6px_rgba(15,17,21,0.08)] backdrop-blur-xl sm:flex-nowrap sm:gap-3 sm:px-3.5 sm:py-2.5">
            {/* Count indicator */}
            <div className="flex shrink-0 items-center gap-2 pe-1">
              <span className="grid size-8 place-items-center rounded-xl border border-[#FF3D1F]/22 bg-[#FFF1EE] text-[#FF3D1F]">
                <GitCompareArrows className="size-4" aria-hidden />
              </span>
              <span className="font-mono text-xs font-semibold tabular-nums text-[#0F1115]">
                {items.length}/{maxItems}
              </span>
            </div>

            {/* Selected tool chips */}
            <div className="fs-no-scrollbar flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto">
              <AnimatePresence mode="popLayout" initial={false}>
                {items.map((item) => (
                  <motion.div
                    key={item.slug}
                    layout={!reduced}
                    initial={reduced ? { opacity: 1 } : { scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={reduced ? { opacity: 0 } : { scale: 0.8, opacity: 0 }}
                    transition={reduced ? { duration: 0.1 } : SPRING_TACTILE}
                    className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#0F1115]/10 bg-[#F8F6F1] py-1 pe-1.5 ps-1.5"
                  >
                    <ToolLogoPad host={item.host} name={item.name} size={22} />
                    <span className="max-w-[96px] truncate text-xs font-semibold text-[#0F1115]">
                      {item.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => remove(item.slug)}
                      aria-label={zh ? `移除 ${item.name}` : `Remove ${item.name}`}
                      className="grid size-5 shrink-0 cursor-pointer place-items-center rounded-full text-[#6B717E] transition-colors hover:bg-[#0F1115] hover:text-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <X className="size-3" aria-hidden />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Actions */}
            <div className="ms-auto flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={clear}
                aria-label={zh ? "清空对比列表" : "Clear comparison tray"}
                className="inline-flex min-h-10 min-w-10 cursor-pointer items-center justify-center rounded-full border border-[#0F1115]/14 bg-white px-3 text-xs font-semibold text-[#4A4F5A] transition-colors hover:border-[#0F1115] hover:text-[#0F1115] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring sm:min-h-9 sm:min-w-0"
              >
                <Trash2 className="size-3.5 sm:hidden" aria-hidden />
                <span className="hidden sm:inline">{zh ? "清空" : "Clear"}</span>
              </button>
              <Link
                href={compareHref}
                className={cn(
                  "fs-magnetic-btn inline-flex min-h-10 items-center justify-center gap-1.5 whitespace-nowrap bg-[#0F1115] px-4 text-xs font-semibold text-white shadow-[0_10px_22px_-10px_rgba(15,17,21,0.45)] hover:bg-[#232732] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring sm:min-h-9",
                )}
              >
                <span>
                  {items.length >= 2
                    ? zh
                      ? "立即对比"
                      : "Compare Now"
                    : zh
                      ? "打开对比页"
                      : "Open Compare"}
                </span>
                <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden />
              </Link>
            </div>
          </div>
        </motion.aside>
      ) : null}
    </AnimatePresence>
  );
}
