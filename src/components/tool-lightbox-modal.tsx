"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, ExternalLink, Play, ShieldCheck, X } from "lucide-react";
import { useEffect, useState } from "react";
import { AttrBadge, NotVerified } from "@/components/attr-badge";
import { CompareToggleButton } from "@/components/compare/compare-toggle-button";
import { HotlinkImage, ToolLogoPad } from "@/components/hotlink-image";
import { CardHeartButton, CopyPromoChip, DetailAdOrSponsorSlot } from "@/components/monetization/sponsor-slots";
import { StudioPoster } from "@/components/studio-poster";
import { TerminalCodeBlock } from "@/components/terminal-code-block";
import { localePrefix } from "@/i18n/config";
import { outboundLink } from "@/lib/affiliates";
import type { CompactTool } from "@/lib/filter-core";
import { uiText, vl } from "@/lib/labels";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface LightboxReceiptItem {
  label: string;
  quote?: string;
  url?: string;
}

export interface WaterfallToolItem extends CompactTool {
  youtubeId?: string | null;
  promoCode?: string | null;
  adFree?: boolean;
  paidTier?: string;
  receipts?: LightboxReceiptItem[];
  receiptQuote?: string | null;
  mcpSnippet?: string | null;
  upvoteSeed?: number;
}

function cleanUrl(raw?: string | null): string | null {
  return raw ? raw.replaceAll("&amp;", "&") : null;
}

