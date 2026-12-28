import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Daylight archival section header.
 * Features vermilion/mono index eyebrow, hairline rule, Bricolage display heading,
 * and optional right-aligned action or stat slot.
 */
export function SectionHeader({
  eyebrow,
  title,
  desc,
  id,
  as: Tag = "h2",
  index,
  action,
  stat,
  className,
}: {
  eyebrow?: string;
  title: string;
  desc?: string;
  id?: string;
  as?: "h2" | "h3";
  index?: string;
  action?: ReactNode;
  stat?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("flex flex-col gap-2.5", className)}>
      {eyebrow || index ? (
        <div className="flex items-center gap-2.5">
          {index ? (
            <span className="inline-flex h-5 shrink-0 items-center rounded-full border border-[#FF3D1F]/24 bg-[#FFF1EE] px-2 font-mono text-[10px] font-bold tabular-nums text-[#C82C13]">
              {index}
            </span>
          ) : null}
          {eyebrow ? (
            <p className="fs-overline shrink-0 text-[#6B717E]">{eyebrow}</p>
          ) : null}
          <span
            aria-hidden
            className="h-px flex-1 bg-linear-to-r from-[rgba(15,17,21,0.14)] to-transparent rtl:bg-linear-to-l"
          />
        </div>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 flex-1 space-y-1.5">
          <Tag
            id={id}
            className={cn(
              "scroll-mt-20 text-[#0F1115]",
              Tag === "h2"
                ? "fs-h2 font-display"
                : "font-display text-[18px] font-bold leading-snug tracking-[-0.02em]",
            )}
          >
            {title}
          </Tag>
          {desc ? (
            <p className="max-w-2xl text-[14.5px] leading-relaxed text-[#4A4F5A]">{desc}</p>
          ) : null}
        </div>
        {action || stat ? (
          <div className="flex shrink-0 items-center gap-2.5">
            {stat ? (
              <span className="inline-flex items-center rounded-full border border-[rgba(15,17,21,0.1)] bg-white px-3 py-1 font-mono text-[11px] font-semibold tabular-nums text-[#4A4F5A] shadow-[0_1px_2px_rgba(15,17,21,0.03)]">
                {stat}
              </span>
            ) : null}
            {action}
          </div>
        ) : null}
      </div>
    </header>
  );
}
