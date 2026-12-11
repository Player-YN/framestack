"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play, ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import { HotlinkImage } from "@/components/hotlink-image";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface BannerSlide {
  id: string;
  badge: string;
  name: string;
  headline: string;
  summary: string;
  href: string;
  external?: boolean;
  sponsored?: boolean;
  ctaLabel: string;
  domain: string;
  tags: string[];
  evidenceCount?: number;
  promoCode?: string;
  thumb?: string | null;
}

const INTERVAL_MS = 5500;

export function HomeBannerCarousel({
  slides,
  locale,
}: {
  slides: BannerSlide[];
  locale: Locale;
}) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hold, setHold] = useState(false);
  const [reduced, setReduced] = useState(false);
  const hoverRef = useRef(false);

  const count = slides.length;
  const current = slides[active] ?? slides[0];

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      setReduced(mq.matches);
      if (mq.matches) setPlaying(false);
    };
    syncMotion();
    mq.addEventListener("change", syncMotion);
    const onVis = () => setHold(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      mq.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  useEffect(() => {
    if (!playing || hold || reduced || count <= 1) return;
    const timer = window.setInterval(() => {
      setActive((prev) => (prev + 1) % count);
    }, INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [playing, hold, reduced, count]);

  const go = useCallback(
    (index: number) => {
      if (!count) return;
      setActive(((index % count) + count) % count);
    },
    [count],
  );

  const onPauseHover = () => {
    hoverRef.current = true;
    setHold(true);
  };

  const onResumeHover = (container: HTMLElement, related: EventTarget | null) => {
    if (related instanceof Node && container.contains(related)) return;
    hoverRef.current = false;
    setHold(false);
  };

  if (!current) return null;

  const padded = (n: number) => String(n + 1).padStart(2, "0");

  return (
    <section
      aria-roledescription="carousel"
      aria-label={zh ? "首页 5 档精选横屏播报" : "Homepage 5-slide spotlight carousel"}
      onMouseEnter={onPauseHover}
      onMouseLeave={(e) => onResumeHover(e.currentTarget, e.relatedTarget)}
      onFocusCapture={() => setHold(true)}
      onBlurCapture={(e) => onResumeHover(e.currentTarget, e.relatedTarget)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          go(active - 1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          go(active + 1);
        }
      }}
      className="panel relative overflow-hidden rounded-3xl border border-border/75 bg-surface-1/90 shadow-[0_24px_64px_-32px_rgba(0,0,0,0.85)]"
    >
      {/* Top control strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 bg-surface-2/40 px-5 py-3 sm:px-7">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            <Sparkles className="size-3.5" aria-hidden />
            {zh ? `精选横屏播报 · ${count} 款热门工具` : `Spotlight · ${count} Featured Tools`}
          </span>
          <span className="rounded-md border border-border/70 bg-background/60 px-2 py-0.5 font-mono text-[11px] tabular-nums text-muted-foreground">
            {padded(active)} / {padded(count - 1)}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`${prefix}/sponsor#featured`}
            className="mr-1 hidden font-mono text-xs text-primary/90 underline-offset-4 hover:text-primary hover:underline sm:inline-block"
          >
            {zh ? "预订精选横幅位 ($149) →" : "Feature your tool ($149) →"}
          </Link>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? (zh ? "暂停自动轮播" : "Pause auto-rotation") : zh ? "继续自动轮播" : "Resume auto-rotation"}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border/70 bg-background/60 text-muted-foreground transition-colors hover:border-primary/60 hover:text-foreground"
          >
            {playing ? <Pause className="size-3.5" aria-hidden /> : <Play className="size-3.5" aria-hidden />}
          </button>
          <button
            type="button"
            onClick={() => go(active - 1)}
            aria-label={zh ? "上一张横幅" : "Previous spotlight"}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border/70 bg-background/60 text-muted-foreground transition-colors hover:border-primary/60 hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => go(active + 1)}
            aria-label={zh ? "下一张横幅" : "Next spotlight"}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border/70 bg-background/60 text-muted-foreground transition-colors hover:border-primary/60 hover:text-foreground"
          >
            <ArrowRight className="size-3.5" aria-hidden />
          </button>
        </div>
      </div>

      {/* Main widescreen horizontal stage */}
      <div className="grid min-h-[235px] items-center gap-6 p-6 sm:p-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.9fr)]">
        <div className="flex min-w-0 flex-col items-start gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold uppercase tracking-wider",
                current.sponsored
                  ? "border-primary/65 bg-primary/15 text-primary"
                  : "border-info-verified/40 bg-info-verified/10 text-info-verified",
              )}
            >
              {current.badge}
            </span>
            <span className="font-mono text-xs text-muted-foreground">{current.domain}</span>
            {current.promoCode ? (
              <span className="rounded-full border border-primary/50 bg-primary/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-primary">
                {zh ? `优惠码：${current.promoCode}` : `Code: ${current.promoCode}`}
              </span>
            ) : null}
          </div>

          <div className="space-y-2">
            <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              {current.headline}
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {current.summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {current.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-md border border-border/70 bg-background/60 px-2.5 py-1 font-mono text-[11px] text-foreground/85"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {current.external ? (
              <a
                href={current.href}
                target="_blank"
                rel={current.sponsored ? "sponsored noopener" : "noopener"}
                className="btn-primary rounded-full px-6 text-sm"
              >
                {current.ctaLabel}
                <ArrowUpRight className="size-4" aria-hidden />
              </a>
            ) : (
              <Link href={current.href} className="btn-primary rounded-full px-6 text-sm">
                {current.ctaLabel}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            )}
            <Link
              href={`${prefix}/sponsor#featured`}
              className="font-mono text-xs text-muted-foreground underline-offset-4 hover:text-primary hover:underline sm:hidden"
            >
              {zh ? "预订精选横幅位 ($149) →" : "Feature your tool ($149) →"}
            </Link>
          </div>
        </div>

        {/* Right visual card */}
        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-border/75 bg-background/80">
          {current.thumb ? (
            <HotlinkImage
              src={current.thumb}
              alt={`${current.name} preview`}
              width={640}
              height={360}
              eager={active === 0}
              className="h-full w-full object-cover"
              fallback={<BannerSpecFallback slide={current} zh={zh} />}
            />
          ) : (
            <BannerSpecFallback slide={current} zh={zh} />
          )}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-4 pb-3 pt-8 font-mono text-xs text-white/90">
            <span className="truncate font-semibold">{current.name}</span>
            {current.evidenceCount ? (
              <span className="inline-flex shrink-0 items-center gap-1 text-info-verified">
                <ShieldCheck className="size-3.5" aria-hidden />
                {zh ? `${current.evidenceCount} 条官网证据` : `${current.evidenceCount} vendor receipts`}
              </span>
            ) : null}
          </div>
        </div>
      </div>

      {/* Bottom 5-tab selector bar */}
      <div
        role="tablist"
        aria-label={zh ? "切换推荐横幅" : "Select spotlight slide"}
        className="grid grid-cols-2 border-t border-border/60 sm:grid-cols-5"
      >
        {slides.map((slide, i) => {
          const selected = i === active;
          return (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => go(i)}
              className={cn(
                "relative flex min-w-0 items-center gap-2 border-r border-border/50 px-4 py-3 text-left transition-colors last:border-r-0",
                selected
                  ? "bg-surface-2/80 text-foreground"
                  : "bg-transparent text-muted-foreground hover:bg-surface-2/35 hover:text-foreground",
              )}
            >
              <span className="font-mono text-[11px] tabular-nums text-primary/90">{padded(i)}</span>
              <span className="truncate text-xs font-medium sm:text-sm">{slide.name}</span>
              {selected ? (
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-x-0 bottom-0 h-0.5 bg-primary",
                    playing && !hold && !reduced ? "animate-pulse" : "",
                  )}
                />
              ) : null}
            </button>
          );
        })}
      </div>
    </section>
  );
}

function BannerSpecFallback({ slide, zh }: { slide: BannerSlide; zh: boolean }) {
  return (
    <div className="flex h-full w-full flex-col justify-between bg-[radial-gradient(circle_at_top_right,hsl(40_79%_49%/0.18),transparent_60%)] p-5">
      <div className="flex items-center justify-between gap-2 font-mono text-xs text-muted-foreground">
        <span>{slide.domain}</span>
        <span>{slide.badge}</span>
      </div>
      <div>
        <p className="font-heading text-2xl font-semibold text-foreground">{slide.name}</p>
        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{slide.headline}</p>
      </div>
      <div className="font-mono text-xs text-primary">
        {zh ? "点击查看核验详情 →" : "Inspect verified profile →"}
      </div>
    </div>
  );
}
