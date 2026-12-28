"use client";

import Link from "next/link";
import { ArrowDown, ArrowRight, ShieldCheck, Sparkles, Star } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, type MouseEvent, type PointerEvent } from "react";
import { HotlinkImage, ToolLogoPad } from "@/components/hotlink-image";
import { StudioPoster } from "@/components/studio-poster";
import { localePrefix } from "@/i18n/config";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface HeroFanTool {
  slug: string;
  name: string;
  host: string;
  thumb: string | null;
  receiptCount: number;
  categories?: string[];
  controlSurface?: string[];
  sponsoredPin?: boolean;
}

interface KineticLine {
  text: string;
  indent?: boolean;
  accentWord?: string;
}

interface HeroCopy {
  dir?: "ltr" | "rtl";
  wordSplit?: boolean;
  liveBadge: (count: number) => string;
  metaLine: (receipts: number, mcp: number) => string;
  lines: KineticLine[];
  lead: string;
  leadStrong: string;
  exploreCta: string;
  featureCta: string;
  caption: (tools: number, mcp: number, receipts: number) => string;
  cjk?: boolean;
}

function getHeroCopy(locale: Locale): HeroCopy {
  if (locale === "ar") {
    return {
      dir: "rtl",
      wordSplit: true,
      liveBadge: (n) => `فهرس مباشر · ${n} أداة موثّقة`,
      metaLine: (r, m) => `${r} دليلاً رسمياً · ${m} خادم MCP · 22 لغة`,
      lines: [
        { text: "أدوات فيديو الذكاء الاصطناعي، " },
        { text: "موثّقة بالدليل الرسمي.", accentWord: "بالدليل الرسمي." },
      ],
      lead: "كل شارة MCP وAPI وتصدير مدعومة باقتباس من صفحة المورّد الرسمية.",
      leadStrong: "اضغط على أي بطاقة لعرض المواصفات فوراً.",
      exploreCta: "تصفّح المعرض",
      featureCta: "روّج لأداتك · $49",
      caption: (t, m, r) => `${t} أداة · ${m} MCP · ${r} دليل · 22 لغة`,
    };
  }

  if (locale === "zh" || locale === "zh-Hant") {
    const trad = locale === "zh-Hant";
    return {
      cjk: true,
      liveBadge: (n) => (trad ? `即時索引 · ${n} 款已核驗工具` : `实时索引 · ${n} 款已核验工具`),
      metaLine: (r, m) =>
        trad
          ? `${r} 條公開證據 · ${m} 個 MCP 伺服器 · 22 種語言`
          : `${r} 条公开证据 · ${m} 个 MCP 服务器 · 22 种语言`,
      lines: [
        { text: trad ? "AI 影片工具" : "AI 视频工具" },
        { text: trad ? "逐條核驗" : "逐条核验", indent: true },
        { text: trad ? "有據可查。" : "有据可查。", accentWord: trad ? "有據可查。" : "有据可查。" },
      ],
      lead: trad
        ? "每一枚 MCP、API 與匯出標籤皆附官網原文截句。"
        : "每一枚 MCP、API 与导出标签均附官网原文证据。",
      leadStrong: trad ? "瀏覽瀑布流或點擊任意卡片秒看詳情。" : "浏览瀑布流或点击任意卡片秒看详情。",
      exploreCta: trad ? "瀏覽瀑布流" : "浏览瀑布流",
      featureCta: trad ? "推廣你的工具 · $49" : "推广你的工具 · $49",
      caption: (t, m, r) =>
        trad
          ? `${t} 款已核驗 · ${m} 個 MCP · ${r} 條證據 · 22 語言`
          : `${t} 款已核验 · ${m} 个 MCP · ${r} 条证据 · 22 语言`,
    };
  }

  return {
    dir: "ltr",
    liveBadge: (n) => `LIVE INDEX · ${n} VERIFIED TOOLS`,
    metaLine: (r, m) => `${r} PUBLIC RECEIPTS · ${m} MCP SERVERS · 22 LOCALES`,
    lines: [
      { text: "AI VIDEO" },
      { text: "TOOLS, VERIFIED", indent: true },
      { text: "WITH RECEIPTS.", accentWord: "RECEIPTS." },
    ],
    lead: "Every MCP, API, and export badge backed by a vendor-page receipt.",
    leadStrong: "Click any card for instant split-screen specs.",
    exploreCta: "Explore Waterfall",
    featureCta: "Feature Your Tool · $49",
    caption: (t, m, r) => `${t} VERIFIED · ${m} MCP · ${r} RECEIPTS · 22 LOCALES`,
  };
}