export function ToolLightboxModal({
  tool,
  locale,
  index,
  total,
  onClose,
  onPrev,
  onNext,
}: {
  tool: WaterfallToolItem | null;
  locale: Locale;
  index: number;
  total: number;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}) {
  const [playDemo, setPlayDemo] = useState(false);

  useEffect(() => {
    setPlayDemo(false);
  }, [tool?.slug]);

  useEffect(() => {
    if (!tool) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowLeft" && onPrev) {
        e.preventDefault();
        onPrev();
      } else if (e.key === "ArrowRight" && onNext) {
        e.preventDefault();
        onNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [tool, onClose, onPrev, onNext]);

  if (!tool) return null;

  const zh = locale === "zh" || locale === "zh-Hant";
  const prefix = localePrefix(locale);
  const fullPageHref = `${prefix}/tools/${tool.slug}`;
  const out = outboundLink(tool, "site", "lightbox");
  const imgSrc = cleanUrl(tool.thumb);
  const receiptCount = tool.verifiedCount ?? tool.ev.length;
  const evSet = new Set(tool.ev);

  const poster = (
    <div className="aspect-[16/10] w-full max-w-[540px] overflow-hidden rounded-[20px] border border-[rgba(15,17,21,0.08)] shadow-[0_24px_60px_-24px_rgba(15,17,21,0.22)]">
      <StudioPoster
        slug={tool.slug}
        name={tool.name}
        host={tool.host}
        categories={tool.categories}
        controlSurface={tool.controlSurface}
      />
    </div>
  );

  const compareItem = {
    slug: tool.slug,
    name: tool.name,
    host: tool.host,
    thumb: imgSrc,
    categories: tool.categories ?? [],
    controlSurface: tool.controlSurface,
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={tool.name}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#F5F3EE]/86 p-2.5 backdrop-blur-md sm:p-5"
    >
      <div className="relative grid h-[min(92dvh,740px)] w-full max-w-[1060px] grid-cols-1 overflow-hidden rounded-3xl border border-[rgba(15,17,21,0.09)] bg-white shadow-[0_40px_100px_-24px_rgba(15,17,21,0.34),0_12px_32px_-12px_rgba(15,17,21,0.14)] md:h-[min(86dvh,740px)] md:grid-cols-[58%_42%]">
        {/* Left Stage (58%): Warm-Linen Museum Studio Mat */}
        <div className="fs-linen-mat relative flex h-[250px] shrink-0 items-center justify-center overflow-hidden border-b border-[rgba(15,17,21,0.08)] p-5 sm:h-[310px] md:h-full md:border-b-0 md:border-e md:p-8">
          {/* Top-start counter pill */}
          {total > 1 ? (
            <span className="absolute start-4 top-4 z-10 rounded-full border border-[rgba(15,17,21,0.09)] bg-white/92 px-3 py-1 font-mono text-[11px] font-semibold tabular-nums text-[#0F1115] shadow-[0_4px_12px_-4px_rgba(15,17,21,0.16)] backdrop-blur-md">
              {index + 1} / {total}
            </span>
          ) : null}

          {/* Mobile close pill */}
          <button
            type="button"
            onClick={onClose}
            aria-label={zh ? "关闭预览" : "Close preview"}
            className="absolute end-4 top-4 z-10 grid size-9 place-items-center rounded-full border border-[rgba(15,17,21,0.1)] bg-white/94 text-[#0F1115] shadow-[0_6px_16px_-6px_rgba(15,17,21,0.22)] md:hidden"
          >
            <X className="size-4" aria-hidden />
          </button>

          {/* Previous / Next floating arrows */}
          {onPrev && total > 1 ? (
            <button
              type="button"
              onClick={onPrev}
              aria-label={zh ? "上一个工具" : "Previous tool"}
              className="absolute start-3 top-1/2 z-10 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-[rgba(15,17,21,0.09)] bg-white/92 text-[#0F1115] shadow-[0_10px_24px_-10px_rgba(15,17,21,0.28)] backdrop-blur-md transition-transform hover:scale-105 hover:bg-white md:start-4"
            >
              <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden />
            </button>
          ) : null}

          {onNext && total > 1 ? (
            <button
              type="button"
              onClick={onNext}
              aria-label={zh ? "下一个工具" : "Next tool"}
              className="absolute end-3 top-1/2 z-10 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-[rgba(15,17,21,0.09)] bg-white/92 text-[#0F1115] shadow-[0_10px_24px_-10px_rgba(15,17,21,0.28)] backdrop-blur-md transition-transform hover:scale-105 hover:bg-white md:end-4"
            >
              <ArrowRight className="size-4 rtl:rotate-180" aria-hidden />
            </button>
          ) : null}

          {/* Centered museum artwork OR on-demand YouTube player */}
          <div className="relative z-[2] flex size-full items-center justify-center">
            {tool.youtubeId && playDemo ? (
              <div className="relative aspect-video w-full max-w-[580px] overflow-hidden rounded-[18px] bg-white shadow-[0_24px_60px_-22px_rgba(15,17,21,0.38)]">
                <iframe
                  className="size-full border-0"
                  src={`https://www.youtube-nocookie.com/embed/${tool.youtubeId}?autoplay=1`}
                  title={`${tool.name} official demo`}
                  allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="relative flex max-h-full max-w-full items-center justify-center">
                {imgSrc ? (
                  <div className="relative overflow-hidden rounded-[18px] bg-white shadow-[0_24px_60px_-22px_rgba(15,17,21,0.34)]">
                    <HotlinkImage
                      src={imgSrc}
                      alt={tool.name}
                      width={960}
                      height={540}
                      eager
                      showSkeleton={false}
                      className="block max-h-[210px] w-auto max-w-full object-contain sm:max-h-[260px] md:max-h-[580px]"
                      fallback={poster}
                    />
                  </div>
                ) : (
                  poster
                )}

                {tool.youtubeId ? (
                  <button
                    type="button"
                    onClick={() => setPlayDemo(true)}
                    className="fs-magnetic-btn absolute h-12 bg-white/96 px-5 text-[14px] font-bold text-[#0F1115] shadow-[0_18px_40px_-12px_rgba(15,17,21,0.42)] hover:bg-[#FF3D1F] hover:text-white"
                  >
                    <Play className="size-4 fill-current" aria-hidden />
                    <span>{zh ? "播放官方演示" : "Play Official Demo"}</span>
                  </button>
                ) : null}
              </div>
            )}
          </div>
        </div>

        {/* Right Panel (42%): Scrollable Editorial Spec Sheet + Sticky CTA Footer */}
        <div className="flex min-h-0 flex-1 flex-col bg-white">
          {/* Header */}
          <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[rgba(15,17,21,0.08)] px-5 pb-3.5 pt-4 sm:px-6 sm:pt-5">
            <div className="flex min-w-0 items-center gap-3">
              <ToolLogoPad host={tool.host} name={tool.name} size={48} />
              <div className="min-w-0">
                <h2 className="font-display flex flex-wrap items-center gap-1.5 text-[20px] font-extrabold leading-tight tracking-[-0.03em] text-[#0F1115]">
                  <span className="truncate">{tool.name}</span>
                  {receiptCount > 0 ? (
                    <ShieldCheck className="size-4 shrink-0 text-[#0F8B5F]" aria-hidden />
                  ) : null}
                </h2>
                <a
                  href={out.href}
                  target="_blank"
                  rel={out.rel}
                  dir="ltr"
                  className="mt-0.5 inline-flex max-w-full items-center gap-1 truncate font-mono text-[11.5px] text-[#6B717E] transition-colors hover:text-[#FF3D1F] [unicode-bidi:isolate]"
                >
                  <span className="truncate">{tool.host}</span>
                  <ExternalLink className="size-3 shrink-0" aria-hidden />
                </a>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={zh ? "关闭预览" : "Close preview"}
              className="hidden size-8 shrink-0 place-items-center rounded-full border border-[rgba(15,17,21,0.1)] bg-[#F8F6F1] text-[#31343D] transition-colors hover:bg-[#0F1115] hover:text-white md:grid"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="fs-scrollbar flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 py-4 sm:px-6">
            {/* Social & protocol bar */}
            <div className="flex flex-wrap items-center gap-2">
              <CardHeartButton
                slug={tool.slug}
                initialCount={tool.upvoteSeed}
                locale={locale}
                className="border border-[rgba(15,17,21,0.1)] bg-[#F8F6F1] px-3 py-1.5"
              />
              <CompareToggleButton item={compareItem} locale={locale} compact />
              {tool.controlSurface.slice(0, 3).map((v) => (
                <AttrBadge
                  key={v}
                  value={v}
                  locale={locale}
                  kind="control"
                  verified={evSet.has(`controlSurface:${v}`)}
                />
              ))}
            </div>

            <p className="text-[14.5px] leading-[1.6] text-[#31343D]">{tool.summaryText}</p>

            {tool.promoCode ? (
              <CopyPromoChip code={tool.promoCode} slug={tool.slug} locale={locale} />
            ) : null}

            {/* Clean 2x2 Spec Grid */}
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-[rgba(15,17,21,0.08)] bg-[#F8F6F1] p-2.5">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#6B717E]">
                  {zh ? "控制方式" : "Control"}
                </p>
                <p className="mt-1 truncate text-[13px] font-bold text-[#0F1115]">
                  {tool.controlSurface.length
                    ? tool.controlSurface.slice(0, 2).map((v) => vl(v, locale)).join(" · ")
                    : uiText("notVerified", locale)}
                </p>
              </div>
              <div className="rounded-xl border border-[rgba(15,17,21,0.08)] bg-[#F8F6F1] p-2.5">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#6B717E]">
                  {zh ? "导出格式" : "Exports"}
                </p>
                <p className="mt-1 truncate text-[13px] font-bold text-[#0F1115]">
                  {tool.exports.length
                    ? tool.exports.slice(0, 2).map((v) => vl(v, locale)).join(" · ")
                    : uiText("notVerified", locale)}
                </p>
              </div>
              <div className="rounded-xl border border-[rgba(15,17,21,0.08)] bg-[#F8F6F1] p-2.5">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#6B717E]">
                  {zh ? "免费方案" : "Free Tier"}
                </p>
                <p
                  className={cn(
                    "mt-1 truncate text-[13px] font-bold",
                    tool.freeTier === true ? "text-[#0F8B5F]" : "text-[#6B717E]",
                  )}
                >
                  {tool.freeTier === true
                    ? zh
                      ? "✓ 官网已确认"
                      : "✓ Confirmed"
                    : uiText("notVerified", locale)}
                </p>
              </div>
              <div className="rounded-xl border border-[rgba(15,17,21,0.08)] bg-[#F8F6F1] p-2.5">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#6B717E]">
                  {zh ? "开源 / 协议" : "Open Source"}
                </p>
                <p className="mt-1 truncate text-[13px] font-bold text-[#0F1115]">
                  {tool.openSource
                    ? tool.license ?? (zh ? "开源" : "OSS")
                    : zh
                      ? "闭源 / 未注明"
                      : "No / Proprietary"}
                </p>
              </div>
            </div>

            {/* Verified Receipts */}
            <div>
              <div className="mb-2 flex items-center justify-between font-mono text-[10.5px] font-bold uppercase tracking-[0.11em] text-[#6B717E]">
                <span>{zh ? "官网核验证据" : "Verified Receipts"}</span>
                <span className="tabular-nums text-[#0F8B5F]">{receiptCount} ✓</span>
              </div>

              {tool.receipts && tool.receipts.length > 0 ? (
                <ul className="flex flex-col gap-1.5">
                  {tool.receipts.slice(0, 4).map((item, idx) => (
                    <li
                      key={`${item.label}-${idx}`}
                      className="rounded-xl border border-[rgba(15,139,95,0.16)] bg-[#FAFBF9] px-3 py-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex min-w-0 items-center gap-1.5 text-[12px] font-semibold text-[#0F1115]">
                          <ShieldCheck className="size-3.5 shrink-0 text-[#0F8B5F]" aria-hidden />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.url ? (
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener nofollow"
                            className="shrink-0 font-mono text-[10.5px] font-semibold text-[#0F8B5F] hover:underline"
                          >
                            {zh ? "原文 ↗" : "Source ↗"}
                          </a>
                        ) : null}
                      </div>
                      {item.quote ? (
                        <p
                          dir="ltr"
                          lang="en"
                          className="mt-1 line-clamp-2 text-[11.5px] leading-[1.45] text-[#4A4F5A] [unicode-bidi:isolate]"
                        >
                          &ldquo;{item.quote}&rdquo;
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="rounded-xl border border-dashed border-[rgba(15,17,21,0.14)] bg-[#F8F6F1] px-3 py-2.5 text-[12px] text-[#4A4F5A]">
                  {receiptCount > 0
                    ? zh
                      ? `已收录 ${receiptCount} 条官网原文证据，点击下方「打开完整详情页」查看全部引文。`
                      : `${receiptCount} evidence receipts recorded against ${tool.host}. Open full page for every quote.`
                    : (
                        <NotVerified locale={locale} />
                      )}
                </div>
              )}
            </div>

            {/* Compact light archival TerminalCodeBlock for MCP/CLI */}
            {tool.mcpSnippet ? (
              <TerminalCodeBlock
                title={zh ? "MCP / CLI 快捷配置" : "MCP / CLI Quick Config"}
                code={tool.mcpSnippet}
                language={tool.mcpSnippet.trimStart().startsWith("{") ? "json" : "bash"}
                copyLabel={zh ? "复制" : "Copy"}
                copiedLabel={zh ? "已复制" : "Copied"}
              />
            ) : null}

            {/* Free-listing Native Ad/Partner slot (HIDDEN when adFree!) */}
            {!tool.adFree ? (
              <DetailAdOrSponsorSlot
                toolSlug={tool.slug}
                toolName={tool.name}
                adFree={tool.adFree}
                locale={locale}
              />
            ) : null}
          </div>

          {/* Sticky Bottom Footer */}
          <div className="flex shrink-0 items-center gap-2.5 border-t border-[rgba(15,17,21,0.08)] bg-white px-5 py-3.5 sm:px-6">
            <a
              href={out.href}
              target="_blank"
              rel={out.rel}
              className="fs-magnetic-btn h-10 flex-1 bg-[#FF3D1F] px-4 text-[13.5px] font-semibold text-white shadow-[0_10px_22px_-10px_rgba(255,61,31,0.5)] hover:bg-[#DF2B10]"
            >
              <span>{zh ? "访问官网" : "Visit Official Site"}</span>
              <ArrowUpRight className="size-4" aria-hidden />
            </a>
            <Link
              href={fullPageHref}
              onClick={onClose}
              className="fs-magnetic-btn h-10 border border-[rgba(15,17,21,0.16)] bg-white px-4 text-[13.5px] font-semibold text-[#0F1115] hover:border-[#0F1115] hover:bg-[#F8F6F1]"
            >
              <span>{zh ? "完整详情页" : "Open Full Page"}</span>
              <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
