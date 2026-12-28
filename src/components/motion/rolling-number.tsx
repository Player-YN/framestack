"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { DUR_MICRO, EASE_BAY_OUT } from "@/lib/motion-tokens";
import { cn } from "@/lib/utils";

/**
 * Tabular-nums vertical slot-roll digit animator for prices, counts, and telemetry readouts.
 * Snaps instantly when prefers-reduced-motion is active.
 */
export function RollingNumber({
  value,
  prefix = "",
  suffix = "",
  className,
}: {
  value: number | string;
  prefix?: string;
  suffix?: string;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const formatted = typeof value === "number" ? value.toLocaleString("en-US") : value;

  if (reduced) {
    return (
      <span className={cn("inline-flex items-baseline tabular-nums", className)}>
        {prefix}
        {formatted}
        {suffix}
      </span>
    );
  }

  return (
    <span className={cn("inline-flex items-baseline tabular-nums", className)}>
      {prefix ? <span>{prefix}</span> : null}
      <span className="relative inline-flex h-[1.25em] overflow-hidden align-bottom">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={formatted}
            initial={{ y: "85%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            exit={{ y: "-85%", opacity: 0 }}
            transition={{ duration: DUR_MICRO, ease: EASE_BAY_OUT }}
            className="inline-block will-change-transform"
          >
            {formatted}
          </motion.span>
        </AnimatePresence>
      </span>
      {suffix ? <span>{suffix}</span> : null}
    </span>
  );
}
