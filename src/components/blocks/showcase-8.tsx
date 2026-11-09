"use client";

/**
 * Trend showcase: auto-rotating snap carousel of real catalog entries.
 * Adapted from React Bits Pro marketing block `showcase-8` ("Snap carousel of project cards"),
 * installed from the licensed @reactbits-pro registry, then harmonized and hardened:
 * - real data: trending (evidence rank) + new agent features + booked sponsor slots (labeled)
 * - auto-advance every 5.5s; pauses on hover, focus-within, touch/drag, hidden tab, and via a
 *   visible Pause/Play button (WCAG 2.2.2); never auto-advances under prefers-reduced-motion
 * - keyboard: ←/→ on the focused track, Home/End; swipe is native scroll-snap
 * - SSR renders every card visible at fixed widths (no entrance animation) => first slide is
 *   server-rendered and there is no layout shift; motion/react removed to keep the bundle small
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from "lucide-react";
import { HotlinkImage } from "@/components/hotlink-image";
import { carouselActiveIndex } from "@/lib/carousel-index";
import { cn } from "@/lib/utils";

export interface TrendItem {
  key: string;
  href: string;
  sponsored?: boolean;
  name: string;
  meta: string;
  summary: string;
  thumb: string | null;
  tag: string;
}

const INTERVAL = 5500;

export function Showcase8({
  title,
  description,
  items,
  labels,
}: {
  title: string;
  description: string;
  items: TrendItem[];
  labels: { prev: string; next: string; pause: string; play: string; region: string; sponsored: string; external: string; of: string };
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef(0);
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const [canPrev, setCanPrev] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [hold, setHold] = useState(false);
  const [reduced, setReduced] = useState(false);
  const hoverRef = useRef(false);
  const resumeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const pauseHover = () => {
    hoverRef.current = true;
    setHold(true);
  };
  const resumeHover = (current: HTMLElement, next: EventTarget | null) => {
    if (next instanceof Node && current.contains(next)) return;
    hoverRef.current = false;
    setHold(false);
  };

  const readScroll = useCallback(() => {
    const node = trackRef.current;
    if (!node) return;
    const max = node.scrollWidth - node.clientWidth;
    const left = node.scrollLeft;
    setProgress(max > 0 ? Math.min(1, Math.max(0, left / max)) : 0);
    setCanPrev(left > 8);
    const cards = Array.from(node.children) as HTMLElement[];
    if (!cards.length) return;
    setActive(
      carouselActiveIndex(
        cards.map((card) => card.offsetLeft),
        cards.map((card) => card.offsetLeft + card.offsetWidth),
        left,
        node.clientWidth,
        node.scrollWidth,
      ),
    );
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      setReduced(mq.matches);
      if (mq.matches) setPlaying(false);
    };
    apply();
    mq.addEventListener("change", apply);
    frameRef.current = requestAnimationFrame(readScroll);
    window.addEventListener("resize", readScroll);
    const onVis = () => setHold(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      mq.removeEventListener("change", apply);
      window.removeEventListener("resize", readScroll);
      document.removeEventListener("visibilitychange", onVis);
      cancelAnimationFrame(frameRef.current);
      clearTimeout(resumeTimer.current);
    };
  }, [readScroll]);

  const goTo = useCallback(
    (index: number) => {
      const node = trackRef.current;
      if (!node) return;
      const cards = Array.from(node.children) as HTMLElement[];
      if (!cards.length) return;
      const i = ((index % cards.length) + cards.length) % cards.length;
      const max = node.scrollWidth - node.clientWidth;
      if (i === cards.length - 1) {
        // Hold snap off so mandatory snap-start cannot pull back to the last
        // reachable start edge (that was the 10/12 stop). Swipes re-enable it.
        node.style.scrollSnapType = "none";
        node.scrollTo({ left: max, behavior: "auto" });
        return;
      }
      node.style.scrollSnapType = "";
      node.scrollTo({ left: Math.min(max, cards[i].offsetLeft - cards[0].offsetLeft), behavior: reduced ? "auto" : "smooth" });
    },
    [reduced],
  );

  const step = useCallback(
    (direction: number) => {
      const node = trackRef.current;
      if (!node) return;
      const max = node.scrollWidth - node.clientWidth;
      const atEnd = node.scrollLeft >= max - 32;
      if (direction > 0 && atEnd) {
        goTo(0);
        return;
      }
      if (direction < 0 && atEnd) {
        // The last few cards cannot start-align, so "previous" steps back one card width.
        const card = node.children[0] as HTMLElement | undefined;
        const stride = card ? card.offsetWidth + 20 : 420;
        node.style.scrollSnapType = "";
        node.scrollTo({ left: Math.max(0, max - stride), behavior: reduced ? "auto" : "smooth" });
        return;
      }
      goTo(active + direction);
    },
    [active, goTo, reduced],
  );

  // Auto-advance.
  useEffect(() => {
    if (!playing || hold || reduced || items.length < 2) return;
    const id = setInterval(() => {
      if (hoverRef.current) return;
      step(1);
    }, INTERVAL);
    return () => clearInterval(id);
  }, [playing, hold, reduced, step, items.length]);

  const pauseBriefly = () => {
    setHold(true);
    clearTimeout(resumeTimer.current);
    resumeTimer.current = setTimeout(() => setHold(false), 8000);
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label={labels.region}
      className="w-full"
      tabIndex={0}
      onMouseEnter={pauseHover}
      onMouseOver={pauseHover}
      onMouseLeave={(e) => resumeHover(e.currentTarget, e.relatedTarget)}
      onMouseOut={(e) => resumeHover(e.currentTarget, e.relatedTarget)}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") pauseHover();
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") resumeHover(e.currentTarget, e.relatedTarget);
      }}
      onKeyDown={(e) => {
        if (e.altKey || e.metaKey || e.ctrlKey) return;
        const tag = (e.target as HTMLElement).tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
        else if (e.key === "Home") { e.preventDefault(); goTo(0); }
        else if (e.key === "End") { e.preventDefault(); goTo(items.length - 1); }
      }}
      onFocusCapture={() => setHold(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHold(false);
      }}
    >
      <div className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <h2 className="h2 text-balance">{title}</h2>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted-foreground">{description}</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-pressed={!playing}
            aria-label={playing ? labels.pause : labels.play}
            className="grid size-11 place-items-center rounded-full border border-border/80 text-foreground transition-colors hover:bg-surface-2 motion-reduce:hidden"
          >
            {playing ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
          </button>
          <button
            type="button"
            onClick={() => step(-1)}
            disabled={!canPrev}
            aria-label={labels.prev}
            className="grid size-11 place-items-center rounded-full border border-border/80 text-foreground transition-colors enabled:cursor-pointer enabled:hover:bg-surface-2 disabled:opacity-35"
          >
            <ArrowLeft className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label={labels.next}
            className="grid size-11 place-items-center rounded-full border border-border/80 text-foreground transition-colors hover:bg-surface-2"
          >
            <ArrowRight className="size-4" aria-hidden />
          </button>
        </div>
      </div>

      <div className="-mx-4">
        <div
          ref={trackRef}
          onScroll={() => {
            const node = trackRef.current;
            if (node && node.style.scrollSnapType === "none" && node.scrollWidth - node.clientWidth - node.scrollLeft > 40) {
              node.style.scrollSnapType = "";
            }
            cancelAnimationFrame(frameRef.current);
            frameRef.current = requestAnimationFrame(readScroll);
          }}
          onPointerDown={pauseBriefly}
          onTouchStart={pauseBriefly}
          role="group"
          aria-label={`${title}: ${labels.of.replace("{n}", String(active + 1)).replace("{total}", String(items.length))}`}
          tabIndex={0}
          className="flex snap-x snap-mandatory scroll-pe-4 gap-5 overflow-x-auto overscroll-x-contain px-4 pb-4 [-ms-overflow-style:none] [scrollbar-width:none] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-scrollbar]:hidden"
        >
          {items.map((item, index) => {
            const body = (
              <>
                <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-border/70 bg-surface-2">
                  {item.thumb ? (
                    <HotlinkImage
                      src={item.thumb}
                      width={420}
                      height={236}
                      eager={index === 0}
                      className="absolute inset-0 size-full object-cover opacity-90 transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                      fallback={<div className="absolute inset-0 grid place-items-center font-heading text-5xl font-semibold text-muted-foreground/30">{item.name.slice(0, 2)}</div>}
                    />
                  ) : (
                    <div className="absolute inset-0 grid place-items-center font-heading text-5xl font-semibold text-muted-foreground/30">{item.name.slice(0, 2)}</div>
                  )}
                  <span
                    className={cn(
                      "absolute left-3 top-3 rounded-full px-3 py-1 text-sm font-semibold backdrop-blur-sm",
                      item.sponsored ? "border border-primary/60 bg-background/85 text-primary" : "bg-background/85 text-foreground",
                    )}
                  >
                    {item.sponsored ? labels.sponsored : item.tag}
                  </span>
                </div>
                <div className="mt-4 flex items-start justify-between gap-4 px-1">
                  <div className="min-w-0">
                    <h3 className="truncate font-heading text-xl font-semibold tracking-tight text-foreground">{item.name}</h3>
                    <p className="mt-0.5 font-mono text-sm text-muted-foreground">{item.meta}</p>
                    <p className="mt-2 line-clamp-2 text-base leading-snug text-foreground/80">{item.summary}</p>
                  </div>
                  <span className="mt-1 grid size-10 shrink-0 place-items-center rounded-full border border-border/80 text-foreground transition-colors duration-200 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                    <ArrowUpRight className="size-4" aria-hidden />
                  </span>
                </div>
              </>
            );
            const cls = "group w-[80vw] max-w-[400px] shrink-0 snap-start scroll-ml-4 last:snap-end focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background sm:w-[360px] lg:w-[400px]";
            return item.sponsored ? (
              <a key={item.key} href={item.href} target="_blank" rel="sponsored noopener" data-sponsored="true" className={cls} aria-roledescription="slide">
                {body}
                <span className="sr-only">, {labels.external}</span>
              </a>
            ) : (
              <a key={item.key} href={item.href} className={cls} aria-roledescription="slide">
                {body}
              </a>
            );
          })}
        </div>
      </div>

      <div className="mt-6 flex items-center gap-6">
        <div className="relative h-0.5 flex-1 overflow-hidden rounded-full bg-border/60">
          <div className="absolute inset-0 origin-left rounded-full bg-primary" style={{ transform: `scaleX(${Math.max(progress, 1 / Math.max(items.length, 1))})` }} />
        </div>
        <p className="font-mono text-sm tracking-[0.12em]" aria-hidden>
          <span className="text-foreground">{String(active + 1).padStart(2, "0")}</span>
          <span className="text-muted-foreground"> / {String(items.length).padStart(2, "0")}</span>
        </p>
      </div>
    </section>
  );
}

export default Showcase8;