function cleanUrl(raw?: string | null): string | null {
  return raw ? raw.replaceAll("&amp;", "&") : null;
}

function isPlainLeftClick(e: MouseEvent<HTMLAnchorElement>) {
  return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
}

export function KineticHero({
  locale,
  toolCount,
  receiptCount,
  mcpCount,
  fanTools,
  onInspect,
}: {
  locale: Locale;
  toolCount: number;
  receiptCount: number;
  mcpCount: number;
  fanTools: HeroFanTool[];
  onInspect?: (slug: string) => void;
}) {
  const prefix = localePrefix(locale);
  const copy = useMemo(() => getHeroCopy(locale), [locale]);
  const zh = locale === "zh" || locale === "zh-Hant";

  const headlineRef = useRef<HTMLHeadingElement>(null);
  const fanRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const fanRafRef = useRef<number | null>(null);
  const reducedRef = useRef(false);
  const charRectsRef = useRef<Array<{ el: HTMLSpanElement; cx: number; cy: number }>>([]);
  const wavePointerRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedRef.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      reducedRef.current = e.matches;
    };
    mq.addEventListener("change", onChange);
    return () => {
      mq.removeEventListener("change", onChange);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      if (fanRafRef.current) window.cancelAnimationFrame(fanRafRef.current);
    };
  }, []);

  const cacheCharPositions = useCallback(() => {
    const root = headlineRef.current;
    if (!root) return;
    const spans = Array.from(root.querySelectorAll<HTMLSpanElement>("[data-k-char]"));
    charRectsRef.current = spans.map((el) => {
      const r = el.getBoundingClientRect();
      return { el, cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
    });
  }, []);

  const applyWave = useCallback(() => {
    rafRef.current = null;
    if (reducedRef.current) return;
    const pt = wavePointerRef.current;
    const items = charRectsRef.current;
    if (!items.length) return;
    const radius = 155;
    for (const item of items) {
      if (!pt) {
        item.el.style.transform = "";
        item.el.style.color = "";
        continue;
      }
      const dx = pt.x - item.cx;
      const dy = pt.y - item.cy;
      const dist = Math.hypot(dx, dy);
      if (dist > radius) {
        item.el.style.transform = "";
        item.el.style.color = "";
        continue;
      }
      const t = 1 - dist / radius;
      const ease = t * t * (3 - 2 * t);
      const lift = -ease * 10;
      const scale = 1 + ease * 0.14;
      const tilt = (dx / radius) * ease * -5;
      item.el.style.transform = `translate3d(0, ${lift.toFixed(2)}px, 0) scale(${scale.toFixed(3)}) rotate(${tilt.toFixed(2)}deg)`;
      if (!item.el.dataset.kAccent && ease > 0.35) {
        item.el.style.color = "#FF3D1F";
      } else {
        item.el.style.color = "";
      }
    }
  }, []);

  const onHeadlineEnter = useCallback(() => {
    if (reducedRef.current) return;
    cacheCharPositions();
  }, [cacheCharPositions]);

  const onHeadlineMove = useCallback(
    (e: PointerEvent<HTMLHeadingElement>) => {
      if (reducedRef.current || e.pointerType === "touch") return;
      if (!charRectsRef.current.length) cacheCharPositions();
      wavePointerRef.current = { x: e.clientX, y: e.clientY };
      if (!rafRef.current) {
        rafRef.current = window.requestAnimationFrame(applyWave);
      }
    },
    [applyWave, cacheCharPositions],
  );

  const onHeadlineLeave = useCallback(() => {
    wavePointerRef.current = null;
    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    rafRef.current = window.requestAnimationFrame(applyWave);
  }, [applyWave]);

  const onHeadlineClick = useCallback(
    (e: MouseEvent<HTMLHeadingElement>) => {
      if (reducedRef.current) return;
      cacheCharPositions();
      const ox = e.clientX;
      const oy = e.clientY;
      for (const item of charRectsRef.current) {
        const dist = Math.hypot(item.cx - ox, item.cy - oy);
        const delay = Math.min(240, dist * 0.45);
        item.el.animate(
          [
            { transform: "translate3d(0, 0, 0) scale(1)" },
            { transform: "translate3d(0, -11px, 0) scale(1.12)" },
            { transform: "translate3d(0, 0, 0) scale(1)" },
          ],
          { duration: 460, delay, easing: "cubic-bezier(0.34, 1.38, 0.64, 1)" },
        );
      }
    },
    [cacheCharPositions],
  );

  const onFanMove = useCallback((e: PointerEvent<HTMLDivElement>) => {
    if (reducedRef.current || e.pointerType === "touch") return;
    const node = fanRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    if (fanRafRef.current) window.cancelAnimationFrame(fanRafRef.current);
    fanRafRef.current = window.requestAnimationFrame(() => {
      node.style.setProperty("--fan-px", `${(nx * 14).toFixed(2)}px`);
      node.style.setProperty("--fan-py", `${(ny * 10).toFixed(2)}px`);
    });
  }, []);

  const onFanLeave = useCallback(() => {
    const node = fanRef.current;
    if (!node) return;
    node.style.setProperty("--fan-px", "0px");
    node.style.setProperty("--fan-py", "0px");
  }, []);

  function openFanTool(e: MouseEvent<HTMLAnchorElement>, slug: string) {
    if (!isPlainLeftClick(e)) return;
    e.preventDefault();
    if (onInspect) {
      onInspect(slug);
    } else {
      window.dispatchEvent(new CustomEvent("fs:open-lightbox", { detail: { slug } }));
    }
  }

  const fan = fanTools.slice(0, 3);

  return (
    <section
      aria-label={zh ? "FrameStack 首页主视觉" : "FrameStack Hero"}
      className="relative mx-auto w-full max-w-[1440px] overflow-x-clip px-3.5 pb-4 pt-5 sm:px-6 lg:px-8 lg:pb-5 lg:pt-6"
    >
      {/* Subtle ultra-light rotating hairline editorial arc watermark (NOT a diagram or dot matrix) */}
      <svg
        aria-hidden
        viewBox="0 0 400 400"
        className="pointer-events-none absolute -end-20 -top-14 size-[340px] opacity-30 motion-safe:animate-[spin_80s_linear_infinite] lg:size-[390px]"
        fill="none"
      >
        <circle cx="200" cy="200" r="186" stroke="rgba(15,17,21,0.11)" strokeWidth="1" strokeDasharray="4 10" />
        <circle cx="200" cy="200" r="142" stroke="rgba(255,61,31,0.18)" strokeWidth="1" strokeDasharray="48 260" />
        <circle cx="200" cy="200" r="98" stroke="rgba(15,17,21,0.06)" strokeWidth="1" />
      </svg>

      <div className="relative z-10 grid items-center gap-6 lg:grid-cols-[minmax(0,56%)_minmax(0,44%)] lg:gap-10">
        {/* Left Column (56%): Live badge + Kinetic variable-font display + CTAs */}
        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center gap-2 sm:gap-3.5">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#FF3D1F] px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.11em] leading-none text-white shadow-[0_6px_18px_-8px_rgba(255,61,31,0.6)]">
              <span aria-hidden className="size-1.5 rounded-full bg-white motion-safe:animate-pulse" />
              <span>{copy.liveBadge(toolCount)}</span>
            </span>
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.09em] text-[#6B717E]">
              {copy.metaLine(receiptCount, mcpCount)}
            </span>
          </div>

          <h1
            ref={headlineRef}
            dir={copy.dir ?? "ltr"}
            onPointerEnter={onHeadlineEnter}
            onPointerMove={onHeadlineMove}
            onPointerLeave={onHeadlineLeave}
            onClick={onHeadlineClick}
            className={cn(
              "font-display mb-3.5 cursor-crosshair select-none font-bold text-[#0F1115] motion-reduce:cursor-default",
              copy.cjk
                ? "text-[clamp(2.15rem,4.4vw,3.9rem)] leading-[1.06] tracking-[-0.025em]"
                : copy.wordSplit
                  ? "text-[clamp(2.1rem,3.9vw,3.45rem)] leading-[1.18] tracking-normal"
                  : "text-[clamp(2.25rem,4.25vw,3.95rem)] leading-[0.9] tracking-[-0.042em]",
            )}
          >
            {copy.lines.map((line, li) => {
              const parts = line.accentWord
                ? [
                    { text: line.text.slice(0, line.text.indexOf(line.accentWord)), accent: false },
                    { text: line.accentWord, accent: true },
                  ]
                : [{ text: line.text, accent: false }];

              return (
                <span
                  key={li}
                  className={cn(
                    "block",
                    !copy.wordSplit && "whitespace-nowrap",
                    line.indent && "ps-0 sm:ps-[clamp(0px,4vw,60px)]",
                  )}
                >
                  {parts.map((part, pi) =>
                    copy.wordSplit
                      ? part.text
                          .split(/(\s+)/)
                          .filter(Boolean)
                          .map((tok, ti) =>
                            /^\s+$/.test(tok) ? (
                              <span key={`${pi}-${ti}`}> </span>
                            ) : (
                              <span
                                key={`${pi}-${ti}`}
                                data-k-char=""
                                data-k-accent={part.accent ? "1" : undefined}
                                className={cn(
                                  "inline-block origin-[50%_72%] transition-[color,transform] duration-200 ease-[cubic-bezier(0.34,1.38,0.64,1)] will-change-transform motion-reduce:transform-none",
                                  part.accent && "text-[#FF3D1F]",
                                )}
                              >
                                {tok}
                              </span>
                            ),
                          )
                      : Array.from(part.text).map((ch, ci) => {
                          if (ch === " ") {
                            return (
                              <span key={`${pi}-${ci}`} className="inline-block w-[0.24em]">
                                {" "}
                              </span>
                            );
                          }
                          return (
                            <span
                              key={`${pi}-${ci}`}
                              data-k-char=""
                              data-k-accent={part.accent ? "1" : undefined}
                              className={cn(
                                "inline-block origin-[50%_72%] pb-[0.03em] transition-[color,transform] duration-200 ease-[cubic-bezier(0.34,1.38,0.64,1)] will-change-transform motion-reduce:transform-none",
                                copy.cjk
                                  ? "font-extrabold leading-[1.08]"
                                  : "leading-[0.93]",
                                part.accent &&
                                  (copy.cjk
                                    ? "text-[#FF3D1F]"
                                    : "font-serif text-[1.13em] font-normal italic tracking-[-0.02em] text-[#FF3D1F]"),
                              )}
                            >
                              {ch}
                            </span>
                          );
                        }),
                  )}
                </span>
              );
            })}
          </h1>

          <p className="mb-4 max-w-[58ch] text-[clamp(0.92rem,1.1vw,1.02rem)] leading-[1.52] text-[#31343D]">
            {copy.lead}{" "}
            <strong className="font-semibold text-[#0F1115]">{copy.leadStrong}</strong>
          </p>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="#waterfall"
              className="fs-magnetic-btn h-11 bg-[#0F1115] px-5 text-[14px] text-white shadow-[0_12px_24px_-12px_rgba(15,17,21,0.45),inset_0_1px_0_rgba(255,255,255,0.14)] hover:bg-[#232732]"
            >
              <span>{copy.exploreCta}</span>
              <ArrowDown className="size-4" aria-hidden />
            </a>

            <Link
              href={`${prefix}/checkout?plan=launch-geo-pack`}
              className="fs-magnetic-btn h-11 bg-[#FF3D1F] px-5 text-[14px] text-white shadow-[0_10px_26px_-10px_rgba(255,61,31,0.56),inset_0_1px_0_rgba(255,255,255,0.28)] hover:bg-[#DF2B10]"
            >
              <Sparkles className="size-4" aria-hidden />
              <span>{copy.featureCta}</span>
              <ArrowRight className="size-4 rtl:rotate-180" aria-hidden />
            </Link>
          </div>
        </div>

        {/* Right Column (44%): Interactive 3-Card Real-Product Cover Fan */}
        <div className="flex min-w-0 flex-col items-center justify-center gap-3 pt-2 lg:pt-1">
          <div
            ref={fanRef}
            onPointerMove={onFanMove}
            onPointerLeave={onFanLeave}
            style={{ "--fan-px": "0px", "--fan-py": "0px" } as React.CSSProperties}
            className="group/fan relative flex h-[204px] w-full max-w-[490px] items-center justify-center perspective-[900px] sm:h-[228px] lg:h-[236px]"
          >
            {fan.map((item, idx) => {
              const imgUrl = cleanUrl(item.thumb);
              const poster = (
                <StudioPoster
                  slug={item.slug}
                  name={item.name}
                  host={item.host}
                  categories={item.categories}
                  controlSurface={item.controlSurface}
                  compact
                />
              );

              const slotTransform =
                idx === 0
                  ? "[transform:translate3d(calc(-84px+var(--fan-px)*-0.75),calc(12px+var(--fan-py)*-0.45),0)_rotate(-7deg)] group-hover/fan:[transform:translate3d(calc(-116px+var(--fan-px)*-0.9),calc(8px+var(--fan-py)*-0.55),0)_rotate(-10.5deg)] z-[1]"
                  : idx === 1
                    ? "[transform:translate3d(calc(0px+var(--fan-px)*1.0),calc(-10px+var(--fan-py)*-0.95),0)_rotate(0deg)_scale(1.04)] group-hover/fan:[transform:translate3d(calc(0px+var(--fan-px)*1.1),calc(-16px+var(--fan-py)*-1.05),0)_rotate(0deg)_scale(1.06)] z-[3]"
                    : "[transform:translate3d(calc(84px+var(--fan-px)*0.75),calc(14px+var(--fan-py)*-0.4),0)_rotate(7deg)] group-hover/fan:[transform:translate3d(calc(116px+var(--fan-px)*0.9),calc(9px+var(--fan-py)*-0.5),0)_rotate(10.5deg)] z-[2]";

              return (
                <Link
                  key={item.slug}
                  href={`${prefix}/tools/${item.slug}`}
                  onClick={(e) => openFanTool(e, item.slug)}
                  aria-label={zh ? `快速预览 ${item.name}` : `Inspect ${item.name}`}
                  className={cn(
                    "absolute w-[184px] origin-[center_80%] overflow-hidden rounded-[18px] border border-[rgba(15,17,21,0.09)] bg-white shadow-[0_22px_44px_-20px_rgba(15,17,21,0.24),0_4px_12px_-6px_rgba(15,17,21,0.08)] transition-[transform,box-shadow] duration-400 ease-[cubic-bezier(0.34,1.38,0.64,1)] will-change-transform hover:!z-20 hover:![transform:translate3d(0px,-20px,0)_rotate(0deg)_scale(1.08)] hover:shadow-[0_32px_64px_-20px_rgba(15,17,21,0.32),0_0_0_1.5px_rgba(255,61,31,0.32)] motion-reduce:transition-none sm:w-[222px] lg:w-[232px]",
                    slotTransform,
                    idx === 1 && "shadow-[0_26px_56px_-22px_rgba(15,17,21,0.28),0_4px_14px_-6px_rgba(15,17,21,0.1)]",
                  )}
                >
                  {item.sponsoredPin ? (
                    <div className="flex items-center justify-between border-b border-[rgba(185,122,0,0.24)] bg-[#FDF8EC] px-2.5 py-1 font-mono text-[9.5px] font-bold uppercase tracking-[0.08em] text-[#845600]">
                      <span className="inline-flex items-center gap-1">
                        <Star className="size-2.5 fill-[#B97A00] text-[#B97A00]" aria-hidden />
                        <span>{zh ? "精选置顶" : "SPONSORED"}</span>
                      </span>
                      <span dir="ltr" className="truncate opacity-80">{item.host}</span>
                    </div>
                  ) : null}

                  <div className="relative aspect-[1.88/1] w-full overflow-hidden border-b border-[rgba(15,17,21,0.06)] bg-[#ECE8DF]">
                    {imgUrl ? (
                      <HotlinkImage
                        src={imgUrl}
                        alt={item.name}
                        width={464}
                        height={246}
                        priority={idx === 1 ? "high" : "low"}
                        eager={idx === 1}
                        className="absolute inset-0 size-full object-cover"
                        fallback={poster}
                      />
                    ) : (
                      poster
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 bg-white px-2.5 py-2">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <ToolLogoPad host={item.host} name={item.name} size={22} />
                      <span className="truncate font-display text-[12px] font-bold text-[#0F1115]">
                        {item.name}
                      </span>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-[#E9F6F0] px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums text-[#0F8B5F]">
                      <ShieldCheck className="size-2.5" aria-hidden />
                      {item.receiptCount}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          <p className="border-t border-[rgba(15,17,21,0.08)] pt-2 text-center font-mono text-[10.5px] font-medium uppercase tracking-[0.09em] text-[#6B717E]">
            {copy.caption(toolCount, mcpCount, receiptCount)}
          </p>
        </div>
      </div>
    </section>
  );
}
