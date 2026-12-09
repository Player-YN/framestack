"use client";

/**
 * Home hero: sleek single-row frosted search bar + quick hub pills + above-the-fold CTAs.
 * Clicking or pressing ⌘K / '/' opens the warm obsidian glassmorphism Command Palette.
 */
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { useStudio } from "@/components/studio-shell";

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
  placeholder,
  chips,
  allHref,
  allLabel,
  submitHref,
}: {
  locale: "en" | "zh";
  badge: string;
  title: React.ReactNode;
  subtitle: string;
  placeholder: string;
  chips: HeroChip[];
  results?: HeroResult[];
  allHref: string;
  allLabel: string;
  submitHref: string;
}) {
  const zh = locale === "zh";
  const { openSearch, preloadSearch } = useStudio();
  return (
    <section className="relative w-full overflow-hidden px-4 pb-12 pt-10 sm:pb-14 sm:pt-14">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(39_39%_93%/0.04)_1px,transparent_1px),linear-gradient(to_bottom,hsl(39_39%_93%/0.04)_1px,transparent_1px)] bg-[size:96px_96px] [mask-image:radial-gradient(ellipse_60%_55%_at_50%_30%,black,transparent)]" />
        <div className="absolute left-1/2 top-1/4 h-[300px] w-[680px] max-w-[110vw] -translate-x-1/2 rounded-full bg-[hsl(40_79%_49%/0.09)] blur-[110px]" />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-content flex-col items-center text-center">
        <p className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-surface-1/80 px-3.5 py-1.5 backdrop-blur">
          <span aria-hidden className="size-2 rounded-full bg-info-verified" />
          <span className="font-mono text-xs font-medium text-foreground/85 sm:text-sm">{badge}</span>
        </p>

        <h1 className="mt-6 max-w-4xl font-heading text-4xl font-semibold leading-[1.08] tracking-[-0.03em] text-foreground sm:text-6xl">
          {title}
        </h1>

        <p className="mt-4 max-w-2xl text-base leading-relaxed text-foreground/80 sm:text-lg">
          {subtitle}
        </p>

        <div className="mt-7 w-full max-w-xl">
          <button
            type="button"
            onClick={openSearch}
            onPointerEnter={preloadSearch}
            onFocus={preloadSearch}
            className="group flex h-14 w-full items-center gap-3 rounded-2xl border border-white/12 bg-surface-1/80 px-4 text-left shadow-[0_16px_48px_-20px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md transition-colors hover:border-primary/50 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={placeholder}
            aria-haspopup="dialog"
          >
            <Search className="size-5 shrink-0 text-primary" aria-hidden />
            <span className="min-w-0 flex-1 truncate text-base text-muted-foreground group-hover:text-foreground/85">
              {placeholder}
            </span>
            <span className="hidden shrink-0 items-center gap-1 sm:inline-flex">
              <kbd className="inline-flex h-6 items-center justify-center rounded-md border border-white/10 bg-white/[0.04] px-1.5 font-mono text-[11px] font-medium text-muted-foreground">
                ⌘K
              </kbd>
              <kbd className="inline-flex h-6 min-w-6 items-center justify-center rounded-md border border-white/10 bg-white/[0.04] px-1.5 font-mono text-[11px] font-medium text-muted-foreground">
                /
              </kbd>
            </span>
          </button>
        </div>

        <nav
          aria-label={zh ? "热门分类" : "Popular hubs"}
          className="mt-4 flex max-w-3xl flex-wrap items-center justify-center gap-1.5"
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

        <div className="mt-7 flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row">
          <Link href={allHref} className="btn-primary w-full rounded-full px-7 sm:w-auto">
            {allLabel}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
          <Link href={submitHref} className="btn-secondary w-full rounded-full px-7 sm:w-auto">
            {zh ? "免费提交收录" : "Submit a tool, free"}
          </Link>
        </div>
      </div>
    </section>
  );
}

export default Hero18;
