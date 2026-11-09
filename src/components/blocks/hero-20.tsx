/**
 * Statement header with a metric strip.
 * Adapted from React Bits Pro marketing block `hero-20` ("Statement hero with a metric strip"),
 * installed from the licensed @reactbits-pro registry and harmonized to FrameStack:
 * - no min-h-screen; sized as a page header so content stays above the fold
 * - motion entrance removed so the H1 paints in the first frame (LCP) and SSR/no-JS output is final
 * - neutral palette swapped for the cutting-bay tokens (amber primary, warm surfaces)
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
    <section className={cn("relative w-full overflow-hidden rounded-3xl border border-border/60 bg-surface-1 px-5 py-8 sm:px-8 sm:py-10", className)}>
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_55%_100%_at_50%_0%,hsl(40_79%_49%/0.12),transparent)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(39_39%_93%/0.035)_1px,transparent_1px),linear-gradient(to_bottom,hsl(39_39%_93%/0.035)_1px,transparent_1px)] bg-[size:72px_72px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent)]" />
      </div>
      <div className={cn("relative z-10 grid gap-8", aside ? "lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-start" : "")}>
        <div className={cn("flex min-w-0 flex-col gap-5", center && "items-center text-center")}>
          {eyebrow ? <p className="text-sm font-medium uppercase tracking-[0.18em] text-primary">{eyebrow}</p> : null}
          <h1 className="h1 max-w-4xl text-balance">{title}</h1>
          {description ? <div className="max-w-3xl text-lg leading-relaxed text-foreground/85">{description}</div> : null}
          {actions ? <div className={cn("flex flex-wrap gap-3", center && "justify-center")}>{actions}</div> : null}
        </div>
        {aside ? <div className="min-w-0">{aside}</div> : null}
      </div>
      {metrics?.length ? (
        <dl
          className={cn(
            "relative z-10 mt-8 grid grid-cols-2 gap-y-6 border-t border-border/60 pt-6",
            metrics.length >= 4 ? "lg:grid-cols-4" : "sm:grid-cols-3",
            "lg:divide-x lg:divide-border/60",
          )}
        >
          {metrics.map((m) => (
            <div key={m.label} className="flex flex-col gap-1.5 px-1 lg:px-5 lg:first:pl-0">
              <dt className="order-2 text-sm font-medium uppercase tracking-[0.14em] text-muted-foreground">{m.label}</dt>
              <dd className="order-1 font-heading text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">{m.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </section>
  );
}

export default Hero20;
