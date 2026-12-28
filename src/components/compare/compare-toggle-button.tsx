"use client";

import { motion, useReducedMotion } from "motion/react";
import { Check, Plus } from "lucide-react";
import { useCompare, type CompareTrayItem } from "@/components/compare/compare-context";
import { SPRING_TACTILE } from "@/lib/motion-tokens";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Tactile glass `+ Compare` / `In Tray ✓` toggle pill for daylight gallery cards & headers.
 * Keeps ToolCard a fast Server Component while wiring live CompareTrayDock state.
 */
export function CompareToggleButton({
  item,
  locale = "en",
  compact = true,
  className,
}: {
  item: CompareTrayItem;
  locale?: Locale;
  compact?: boolean;
  className?: string;
}) {
  const { has, toggle } = useCompare();
  const reduced = useReducedMotion();
  const selected = has(item.slug);
  const zh = locale === "zh" || locale === "zh-Hant";

  const label = selected
    ? zh
      ? "已加入"
      : "In Tray"
    : zh
      ? "对比"
      : "Compare";

  return (
    <motion.button
      type="button"
      aria-pressed={selected}
      aria-label={
        selected
          ? zh
            ? `从对比列表移除 ${item.name}`
            : `Remove ${item.name} from compare tray`
          : zh
            ? `将 ${item.name} 加入对比列表`
            : `Add ${item.name} to compare tray`
      }
      whileTap={reduced ? undefined : { scale: 0.93 }}
      transition={SPRING_TACTILE}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(item);
      }}
      className={cn(
        "relative z-10 inline-flex shrink-0 cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-full border font-mono text-[11px] font-semibold leading-none shadow-[0_2px_8px_-4px_rgba(15,17,21,0.16)] backdrop-blur-md transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
        compact ? "h-7 px-2.5" : "min-h-10 px-3.5 py-2 text-xs",
        selected
          ? "border-[#FF3D1F] bg-[#FF3D1F] text-white hover:bg-[#DF2B10]"
          : "border-[#0F1115]/10 bg-white/95 text-[#0F1115] hover:border-[#0F1115] hover:bg-[#0F1115] hover:text-white",
        className,
      )}
    >
      {selected ? (
        <Check className="size-3 shrink-0" aria-hidden />
      ) : (
        <Plus className="size-3 shrink-0" aria-hidden />
      )}
      <span>{label}</span>
    </motion.button>
  );
}
