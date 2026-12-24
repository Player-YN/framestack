"use client";

/**
 * Home hero: crisp editorial heading + prominent 5-slide TV-commercial spotlight
 * banner in the hero viewport, Proof Bar (H2), quick hub chips & conversion-ready CTAs.
 */
import Link from "next/link";
import { ArrowRight, Rocket } from "lucide-react";

export interface HeroChip {
  href: string;
  label: string;
  count: number;
}

export interface HeroResult {
  href: string;
  name: string;
  meta: string;
}

export function Hero18({
  locale,
  badge,
  title,
  subtitle,
  spotlight,
  proofBar,
  chips,
  allHref,
  allLabel,
  submitHref,
  submitLabel,
}: {
  locale: "en" | "zh";
  badge: string;
  title: React.ReactNode;
  subtitle: string;
  spotlight?: React.ReactNode;
  proofBar?: React.ReactNode;
  placeholder?: string;
  chips: HeroChip[];
  results?: HeroResult[];
  allHref: string;
  allLabel: string;
  submitHref: string;
  submitLabel?: string;
}) {
  const zh = locale === "zh";
  const launchLabel = submitLabel ?? (zh ? "发布你的工具" : "Launch Your Tool");
  return (
    <section className="relative w-full overflow-hidden px-4 pb-8 pt-6 sm:pb-10 sm:pt-8">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(39_39%_93%/0.04)_1px,transparent_1px),linear-gradient(to_bottom,hsl(39_39%_93%/0.04)_1px,transparent_1px)] bg-[size:96px_96px] [mask-image:radial-gradient(ellipse_60%_55%_at_50%_30%,black,transparent)]" />
        <div className="absolute left-1/2 top-1/4 h-[300px] w-[680px] max-w-[110vw] -translate-x-1/2 rounded-full bg-[hsl(40_79%_49%/0.09)] blur-[110px]" />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-content flex-col items-center text-center">
        <p className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-surface-1/80 px-3.5 py-1.5 backdrop-blur">
          <span aria-hidden className="size-2 rounded-full bg-info-verified" />
          <span className="font-mono text-xs font-medium text-foreground/85 sm:text-sm">{badge}</span>
        </p>

        <h1 className="mt-4 max-w-4xl font-heading text-3xl font-semibold leading-[1.08] tracking-[-0.03em] text-foreground sm:text-5xl">
          {title}
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-foreground/80 sm:text-base">
          {subtitle}
        </p>

        <div className="mt-5 flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row">
          <Link href={allHref} className="btn-primary w-full rounded-full px-7 sm:w-auto">
            {allLabel}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
          <Link href={submitHref} className="btn-secondary w-full rounded-full border-primary/45 px-7 sm:w-auto">
            <Rocket className="size-4 text-primary" aria-hidden />
            {launchLabel}
          </Link>
        </div>

        {spotlight ? <div className="mt-6 w-full text-left">{spotlight}</div> : null}

        {proofBar ? <div className="mt-5 w-full">{proofBar}</div> : null}

        <nav
          aria-label={zh ? "热门分类" : "Popular hubs"}
          className="mt-5 flex max-w-3xl flex-wrap items-center justify-center gap-1.5"
        >
          {chips.map((chip) => (
            <Link
              key={chip.href}
              href={chip.href}
              className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-surface-1/60 px-3 py-1 text-xs font-medium text-foreground/85 transition-colors hover:border-primary/60 hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
            >
              {chip.label}
              <span className="font-mono tabular-nums text-muted-foreground">{chip.count}</span>
            </Link>
          ))}
        </nav>
      </div>
    </section>
  );
}

export default Hero18;
