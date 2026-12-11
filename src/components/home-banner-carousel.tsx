"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { HotlinkImage } from "@/components/hotlink-image";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface BannerSlide {
  id: string;
  badge: string;
  name: string;
  tagline: string;
  href: string;
  external?: boolean;
  sponsored?: boolean;
  ctaLabel: string;
  domain: string;
  logoUrl?: string | null;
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
  const trackRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(0);
  activeRef.current = active;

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

  const syncActiveFromScroll = useCallback(() => {
    const track = trackRef.current;
    if (!track || !track.clientWidth) return;
    const idx = Math.round(track.scrollLeft / track.clientWidth);
    const clamped = Math.max(0, Math.min(count - 1, idx));
    if (clamped !== activeRef.current) setActive(clamped);
  }, [count]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let fallbackTimer = 0;
    const hasScrollEnd = "onscrollend" in window;
    const onScrollEnd = () => syncActiveFromScroll();
    const onScroll = () => {
      if (hasScrollEnd) return;
      window.clearTimeout(fallbackTimer);
      fallbackTimer = window.setTimeout(syncActiveFromScroll, 120);
    };
    if (hasScrollEnd) {
      track.addEventListener("scrollend", onScrollEnd);
    } else {
      track.addEventListener("scroll", onScroll, { passive: true });
    }
    return () => {
      if (hasScrollEnd) {
        track.removeEventListener("scrollend", onScrollEnd);
      } else {
        track.removeEventListener("scroll", onScroll);
        window.clearTimeout(fallbackTimer);
      }
    };
  }, [syncActiveFromScroll]);

  const go = useCallback(
    (index: number) => {
      if (!count) return;
      const target = ((index % count) + count) % count;
      setActive(target);
      const track = trackRef.current;
      if (track && track.clientWidth) {
        track.scrollTo({
          left: target * track.clientWidth,
          behavior: reduced ? "auto" : "smooth",
        });
      }
    },
    [count, reduced],
  );

  useEffect(() => {
    if (!playing || hold || reduced || count <= 1) return;
    const timer = window.setInterval(() => {
      go(activeRef.current + 1);
    }, INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [playing, hold, reduced, count, go]);

  const onPauseHover = () => setHold(true);

  const onResumeHover = (container: HTMLElement, related: EventTarget | null) => {
    if (related instanceof Node && container.contains(related)) return;
    setHold(false);
  };

  if (!current) return null;

  const padded = (n: number) => String(n + 1).padStart(2, "0");
  const isPaused = !playing || hold || reduced;

  return (
    <section
      role="region"
      aria-roledescription="carousel"
      aria-label={zh ? "首页 5 档电视广告级精选播报" : "Homepage 5-slide spotlight showcase"}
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
      className="relative w-full overflow-hidden rounded-3xl border border-white/12 bg-surface-1 shadow-[0_28px_80px_-28px_rgba(0,0,0,0.92)]"
    >
      <p role="status" aria-live="polite" className="sr-only">
        {zh
          ? `当前播报第 ${active + 1} / ${count} 档：${current.name}`
          : `Spotlight slide ${active + 1} of ${count}: ${current.name}`}
      </p>

      {/* Top floating cinema HUD */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-2 p-3.5 sm:p-5">
        <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/55 px-3 py-1.5 backdrop-blur-md">
          <span
            aria-hidden
            className={cn(
              "size-2 rounded-full bg-primary",
              !isPaused ? "animate-pulse" : "opacity-65",
            )}
          />
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-white/95">
            {zh ? `电视广告精选 · ${padded(active)} / ${padded(count - 1)}` : `ON AIR · ${padded(active)} / ${padded(count - 1)}`}
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <Link
            href={`${prefix}/sponsor#featured`}
            className="hidden rounded-full border border-white/15 bg-black/55 px-3 py-1.5 font-mono text-[11px] font-medium text-primary/95 backdrop-blur-md transition-colors hover:border-primary/70 hover:text-primary sm:inline-flex"
          >
            {zh ? "预订精选位 ($149) →" : "Sponsor slot ($149) →"}
          </Link>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? (zh ? "暂停自动轮播" : "Pause auto-rotation") : zh ? "继续自动轮播" : "Resume auto-rotation"}
            className="inline-flex size-9 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white/90 backdrop-blur-md transition-colors hover:border-primary/70 hover:text-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          >
            {playing ? <Pause className="size-3.5" aria-hidden /> : <Play className="size-3.5" aria-hidden />}
          </button>
          <button
            type="button"
            onClick={() => go(active - 1)}
            aria-label={zh ? "上一档广告" : "Previous spotlight"}
            className="inline-flex size-9 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white/90 backdrop-blur-md transition-colors hover:border-primary/70 hover:text-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft className="size-3.5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => go(active + 1)}
            aria-label={zh ? "下一档广告" : "Next spotlight"}
            className="inline-flex size-9 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white/90 backdrop-blur-md transition-colors hover:border-primary/70 hover:text-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowRight className="size-3.5" aria-hidden />
          </button>
        </div>
      </div>

      {/* Horizontal native CSS Scroll-Snap track */}
      <div ref={trackRef} className="tv-banner-track">
        {slides.map((slide, i) => {
          const isFirst = i === 0;
          const priority = isFirst ? "high" : "low";
          return (
            <div
              key={slide.id}
              role="group"
              aria-roledescription="slide"
              aria-label={zh ? `第 ${i + 1} / ${count} 档：${slide.name}` : `Slide ${i + 1} of ${count}: ${slide.name}`}
              className="tv-banner-slide"
            >
              <div className="tv-banner-slide-inner relative aspect-[16/10] min-h-[340px] w-full overflow-hidden bg-surface-1 sm:aspect-[21/9] sm:min-h-[410px] lg:min-h-[450px]">
                {/* Full-bleed showcase media backdrop */}
                {slide.thumb ? (
                  <HotlinkImage
                    src={slide.thumb}
                    alt={`${slide.name} showcase`}
                    width={1280}
                    height={560}
                    priority={priority}
                    className={cn(
                      "h-full w-full object-cover object-center",
                      i === active && !reduced ? "tv-ken-burns-active" : "",
                    )}
                    fallback={<BannerStudioPoster slide={slide} />}
                  />
                ) : (
                  <BannerStudioPoster slide={slide} />
                )}

                {/* Cinematic edge scrims keeping right artwork clean & lower-left readable */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/92 via-black/45 to-black/25"
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/82 via-black/38 to-transparent"
                />

                {/* Bottom-left visual lockup: Prominent Logo + Brand Name + Short Tagline + CTA */}
                <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col gap-3 p-5 sm:p-8 lg:max-w-2xl">
                  {/* Micro verification / sponsor / promo row */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider backdrop-blur-md",
                        slide.sponsored
                          ? "border-primary/70 bg-primary/20 text-primary"
                          : "border-white/20 bg-black/50 text-white/90",
                      )}
                    >
                      {slide.badge}
                    </span>
                    {slide.evidenceCount ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-info-verified/40 bg-black/55 px-2.5 py-0.5 font-mono text-[11px] text-info-verified backdrop-blur-md">
                        <ShieldCheck className="size-3" aria-hidden />
                        {zh ? `${slide.evidenceCount} 条官网证据` : `${slide.evidenceCount} receipts`}
                      </span>
                    ) : null}
                    {slide.promoCode ? (
                      <span className="rounded-full border border-primary/55 bg-black/55 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-primary backdrop-blur-md">
                        {zh ? `优惠码 ${slide.promoCode}` : `Code: ${slide.promoCode}`}
                      </span>
                    ) : null}
                  </div>

                  {/* Hero Brand Logo + Title */}
                  <div className="flex items-center gap-3.5 sm:gap-4">
                    <div className="grid size-13 shrink-0 place-items-center overflow-hidden rounded-2xl border border-white/20 bg-black/60 p-2 shadow-2xl backdrop-blur-md sm:size-16">
                      {slide.logoUrl ? (
                        <HotlinkImage
                          src={slide.logoUrl}
                          alt={`${slide.name} logo`}
                          width={64}
                          height={64}
                          priority={priority}
                          className="size-full rounded-lg object-contain"
                          fallback={<BrandMonogram name={slide.name} />}
                        />
                      ) : (
                        <BrandMonogram name={slide.name} />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h2 className="truncate font-heading text-2xl font-semibold leading-none tracking-tight text-white sm:text-4xl lg:text-[2.6rem]">
                        {slide.name}
                      </h2>
                      <p className="mt-1.5 font-mono text-xs text-white/70 sm:text-sm">{slide.domain}</p>
                    </div>
                  </div>

                  {/* Ultra-short single-line tagline */}
                  <p className="line-clamp-2 max-w-xl text-sm font-medium leading-snug text-white/90 sm:text-lg">
                    {slide.tagline}
                  </p>

                  {/* Action CTA + up to 3 compact capability tags */}
                  <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                    {slide.external ? (
                      <a
                        href={slide.href}
                        target="_blank"
                        rel={slide.sponsored ? "sponsored noopener" : "noopener"}
                        className="btn-primary h-10 rounded-full px-5 text-sm shadow-lg"
                      >
                        {slide.ctaLabel}
                        <ArrowUpRight className="size-4" aria-hidden />
                      </a>
                    ) : (
                      <Link href={slide.href} className="btn-primary h-10 rounded-full px-5 text-sm shadow-lg">
                        {slide.ctaLabel}
                        <ArrowRight className="size-4" aria-hidden />
                      </Link>
                    )}
                    <div className="hidden flex-wrap items-center gap-1.5 sm:flex">
                      {slide.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-white/15 bg-black/50 px-2.5 py-1 font-mono text-[11px] text-white/85 backdrop-blur-md"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom 5-channel broadcast switcher with animated progress bar */}
      <div
        aria-label={zh ? "切换广告档位" : "Select spotlight channel"}
        className="grid grid-cols-5 border-t border-white/10 bg-black/45 backdrop-blur-md"
      >
        {slides.map((slide, i) => {
          const selected = i === active;
          return (
            <button
              key={slide.id}
              type="button"
              aria-current={selected ? "true" : undefined}
              onClick={() => go(i)}
              className={cn(
                "relative flex min-h-12 min-w-0 items-center justify-center gap-2 border-r border-white/10 px-2 py-2.5 text-left transition-colors last:border-r-0 sm:justify-start sm:px-4",
                selected
                  ? "bg-white/[0.08] text-white"
                  : "text-white/55 hover:bg-white/[0.04] hover:text-white/90",
              )}
            >
              {selected ? (
                <span aria-hidden className="absolute inset-x-0 top-0 h-0.5 overflow-hidden bg-white/15">
                  <span
                    key={`${slide.id}-${active}`}
                    className={cn(
                      "tv-progress-fill block size-full bg-primary",
                      isPaused ? "tv-progress-paused" : "",
                    )}
                  />
                </span>
              ) : null}
              <span
                className={cn(
                  "font-mono text-[11px] tabular-nums",
                  selected ? "font-semibold text-primary" : "text-white/45",
                )}
              >
                {padded(i)}
              </span>
              <span className="hidden truncate text-xs font-medium sm:inline sm:text-sm">
                {slide.name}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function BrandMonogram({ name }: { name: string }) {
  return (
    <span className="font-heading text-lg font-bold tracking-tight text-primary sm:text-xl">
      {name.slice(0, 2).toUpperCase()}
    </span>
  );
}

function BannerStudioPoster({ slide }: { slide: BannerSlide }) {
  return (
    <div className="relative flex size-full items-center justify-end overflow-hidden bg-[radial-gradient(circle_at_75%_35%,hsl(40_79%_49%/0.28),hsl(30_20%_9%)_62%)] p-8">
      <div className="pointer-events-none select-none font-heading text-[7rem] font-bold leading-none tracking-tighter text-white/[0.06] sm:text-[11rem]">
        {slide.name.slice(0, 4).toUpperCase()}
      </div>
    </div>
  );
}