"use client";

import { track } from "@vercel/analytics";
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play, ShieldCheck, Star } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { CompareToggleButton } from "@/components/compare/compare-toggle-button";
import { HotlinkImage, ToolLogoPad } from "@/components/hotlink-image";
import { StudioPoster } from "@/components/studio-poster";
import { selectCarouselSlides } from "@/lib/carousel-shuffle";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface BannerSlide {
  id: string;
  slug?: string;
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
  tint?: string;
  isMcp?: boolean;
  isDemo?: boolean;
  categories?: string[];
  controlSurface?: string[];
}

const INTERVAL_MS = 6500;

function cleanUrl(raw?: string | null): string | null {
  return raw ? raw.replaceAll("&amp;", "&") : null;
}

function isPlainLeftClick(e: MouseEvent<HTMLAnchorElement>) {
  return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
}

const TINT_PALETTE = ["#FAF5EC", "#F2F7F4", "#F1F4FC", "#FCF4EE", "#F4F2FA"] as const;

export function HomeBannerCarousel({
  slides: legacySlides,
  pinnedSlides,
  organicPool,
  slotCount = 5,
  locale,
}: {
  slides?: BannerSlide[];
  pinnedSlides?: BannerSlide[];
  organicPool?: BannerSlide[];
  slotCount?: number;
  locale: Locale;
}) {
  const zh = locale === "zh" || locale === "zh-Hant";

  const usesPool = pinnedSlides !== undefined || organicPool !== undefined;
  const initialSlides = useMemo(
    () =>
      usesPool
        ? selectCarouselSlides(pinnedSlides ?? [], organicPool ?? [], slotCount, { shuffle: false })
        : (legacySlides ?? []).slice(0, slotCount),
    [usesPool, pinnedSlides, organicPool, legacySlides, slotCount],
  );

  // SSR & initial hydration render deterministic `initialSlides` (no LCP flash on paid slot #01).
  const [slides, setSlides] = useState<BannerSlide[]>(initialSlides);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hold, setHold] = useState(false);
  const [reduced, setReduced] = useState(false);
  const activeRef = useRef(0);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  // Client mount: Fisher-Yates shuffle organic slots while keeping pinned sponsors strictly locked.
  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      if (!usesPool) {
        setSlides(initialSlides);
        return;
      }
      const pinned = pinnedSlides ?? [];
      const pool = organicPool ?? [];
      const organicSlots = Math.max(0, slotCount - pinned.length);
      if (organicSlots > 0 && pool.length > 1) {
        setSlides(selectCarouselSlides(pinned, pool, slotCount, { shuffle: true }));
      } else {
        setSlides(initialSlides);
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, [usesPool, pinnedSlides, organicPool, slotCount, initialSlides]);

  const count = slides.length;
  const safeActive = active < count ? active : 0;
  const current = slides[safeActive] ?? slides[0];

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

  const go = useCallback(
    (index: number) => {
      if (!count) return;
      const target = ((index % count) + count) % count;
      setActive(target);
    },
    [count],
  );

  useEffect(() => {
    if (!playing || hold || reduced || count <= 1) return;
    const timer = window.setInterval(() => {
      go(activeRef.current + 1);
    }, INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [playing, hold, reduced, count, go]);

  if (!current) return null;

  const isPaused = !playing || hold || reduced;
  const padded = (n: number) => String(n + 1).padStart(2, "0");

  function openSlideLightbox(e: MouseEvent<HTMLElement>, slide: BannerSlide) {
    if (slide.external || !slide.slug) return;
    if (e.target instanceof Element && e.target.closest("button,a")) {
      const anchor = e.target.closest("a");
      if (anchor && anchor instanceof HTMLAnchorElement && !isPlainLeftClick(e as unknown as MouseEvent<HTMLAnchorElement>)) {
        return;
      }
      if (e.target.closest("button")) return;
    }
    e.preventDefault();
    track("carousel_inspect_click", { id: slide.id, slug: slide.slug });
    window.dispatchEvent(new CustomEvent("fs:open-lightbox", { detail: { slug: slide.slug } }));
  }

  return (
    <section
      role="region"
      aria-roledescription="carousel"
      aria-label={zh ? "精选产品电视广告级轮播" : "Featured product spotlight carousel"}
      onMouseEnter={() => setHold(true)}
      onMouseLeave={(e) => {
        if (e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget)) return;
        setHold(false);
      }}
      onFocusCapture={() => setHold(true)}
      onBlurCapture={(e) => {
        if (e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget)) return;
        setHold(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          go(safeActive - 1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          go(safeActive + 1);
        }
      }}
      className="mx-auto w-full max-w-[1440px] px-3.5 pb-5 sm:px-6 lg:px-8 lg:pb-6"
    >
      <div className="relative overflow-hidden rounded-[28px] border border-[rgba(15,17,21,0.085)] bg-white shadow-[0_1px_0_rgba(255,255,255,0.85)_inset,0_28px_70px_-32px_rgba(15,17,21,0.22),0_8px_24px_-12px_rgba(15,17,21,0.08)]">
        <p role="status" aria-live="polite" className="sr-only">
          {zh
            ? `当前展示第 ${safeActive + 1} / ${count} 档：${current.name}`
            : `Spotlight slide ${safeActive + 1} of ${count}: ${current.name}`}
        </p>

        {/* Split-Stage Bright Viewport (42% Info Bay | 58% Full-Bleed HD Visual) */}
        <div className="relative min-h-[430px] sm:min-h-[450px] lg:h-[388px] lg:min-h-0">
          {/* Subtle floating circular glass playback controls (bottom-end on mobile so top badges never collide!) */}
          <div className="absolute bottom-3 end-3 z-20 flex items-center gap-1.5 sm:bottom-5 sm:end-5 lg:bottom-auto lg:end-6 lg:top-6">
            <button
              type="button"
              onClick={() => go(safeActive - 1)}
              aria-label={zh ? "上一档精选" : "Previous spotlight"}
              className="grid size-8 place-items-center rounded-full border border-[rgba(15,17,21,0.1)] bg-white/94 text-[#0F1115] shadow-[0_8px_18px_-8px_rgba(15,17,21,0.24)] backdrop-blur-md transition-transform duration-150 hover:scale-105 hover:bg-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring sm:size-9"
            >
              <ArrowLeft className="size-3.5 rtl:rotate-180" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={
                playing
                  ? zh
                    ? "暂停轮播"
                    : "Pause auto-rotation"
                  : zh
                    ? "继续轮播"
                    : "Resume auto-rotation"
              }
              className="grid size-8 place-items-center rounded-full border border-[rgba(15,17,21,0.1)] bg-white/94 text-[#0F1115] shadow-[0_8px_18px_-8px_rgba(15,17,21,0.24)] backdrop-blur-md transition-transform duration-150 hover:scale-105 hover:bg-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring sm:size-9"
            >
              {playing ? <Pause className="size-3.5" aria-hidden /> : <Play className="size-3.5" aria-hidden />}
            </button>
            <button
              type="button"
              onClick={() => go(safeActive + 1)}
              aria-label={zh ? "下一档精选" : "Next spotlight"}
              className="grid size-8 place-items-center rounded-full border border-[rgba(15,17,21,0.1)] bg-white/94 text-[#0F1115] shadow-[0_8px_18px_-8px_rgba(15,17,21,0.24)] backdrop-blur-md transition-transform duration-150 hover:scale-105 hover:bg-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring sm:size-9"
            >
              <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden />
            </button>
          </div>

          {slides.map((slide, i) => {
            const isActive = i === safeActive;
            const imgSrc = cleanUrl(slide.thumb);
            const tint = slide.sponsored
              ? "#FDF8EC"
              : (slide.tint ?? TINT_PALETTE[i % TINT_PALETTE.length]);
            const poster = (
              <StudioPoster
                slug={slide.slug ?? slide.id}
                name={slide.name}
                host={slide.domain}
                categories={slide.categories}
                controlSurface={slide.controlSurface}
              />
            );
            const compareItem = slide.slug
              ? {
                  slug: slide.slug,
                  name: slide.name,
                  host: slide.domain,
                  thumb: imgSrc,
                  categories: slide.categories ?? [],
                  controlSurface: slide.controlSurface ?? [],
                }
              : null;

            return (
              <div
                key={slide.id}
                role="group"
                aria-roledescription="slide"
                aria-hidden={!isActive}
                aria-label={
                  zh
                    ? `第 ${i + 1} / ${count} 档：${slide.name}`
                    : `Slide ${i + 1} of ${count}: ${slide.name}`
                }
                style={{
                  background: `linear-gradient(135deg, ${tint} 0%, #FFFFFF 66%)`,
                }}
                className={cn(
                  "absolute inset-0 grid grid-cols-1 items-stretch transition-[opacity,transform,visibility] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none lg:grid-cols-[minmax(0,42%)_minmax(0,58%)]",
                  isActive
                    ? "visible z-10 translate-x-0 opacity-100"
                    : "invisible pointer-events-none z-0 translate-x-5 opacity-0",
                )}
              >
                {/* Left Info Bay (42%): Giant 74px Logo + Name + Pitch + CTAs */}
                <div className="flex min-w-0 flex-col justify-between gap-4 p-5 sm:p-7 lg:p-8">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10.5px] font-bold uppercase tracking-[0.08em] leading-none",
                        slide.sponsored
                          ? "border-[rgba(185,122,0,0.36)] bg-[linear-gradient(135deg,#FFFDF5_0%,#FFEFC4_100%)] text-[#7D5100]"
                          : "border-[rgba(15,17,21,0.12)] bg-white/90 text-[#0F1115]",
                      )}
                    >
                      {slide.sponsored ? (
                        <Star className="size-3 fill-[#B97A00] text-[#B97A00]" aria-hidden />
                      ) : null}
                      <span>
                        {slide.sponsored
                          ? zh
                            ? `赞助 · 精选 · #${padded(i)}`
                            : `SPONSORED · FEATURED · #${padded(i)}`
                          : zh
                            ? `核验精选 · #${padded(i)}`
                            : `VERIFIED SPOTLIGHT · #${padded(i)}`}
                      </span>
                    </span>

                    {slide.isDemo ? (
                      <span className="rounded-full border border-[#FF3D1F]/22 bg-[#FFF1EE] px-2.5 py-1 font-mono text-[10.5px] font-bold uppercase tracking-[0.06em] leading-none text-[#C82C13]">
                        DEMO
                      </span>
                    ) : slide.isMcp ? (
                      <span className="rounded-full border border-[#0F8B5F]/22 bg-[#E9F6F0] px-2.5 py-1 font-mono text-[10.5px] font-bold uppercase tracking-[0.06em] leading-none text-[#0F8B5F]">
                        MCP
                      </span>
                    ) : null}

                    {slide.promoCode ? (
                      <span className="rounded-full border border-[rgba(185,122,0,0.34)] bg-[#FDF8EC] px-2.5 py-1 font-mono text-[10.5px] font-bold leading-none text-[#845600]">
                        {zh ? `优惠码 ${slide.promoCode}` : `CODE: ${slide.promoCode}`}
                      </span>
                    ) : null}
                  </div>

                  {/* Giant 74px Real Brand Logo + Title Lockup */}
                  <div className="flex flex-col gap-3.5">
                    <div className="flex items-center gap-4">
                      <ToolLogoPad
                        host={slide.domain}
                        name={slide.name}
                        src={slide.logoUrl}
                        size={74}
                        className="border-[rgba(15,17,21,0.08)] shadow-[0_16px_32px_-16px_rgba(15,17,21,0.22)]"
                      />
                      <div className="min-w-0">
                        <h2 className="font-display truncate text-[clamp(1.45rem,2.3vw,2.1rem)] font-extrabold leading-[1.04] tracking-[-0.038em] text-[#0F1115]">
                          {slide.name}
                        </h2>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          <span
                            dir="ltr"
                            className="font-mono text-[11.5px] text-[#6B717E] [unicode-bidi:isolate]"
                          >
                            {slide.domain}
                          </span>
                          {slide.evidenceCount ? (
                            <span
                              dir={zh ? undefined : "ltr"}
                              className="inline-flex items-center gap-1 rounded-full bg-[#E9F6F0] px-2 py-0.5 font-mono text-[10.5px] font-bold tabular-nums text-[#0F8B5F] [unicode-bidi:isolate]"
                            >
                              <ShieldCheck className="size-3" aria-hidden />
                              {zh ? `${slide.evidenceCount} 条证据` : `${slide.evidenceCount} receipts`}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </div>

                    <p className="line-clamp-2 max-w-[46ch] text-[14.5px] leading-[1.52] text-[#31343D] sm:text-[15px]">
                      {slide.tagline}
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    {slide.external ? (
                      <a
                        href={slide.href}
                        target="_blank"
                        rel={slide.sponsored ? "sponsored noopener" : "noopener"}
                        data-sponsored={slide.sponsored ? "true" : undefined}
                        onClick={() =>
                          track("carousel_cta_click", {
                            id: slide.id,
                            sponsored: Boolean(slide.sponsored),
                          })
                        }
                        className="fs-magnetic-btn h-10 bg-[#0F1115] px-5 text-[13.5px] text-white shadow-[0_10px_22px_-12px_rgba(15,17,21,0.45)] hover:bg-[#232732]"
                      >
                        <span>{slide.ctaLabel}</span>
                        <ArrowUpRight className="size-4" aria-hidden />
                      </a>
                    ) : (
                      <Link
                        href={slide.href}
                        onClick={(e) => {
                          if (slide.slug && isPlainLeftClick(e)) {
                            openSlideLightbox(e, slide);
                          } else {
                            track("carousel_cta_click", { id: slide.id, sponsored: false });
                          }
                        }}
                        className="fs-magnetic-btn h-10 bg-[#0F1115] px-5 text-[13.5px] text-white shadow-[0_10px_22px_-12px_rgba(15,17,21,0.45)] hover:bg-[#232732]"
                      >
                        <span>{slide.ctaLabel}</span>
                        <ArrowRight className="size-4 rtl:rotate-180" aria-hidden />
                      </Link>
                    )}

                    {compareItem ? (
                      <CompareToggleButton
                        item={compareItem}
                        locale={locale}
                        compact={false}
                        className="h-10 min-h-10 rounded-full border-[rgba(15,17,21,0.16)] bg-white px-4 text-[13px] font-semibold text-[#0F1115] shadow-none hover:border-[#0F1115] hover:bg-[#F8F6F1] hover:text-[#0F1115]"
                      />
                    ) : null}
                  </div>
                </div>

                {/* Right HD Artwork Stage (58%): Zero text-on-text collision! */}
                <div
                  onClick={(e) => openSlideLightbox(e, slide)}
                  className={cn(
                    "relative p-3 pt-0 sm:p-4 sm:pt-0 lg:p-4 lg:ps-1",
                    !slide.external && slide.slug && "cursor-pointer",
                  )}
                >
                  <div className="relative aspect-[16/9] h-full w-full overflow-hidden rounded-2xl border border-[rgba(15,17,21,0.08)] bg-[#ECE8DF] shadow-[0_20px_44px_-22px_rgba(15,17,21,0.24),0_4px_12px_-6px_rgba(15,17,21,0.08)] lg:aspect-auto">
                    {imgSrc ? (
                      <HotlinkImage
                        src={imgSrc}
                        alt={`${slide.name} showcase`}
                        width={1280}
                        height={720}
                        priority={i === 0 ? "high" : "low"}
                        eager={i === 0}
                        className={cn(
                          "absolute inset-0 size-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transform-none",
                          isActive && !reduced && "tv-ken-burns-active",
                        )}
                        fallback={poster}
                      />
                    ) : (
                      poster
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom 5-Channel Real-Logo + GPU scaleX Progress Scrubber Tray */}
        <div
          aria-label={zh ? "切换精选频道" : "Select spotlight channel"}
          className="grid grid-cols-5 gap-1.5 border-t border-[rgba(15,17,21,0.075)] bg-[#FAF9F6] px-2.5 py-2 sm:px-3.5"
        >
          {slides.map((slide, i) => {
            const selected = i === safeActive;
            return (
              <button
                key={slide.id}
                type="button"
                aria-current={selected ? "true" : undefined}
                onClick={() => go(i)}
                className={cn(
                  "relative flex min-w-0 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-xl border px-2 pb-2.5 pt-2 text-start transition-[background-color,border-color,box-shadow] duration-180 sm:justify-start sm:px-3",
                  selected
                    ? "border-[rgba(15,17,21,0.09)] bg-white shadow-[0_4px_14px_-8px_rgba(15,17,21,0.16)]"
                    : "border-transparent bg-transparent hover:bg-[rgba(15,17,21,0.035)]",
                )}
              >
                <ToolLogoPad
                  host={slide.domain}
                  name={slide.name}
                  src={slide.logoUrl}
                  size={22}
                  className="size-[26px] rounded-[7px] p-[3px]"
                />
                <div className="hidden min-w-0 flex-1 sm:block">
                  <span className="block truncate font-display text-[12.5px] font-bold leading-tight text-[#0F1115]">
                    {slide.name}
                  </span>
                  <span
                    dir="ltr"
                    className="mt-0.5 block truncate font-mono text-[10px] leading-tight text-[#6B717E] [unicode-bidi:isolate]"
                  >
                    {slide.sponsored ? (zh ? "赞助精选" : "Sponsored") : slide.domain}
                  </span>
                </div>

                {/* Hairline GPU scaleX scrubber track */}
                <span
                  aria-hidden
                  className="absolute inset-x-2.5 bottom-1 h-[2.5px] overflow-hidden rounded-full bg-[rgba(15,17,21,0.08)]"
                >
                  {selected ? (
                    <span
                      key={`${slide.id}-${safeActive}`}
                      style={{ animationDuration: `${INTERVAL_MS}ms` }}
                      className={cn(
                        "tv-progress-fill block size-full rounded-full bg-[#FF3D1F]",
                        isPaused && "tv-progress-paused",
                      )}
                    />
                  ) : null}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
