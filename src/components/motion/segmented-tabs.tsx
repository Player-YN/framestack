"use client";

import { motion, useReducedMotion } from "motion/react";
import { useId, useRef, type KeyboardEvent, type ReactNode } from "react";
import { SPRING_TACTILE } from "@/lib/motion-tokens";
import { cn } from "@/lib/utils";

export interface SegmentedTabItem<T extends string = string> {
  value: T;
  label: ReactNode;
  badge?: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
}

/**
 * Shared-element `layoutId` segmented pill/underline tab bar.
 * Full `role="tablist"` keyboard roving focus (`ArrowLeft`/`ArrowRight`/`Home`/`End`),
 * RTL-aware arrow direction, and >=44px touch targets on mobile.
 */
export function SegmentedTabs<T extends string = string>({
  items,
  value,
  onValueChange,
  ariaLabel,
  layoutId,
  variant = "pill",
  size = "default",
  className,
}: {
  items: SegmentedTabItem<T>[];
  value: T;
  onValueChange: (value: T) => void;
  ariaLabel: string;
  layoutId?: string;
  variant?: "pill" | "underline";
  size?: "sm" | "default";
  className?: string;
}) {
  const autoId = useId();
  const activeLayoutId = layoutId ?? `fs-seg-${autoId}`;
  const reduced = useReducedMotion();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function moveFocus(nextIndex: number) {
    const enabled = items.map((item, idx) => ({ item, idx })).filter(({ item }) => !item.disabled);
    if (!enabled.length) return;
    const target = enabled[((nextIndex % enabled.length) + enabled.length) % enabled.length];
    onValueChange(target.item.value);
    tabRefs.current[target.idx]?.focus();
  }

  function handleKeyDown(e: KeyboardEvent<HTMLButtonElement>, idx: number) {
    const isRtl =
      typeof window !== "undefined" &&
      document.documentElement.getAttribute("dir") === "rtl";
    const forwardKey = isRtl ? "ArrowLeft" : "ArrowRight";
    const backKey = isRtl ? "ArrowRight" : "ArrowLeft";
    const enabledPositions = items
      .map((item, i) => (item.disabled ? -1 : i))
      .filter((i) => i >= 0);
    const pos = enabledPositions.indexOf(idx);

    if (e.key === forwardKey) {
      e.preventDefault();
      moveFocus(pos + 1);
    } else if (e.key === backKey) {
      e.preventDefault();
      moveFocus(pos - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      moveFocus(0);
    } else if (e.key === "End") {
      e.preventDefault();
      moveFocus(enabledPositions.length - 1);
    }
  }

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        variant === "pill"
          ? "fs-no-scrollbar inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-xl border border-[#252B36] bg-[#12151A] p-1 shadow-[inset_0_1px_0_rgb(255_255_255_/_0.04)]"
          : "fs-no-scrollbar inline-flex max-w-full items-center gap-1 overflow-x-auto border-b border-[#252B36]",
        className,
      )}
    >
      {items.map((item, idx) => {
        const selected = item.value === value;
        return (
          <button
            key={item.value}
            ref={(el) => {
              tabRefs.current[idx] = el;
            }}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            disabled={item.disabled}
            onClick={() => onValueChange(item.value)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={cn(
              "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-45",
              size === "sm"
                ? "min-h-11 rounded-lg px-3 text-xs md:min-h-8"
                : "min-h-11 rounded-lg px-3.5 text-sm md:min-h-9",
              variant === "underline" && "rounded-none px-3 pb-2.5 pt-2",
              selected
                ? variant === "pill"
                  ? "text-[#F2F4F7]"
                  : "text-[#E5A13E]"
                : "text-[#A7B0BE] hover:text-[#F2F4F7]",
            )}
          >
            {selected && variant === "pill" ? (
              <motion.span
                layoutId={activeLayoutId}
                transition={reduced ? { duration: 0 } : SPRING_TACTILE}
                aria-hidden
                className="absolute inset-0 rounded-lg border border-[#343C4A] bg-[#212630] shadow-[inset_0_1px_0_rgb(255_255_255_/_0.08)]"
              />
            ) : null}
            {selected && variant === "underline" ? (
              <motion.span
                layoutId={activeLayoutId}
                transition={reduced ? { duration: 0 } : SPRING_TACTILE}
                aria-hidden
                className="absolute inset-x-0 bottom-[-1px] h-[2px] bg-[#E5A13E]"
              />
            ) : null}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {item.icon ? <span className="shrink-0 opacity-90">{item.icon}</span> : null}
              <span>{item.label}</span>
              {item.badge ? (
                <span className="inline-flex items-center rounded bg-[#0B0D10]/70 px-1.5 py-0.5 font-mono text-[10px] font-medium tabular-nums text-[#8590A2]">
                  {item.badge}
                </span>
              ) : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}
