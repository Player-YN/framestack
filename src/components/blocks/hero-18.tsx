"use client";

/**
 * Home hero: search-first command bar.
 * Adapted from React Bits Pro marketing block `hero-18` ("Command palette hero with key chips"),
 * installed from the licensed @reactbits-pro registry, then harmonized:
 * - the mock palette is now the real entry point: clicking/typing opens the site's ⌘K search
 *   (cmdk fuzzy search with keyboard nav + empty state, mounted in StudioShell)
 * - "scopes" are the real hubs with live tool counts; "top results" are the top-ranked tools
 * - motion/react entrance removed: H1 + panel paint in the first frame (LCP), SSR output is final
 * - caret blink + row shimmer are CSS keyframes, both disabled under prefers-reduced-motion
 */
import Link from "next/link";
import { ArrowRight, CornerDownLeft, Search } from "lucide-react";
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

function Key({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="inline-flex h-6 min-w-6 items-center justify-center rounded-md border border-border/80 bg-surface-2 px-1.5 font-mono text-xs font-medium text-foreground/80">
      {children}
    </kbd>
  );
}

export function Hero18({
  locale,
  badge,
  title,
  subtitle,
  placeholder,
  chips,
  results,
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
  results: HeroResult[];
  allHref: string;
  allLabel: string;
  submitHref: string;
}) {
  const zh = locale === "zh";
  const { openSearch, preloadSearch } = useStudio();
  return (
    <section className="relative w-full overflow-hidden px-4 pb-10 pt-10 sm:pt-14">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(39_39%_93%/0.045)_1px,transparent_1px),linear-gradient(to_bottom,hsl(39_39%_93%/0.045)_1px,transparent_1px)] bg-[size:96px_96px] [mask-image:radial-gradient(ellipse_60%_55%_at_50%_30%,black,transparent)]" />
        <div className="absolute left-[6%] top-[30%] hidden h-56 w-36 bg-[radial-gradient(hsl(39_39%_93%/0.12)_1px,transparent_1px)] bg-[size:11px_11px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)] lg:block" />
        <div className="absolute right-[6%] top-[18%] hidden h-56 w-36 bg-[radial-gradient(hsl(39_39%_93%/0.12)_1px,transparent_1px)] bg-[size:11px_11px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)] lg:block" />
        <div className="absolute left-1/2 top-1/4 h-[340px] w-[720px] max-w-[110vw] -translate-x-1/2 rounded-full bg-[hsl(40_79%_49%/0.10)] blur-[110px]" />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-content flex-col items-center text-center">
        <p className="inline-flex items-center gap-2.5 rounded-full border border-border/70 bg-surface-1/80 py-1.5 pl-1.5 pr-4 backdrop-blur">
          <span className="inline-flex items-center rounded-full bg-primary px-2.5 py-0.5 font-mono text-xs font-semibold text-primary-foreground">⌘K</span>
          <span className="text-sm font-medium text-foreground/85 sm:text-base">{badge}</span>
        </p>

        <h1 className="mt-7 max-w-4xl font-heading text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-foreground sm:text-6xl">{title}</h1>

        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-foreground/80">{subtitle}</p>

        <div className="mt-9 w-full max-w-2xl rounded-3xl border border-border/80 bg-surface-1 text-left shadow-[0_30px_80px_-40px_rgba(0,0,0,0.95)]">
          <button
            type="button"
            onClick={openSearch}
            onPointerEnter={preloadSearch}
            onFocus={preloadSearch}
            className="flex w-full items-center gap-3 rounded-t-3xl border-b border-border/60 px-5 py-4 text-left focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={placeholder}
            aria-haspopup="dialog"
          >
            <Search className="size-5 shrink-0 text-primary" aria-hidden />
            <span className="flex min-w-0 flex-1 items-center">
              <span className="truncate text-base text-muted-foreground">{placeholder}</span>
              <span aria-hidden className="hero-caret ml-1 inline-block h-5 w-px bg-primary" />
            </span>
            <Key>⌘</Key>
            <Key>K</Key>
          </button>

          <nav aria-label={zh ? "热门分类" : "Popular hubs"} className="flex flex-wrap items-center gap-1.5 px-3 pt-3">
            {chips.map((chip) => (
              <Link
                key={chip.href}
                href={chip.href}
                className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-border/60 bg-background/40 px-3 text-sm font-medium text-foreground/85 transition-colors hover:border-primary hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              >
                {chip.label}
                <span className="font-mono tabular-nums text-muted-foreground">{chip.count}</span>
              </Link>
            ))}
          </nav>

          <p className="px-5 pb-1 pt-4 text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">{zh ? "证据最充分" : "Most evidence-backed"}</p>

          <ul className="flex flex-col gap-0.5 px-2 pb-2">
            {results.map((r, i) => (
              <li key={r.href}>
                <Link
                  href={r.href}
                  className="group relative flex items-center gap-3 overflow-hidden rounded-xl px-3 py-2.5 transition-colors hover:bg-surface-2 focus-visible:bg-surface-2"
                >
                  {i === 0 ? <span aria-hidden className="hero-shimmer pointer-events-none absolute inset-0 bg-linear-to-r from-transparent via-[hsl(40_79%_49%/0.08)] to-transparent" /> : null}
                  <span className="relative grid size-9 shrink-0 place-items-center rounded-lg border border-border/70 bg-background font-heading text-sm font-semibold text-primary">
                    {r.name.slice(0, 2)}
                  </span>
                  <span className="relative min-w-0 flex-1 truncate text-base font-medium text-foreground">{r.name}</span>
                  <span className="relative hidden shrink-0 font-mono text-sm text-muted-foreground sm:block">{r.meta}</span>
                  <CornerDownLeft className="relative size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-between gap-3 border-t border-border/60 px-5 py-3">
            <span className="flex items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Key>↑</Key>
                <Key>↓</Key>
                <span className="hidden sm:inline">{zh ? "选择" : "navigate"}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <Key>↵</Key>
                <span className="hidden sm:inline">{zh ? "打开" : "open"}</span>
              </span>
            </span>
            <Link href={allHref} className="text-sm font-semibold text-primary underline-offset-2 hover:underline">
              {allLabel} →
            </Link>
          </div>
        </div>

        <div className="mt-8 flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row">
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
