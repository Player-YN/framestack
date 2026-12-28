/**
 * Bright Warm Daylight Archival Gallery statement header with metric strip.
 * Zero dark washes or mechanical boxes; LCP-safe static SSR render.
 */
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface Metric {
  value: ReactNode;
  label: string;
}

export function Hero20({
  eyebrow,
  title,
  description,
  actions,
  metrics,
  aside,
  align = "left",
  className,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  metrics?: Metric[];
  aside?: ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  const center = align === "center";
  return (
    <section
      className={cn(
        "relative w-full overflow-hidden rounded-3xl border border-[rgba(15,17,21,0.08)] bg-white px-5 py-7 shadow-[0_12px_36px_-20px_rgba(15,17,21,0.12)] sm:px-8 sm:py-9",
        className,
      )}
    >
      {/* Subtle warm skylight radial wash */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-x-0 top-0 h-64 bg-[radial-gradient(ellipse_60%_100%_at_50%_0%,rgba(255,61,31,0.05),transparent_72%)]" />
      </div>

      <div
        className={cn(
          "relative z-10 grid gap-7",
          aside ? "lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] lg:items-start" : "",
        )}
      >
        <div className={cn("flex min-w-0 flex-col gap-4", center && "items-center text-center")}>
          {eyebrow ? (
            <p className="font-mono text-[11.5px] font-bold uppercase tracking-[0.14em] text-[#FF3D1F]">
              {eyebrow}
            </p>
          ) : null}
          <h1 className="font-display max-w-4xl text-balance text-[clamp(1.9rem,3.2vw,2.9rem)] font-extrabold leading-[1.06] tracking-[-0.035em] text-[#0F1115]">
            {title}
          </h1>
          {description ? (
            <div className="max-w-3xl text-[15.5px] leading-relaxed text-[#4A4F5A] sm:text-[16.5px]">
              {description}
            </div>
          ) : null}
          {actions ? (
            <div className={cn("flex flex-wrap gap-2.5", center && "justify-center")}>
              {actions}
            </div>
          ) : null}
        </div>
        {aside ? <div className="min-w-0">{aside}</div> : null}
      </div>

      {metrics?.length ? (
        <dl
          className={cn(
            "relative z-10 mt-7 grid grid-cols-2 gap-y-5 border-t border-[rgba(15,17,21,0.08)] pt-5",
            metrics.length >= 4 ? "lg:grid-cols-4" : "sm:grid-cols-3",
            "lg:divide-x lg:divide-[rgba(15,17,21,0.08)]",
          )}
        >
          {metrics.map((m) => (
            <div key={m.label} className="flex flex-col gap-1 px-1 lg:px-5 lg:first:ps-0">
              <dt className="order-2 font-mono text-[11px] font-semibold uppercase tracking-[0.11em] text-[#6B717E]">
                {m.label}
              </dt>
              <dd className="order-1 font-display text-2xl font-bold tracking-[-0.025em] tabular-nums text-[#0F1115] sm:text-[26px]">
                {m.value}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
    </section>
  );
}

export default Hero20;
