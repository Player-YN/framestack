"use client";

import { motion, useReducedMotion } from "motion/react";
import { EASE_BAY_OUT, VIEWPORT_ONCE } from "@/lib/motion-tokens";
import { cn } from "@/lib/utils";

/**
 * Daylight archival SVG radial verification gauge displaying real evidence ratios.
 * Emerald arc (`#0F8B5F`) on warm-linen track (`#E8E4DA`).
 */
export function VerificationRing({
  verified,
  total = 15,
  size = 56,
  strokeWidth = 4.5,
  label,
  sublabel,
  className,
}: {
  verified: number;
  total?: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const safeTotal = Math.max(1, total);
  const clamped = Math.max(0, Math.min(verified, safeTotal));
  const ratio = clamped / safeTotal;
  const pct = Math.round(ratio * 100);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - ratio);

  const toneColor =
    ratio >= 0.7 ? "#0F8B5F" : ratio >= 0.4 ? "#B97A00" : "#6B717E";

  return (
    <div className={cn("inline-flex items-center gap-3", className)}>
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
          role="img"
          aria-label={label ?? `${clamped} of ${safeTotal} verified (${pct}%)`}
        >
          {/* Warm-linen track ring */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#E8E4DA"
            strokeWidth={strokeWidth}
          />
          {/* Active evidence arc */}
          {reduced ? (
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={toneColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
            />
          ) : (
            <motion.circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={toneColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              whileInView={{ strokeDashoffset: dashOffset }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.65, ease: EASE_BAY_OUT }}
            />
          )}
        </svg>
        <span className="pointer-events-none absolute inset-0 grid place-items-center font-mono text-[12px] font-semibold tabular-nums text-[#0F1115]">
          {pct}%
        </span>
      </div>

      {label || sublabel ? (
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="font-mono text-xs font-semibold tabular-nums text-[#0F1115]">
            {label ?? `${clamped}/${safeTotal} verified`}
          </span>
          {sublabel ? (
            <span className="font-mono text-[11px] text-[#6B717E]">{sublabel}</span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
