import Link from "next/link";
import { ArrowUpRight, Play, ShieldCheck, Star } from "lucide-react";
import { AttrBadge, NotVerified } from "@/components/attr-badge";
import { CompareToggleButton } from "@/components/compare/compare-toggle-button";
import { HotlinkImage, ToolLogoPad } from "@/components/hotlink-image";
import {
  CardHeartButton,
  CardInspectButton,
  CopyPromoChip,
} from "@/components/monetization/sponsor-slots";
import { StudioPoster } from "@/components/studio-poster";
import { localePrefix } from "@/i18n/config";
import { outboundLink } from "@/lib/affiliates";
import {
  cardAutonomyValue,
  cardControlValues,
  cardExportValues,
  cardFreeTierCopy,
  cardOpenSourceLabel,
} from "@/lib/card-facts";
import type { CompactTool } from "@/lib/filter-core";
import { uiText } from "@/lib/labels";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

export type ToolCardSilhouette = "wide" | "tall" | "square" | "receipt" | "sponsored";

const MAT_PALETTES = [
  "#F2F7F4",
  "#F1F4FC",
  "#FCF4EE",
  "#FAF6EC",
  "#F4F2FA",
  "#F0F6F6",
] as const;

function matBgFor(seedStr: string): string {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i += 1) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return MAT_PALETTES[Math.abs(h) % MAT_PALETTES.length];
}

/**
 * Luminous warm-gallery media stage with deterministic pastel StudioPoster fallback.
 * Never displays broken image icons or dark black mechanical boxes.
 */
export function ToolThumb({
  tool,
  locale = "en",
  eager = false,
  receiptCount = 0,
  sponsored = false,
  silhouette = "wide",
  onInspect,
}: {
  tool: Pick<CompactTool, "thumb" | "name" | "youtube"> &
    Partial<
      Pick<
        CompactTool,
        "slug" | "host" | "categories" | "controlSurface" | "freeTier" | "openSource" | "license"
      >
    >;
  locale?: Locale;
  eager?: boolean;
  receiptCount?: number;
  sponsored?: boolean;
  silhouette?: ToolCardSilhouette;
  onInspect?: (slug: string) => void;
}) {
  const zh = locale === "zh" || locale === "zh-Hant";
  const openSource = cardOpenSourceLabel({
    openSource: Boolean(tool.openSource),
    license: tool.license ?? null,
  });
  const freeTierInfo = cardFreeTierCopy(locale, tool.freeTier ?? null);
  const primaryCat = tool.categories?.[0]?.replace(/-/g, " ") ?? (zh ? "AI 视频" : "AI Video");
  const isMcp = Boolean(tool.controlSurface?.includes("mcp"));

  const poster = (
    <StudioPoster
      slug={tool.slug}
      name={tool.name}
      host={tool.host}
      categories={tool.categories}
      controlSurface={tool.controlSurface}
    />
  );

  const compareItem = tool.slug
    ? {
        slug: tool.slug,
        name: tool.name,
        host: tool.host ?? "",
        thumb: tool.thumb ?? null,
        categories: tool.categories ?? [],
        controlSurface: tool.controlSurface ?? [],
      }
    : null;

  const badge = tool.youtube
    ? {
        label: "DEMO",
        tone: "bg-[#FF3D1F]/95 text-white border-[#FF3D1F]/40",
        isDemo: true,
      }
    : isMcp
      ? {
          label: "MCP",
          tone: "bg-white/95 text-[#0F8B5F] border-[#0F1115]/[0.08]",
          isDemo: false,
        }
      : openSource
        ? {
            label: openSource === "OSS" ? "OSS" : openSource,
            tone: "bg-white/95 text-[#0F8B5F] border-[#0F1115]/[0.08]",
            isDemo: false,
          }
        : freeTierInfo.verified
          ? {
              label: zh ? "免费档" : "Free tier",
              tone: "bg-white/95 text-[#0F1115] border-[#0F1115]/[0.08]",
              isDemo: false,
            }
          : null;

  const matBg = matBgFor(tool.slug || tool.name);

  if (silhouette === "tall" || silhouette === "square") {
    const isSquare = silhouette === "square";
    return (
      <div
        className={cn(
          "relative flex w-full flex-col justify-between overflow-hidden border-b border-[rgba(15,17,21,0.06)] p-3.5",
          isSquare ? "aspect-[1.08/1] gap-2.5" : "aspect-[0.94/1] gap-3",
        )}
        style={{
          background: isSquare
            ? `radial-gradient(circle at 28% 18%, #FFFFFF 0%, ${matBg} 100%)`
            : `linear-gradient(165deg, ${matBg} 0%, #FFFFFF 100%)`,
        }}
      >
        <div className="relative z-[2] flex items-center justify-between gap-2">
          <span className="truncate rounded-full border border-[#0F1115]/[0.08] bg-white/90 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-[#4A4F5A]">
            {primaryCat}
          </span>
          {compareItem ? (
            <div className="opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
              <CompareToggleButton locale={locale} item={compareItem} />
            </div>
          ) : null}
        </div>

        <div className="relative z-[2] aspect-[1.85/1] w-full overflow-hidden rounded-[13px] border border-[#0F1115]/[0.08] bg-white shadow-[0_14px_30px_-16px_rgba(15,17,21,0.22)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-0.5 group-hover:scale-[1.02]">
          {tool.thumb ? (
            <HotlinkImage
              src={tool.thumb}
              alt={tool.name}
              width={480}
              height={260}
              eager={eager}
              className={cn(
                "absolute inset-0 size-full",
                /opengraph\.githubassets\.com/i.test(tool.thumb)
                  ? "bg-white object-contain p-1.5"
                  : "object-cover",
              )}
              fallback={poster}
            />
          ) : (
            poster
          )}
        </div>

        <div className="relative z-[2] flex items-center justify-between gap-2 rounded-[13px] border border-[#0F1115]/[0.07] bg-white/88 px-2.5 py-2 backdrop-blur-xs">
          <div className="flex min-w-0 items-center gap-2">
            <ToolLogoPad host={tool.host} name={tool.name} size={32} />
            <div className="min-w-0">
              <p className="truncate font-display text-[13px] font-bold leading-tight text-[#0F1115]">
                {tool.name}
              </p>
              {tool.host ? (
                <p
                  dir="ltr"
                  className="truncate font-mono text-[10.5px] text-[#6B717E] [unicode-bidi:isolate]"
                >
                  {tool.host}
                </p>
              ) : null}
            </div>
          </div>
          {receiptCount > 0 ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#E9F6F0] px-2 py-0.5 font-mono text-[10.5px] font-bold tabular-nums text-[#0F8B5F]">
              <ShieldCheck className="size-3" aria-hidden />
              {receiptCount}
            </span>
          ) : null}
        </div>

        {onInspect && tool.slug ? (
          <CardInspectButton
            slug={tool.slug}
            label={zh ? `快速预览 ${tool.name}` : `Quick view ${tool.name}`}
            onInspect={onInspect}
          />
        ) : null}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative aspect-[16/9.4] w-full overflow-hidden border-b bg-[#ECE8DF]",
        sponsored ? "border-[rgba(185,122,0,0.18)]" : "border-[rgba(15,17,21,0.06)]",
      )}
    >
      {tool.thumb ? (
        <HotlinkImage
          src={tool.thumb}
          alt={tool.name}
          width={480}
          height={282}
          eager={eager}
          className={cn(
            "absolute inset-0 size-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.045] motion-reduce:transition-none motion-reduce:group-hover:scale-100",
            /opengraph\.githubassets\.com/i.test(tool.thumb)
              ? "bg-white object-contain p-2"
              : "object-cover",
          )}
          fallback={poster}
        />
      ) : (
        poster
      )}

      {/* Subtle glass sheen sweep on hover */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1] -translate-x-full bg-[linear-gradient(115deg,transparent_22%,rgba(255,255,255,0.28)_48%,transparent_70%)] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-full motion-reduce:hidden"
      />

      {/* Top-start status pill (never used for sponsored ribbon — sponsored ribbon sits cleanly ABOVE media!) */}
      <div className="pointer-events-none absolute start-2.5 top-2.5 z-[3] flex items-center gap-1.5">
        {badge ? (
          <span
            dir="ltr"
            className={cn(
              "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10.5px] font-bold leading-tight shadow-[0_4px_10px_-4px_rgba(15,17,21,0.18)] [unicode-bidi:isolate]",
              badge.tone,
            )}
          >
            {badge.isDemo ? <Play className="size-2.5 fill-current" aria-hidden /> : null}
            <span>{badge.label}</span>
          </span>
        ) : null}
        {receiptCount > 0 && !sponsored ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-[#0F1115]/[0.08] bg-white/94 px-2 py-0.5 font-mono text-[10.5px] font-bold tabular-nums text-[#0F8B5F] shadow-[0_4px_10px_-4px_rgba(15,17,21,0.16)]">
            <ShieldCheck className="size-3" aria-hidden />
            <span>{receiptCount}</span>
          </span>
        ) : null}
      </div>

      {/* Top-end hover `+ Compare` glass pill */}
      {compareItem ? (
        <div className="absolute end-2.5 top-2.5 z-[4] opacity-100 transition-[opacity,transform] duration-200 sm:-translate-y-1 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:group-focus-within:translate-y-0 sm:group-focus-within:opacity-100">
          <CompareToggleButton locale={locale} item={compareItem} />
        </div>
      ) : null}

      {/* Center subtle play orb for YouTube video demos */}
      {tool.youtube ? (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[2] grid place-items-center"
        >
          <span className="grid size-10 place-items-center rounded-full bg-white/92 text-[#FF3D1F] shadow-[0_10px_24px_-8px_rgba(15,17,21,0.34)] transition-transform duration-300 ease-[cubic-bezier(0.34,1.38,0.64,1)] group-hover:scale-110">
            <Play className="ms-0.5 size-4 fill-current" aria-hidden />
          </span>
        </span>
      ) : null}

      {onInspect && tool.slug ? (
        <CardInspectButton
          slug={tool.slug}
          label={zh ? `快速预览 ${tool.name}` : `Quick view ${tool.name}`}
          onInspect={onInspect}
        />
      ) : null}
    </div>
  );
}

/**
 * Master Tool Card v3 — Pure Warm Daylight Archival Gallery Card.
 * Luminous `#FFFFFF` surface, 5 editorial silhouettes (`wide | tall | square | receipt | sponsored`),
 * real cover + `ToolLogoPad`, emerald verified check, hover `+ Compare` glass pill, tactile heart upvote.
 *
 * Keeps calls to `cardControlValues(`, `cardExportValues(`, `cardFreeTierCopy(`, and `cardOpenSourceLabel(`
 * directly inside this file for catalog/FAQ contract verification.
 */
export function ToolCard({
  tool,
  locale = "en",
  className,
  eagerThumb = false,
  sponsored = false,
  silhouette,
  promoCode,
  receiptQuote,
  upvoteCount,
  onInspect,
}: {
  tool: CompactTool;
  locale?: Locale;
  className?: string;
  eagerThumb?: boolean;
  sponsored?: boolean;
  silhouette?: ToolCardSilhouette;
  promoCode?: string;
  receiptQuote?: string;
  upvoteCount?: number;
  onInspect?: (slug: string) => void;
}) {
  const prefix = localePrefix(locale);
  const href = `${prefix}/tools/${tool.slug}`;
  const control = cardControlValues(tool, locale);
  const autonomy = cardAutonomyValue(tool, locale);
  const exportsShown = cardExportValues(tool, locale);
  const freeTierCopy = cardFreeTierCopy(locale, tool.freeTier);
  const openSource = cardOpenSourceLabel({
    openSource: Boolean(tool.openSource),
    license: tool.license ?? null,
  });
  const out = outboundLink(tool, "site", "card");
  const receiptCount = tool.verifiedCount ?? tool.ev.length;
  const siteLabel = uiText("officialSite", locale);
  const zh = locale === "zh" || locale === "zh-Hant";

  const resolvedSilhouette: ToolCardSilhouette =
    silhouette ?? (sponsored ? "sponsored" : "wide");
  const isSponsored = sponsored || resolvedSilhouette === "sponsored";
  const showHeaderBrand =
    resolvedSilhouette !== "tall" && resolvedSilhouette !== "square";

  return (
    <article
      data-silhouette={resolvedSilhouette}
      className={cn(
        "fs-card group flex h-full min-w-0 flex-col overflow-hidden rounded-[20px] transition-[transform,box-shadow,border-color] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)]",
        isSponsored
          ? "fs-ivory-sponsor hover:border-[rgba(185,122,0,0.5)] hover:shadow-[0_20px_42px_-18px_rgba(185,122,0,0.28)]"
          : "border border-[rgba(15,17,21,0.08)] bg-white shadow-[0_1px_2px_rgba(15,17,21,0.03),0_12px_28px_-18px_rgba(15,17,21,0.14)] hover:border-[rgba(15,17,21,0.15)] hover:shadow-[0_2px_6px_rgba(15,17,21,0.05),0_22px_44px_-22px_rgba(15,17,21,0.22)]",
        className,
      )}
    >
      {/* Dedicated ivory-gold sponsored ribbon cleanly ABOVE image artwork */}
      {isSponsored ? (
        <div className="relative z-[2] flex items-center justify-between gap-2 border-b border-[rgba(185,122,0,0.22)] bg-[linear-gradient(135deg,#FFFDF4_0%,#FFF1C9_100%)] px-3.5 py-2 font-mono text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#7D5100]">
          <span className="inline-flex items-center gap-1">
            <Star className="size-3 fill-[#B97A00] text-[#B97A00]" aria-hidden />
            <span>{zh ? "赞助 · 精选置顶" : "SPONSORED · FEATURED"}</span>
          </span>
          <span dir="ltr" className="truncate font-medium opacity-80 [unicode-bidi:isolate]">
            {tool.host}
          </span>
        </div>
      ) : null}

      <ToolThumb
        tool={tool}
        locale={locale}
        eager={eagerThumb}
        receiptCount={receiptCount}
        sponsored={isSponsored}
        silhouette={resolvedSilhouette}
        onInspect={onInspect}
      />

      <div className="flex flex-1 flex-col gap-2.5 p-3.5">
        {/* Header brand lockup (hidden on tall/square mats where brand floats inside mat) */}
        {showHeaderBrand ? (
          <header className="flex items-start gap-2.5">
            <ToolLogoPad host={tool.host} name={tool.name} size={36} />
            <div className="min-w-0 flex-1 text-start">
              <h3 className="truncate font-display text-[15px] font-bold leading-tight tracking-[-0.02em] text-[#0F1115]">
                <Link
                  href={href}
                  className="card-link transition-colors hover:text-[#FF3D1F] focus-visible:outline-hidden"
                >
                  {tool.name}
                </Link>
              </h3>
              <p
                dir="ltr"
                className="mt-0.5 truncate font-mono text-[11px] text-[#6B717E] [unicode-bidi:isolate]"
              >
                {tool.host}
              </p>
            </div>
            {openSource ? (
              <span
                dir="ltr"
                className="shrink-0 rounded-full border border-[#0F8B5F]/22 bg-[#E9F6F0] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#0F8B5F] [unicode-bidi:isolate]"
              >
                {openSource}
              </span>
            ) : null}
          </header>
        ) : (
          <h3 className="sr-only">
            <Link href={href} className="card-link">
              {tool.name}
            </Link>
          </h3>
        )}

        {/* Punchy value summary */}
        <p className="line-clamp-2 text-start text-[13px] font-medium leading-[1.46] text-[#31343D] wrap-anywhere">
          {tool.summaryText}
        </p>

        {/* Silhouette D — Editorial Verified Receipt Quote Strip */}
        {resolvedSilhouette === "receipt" || receiptQuote ? (
          <div className="rounded-xl border border-[#0F8B5F]/18 border-s-[2.5px] border-s-[#0F8B5F] bg-[#F8F6F1] px-3 py-2 text-[12px] leading-[1.45] text-[#31343D]">
            <p className="line-clamp-2">
              {receiptQuote ??
                (freeTierCopy.verified
                  ? `${freeTierCopy.label} · ${
                      control[0] ? control[0].label : uiText("verified", locale)
                    }`
                  : zh
                    ? `已对照官网核验 ${receiptCount} 条原文证据`
                    : `${receiptCount} verified receipts checked against ${tool.host}`)}
            </p>
            <div className="mt-1 flex items-center justify-between gap-2 font-mono text-[10.5px] font-semibold text-[#0F8B5F]">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="size-3" aria-hidden />
                <span>{zh ? "官网原文核验" : "Official receipt"}</span>
              </span>
              <span className="tabular-nums">{receiptCount} ✓</span>
            </div>
          </div>
        ) : null}

        {/* Copyable promo code badge (for sponsored / partner tools) */}
        {promoCode ? (
          <div className="relative z-[2]">
            <CopyPromoChip code={promoCode} slug={tool.slug} locale={locale} />
          </div>
        ) : null}

        {/* Bright static semantic protocol / autonomy / export chips */}
        <div className="mt-auto flex flex-wrap gap-1 pt-0.5">
          {control.length ? (
            control.slice(0, 3).map((v) => (
              <AttrBadge
                key={v.value}
                value={v.value}
                locale={locale}
                kind="control"
                verified={v.verified}
              />
            ))
          ) : (
            <NotVerified locale={locale} />
          )}
          {autonomy ? (
            <AttrBadge
              value={autonomy.value}
              locale={locale}
              kind="autonomy"
              verified={autonomy.verified}
            />
          ) : null}
          {exportsShown.slice(0, 2).map((v) => (
            <AttrBadge
              key={v.value}
              value={v.value}
              locale={locale}
              kind="export"
              verified={v.verified}
            />
          ))}
          {freeTierCopy.verified && resolvedSilhouette !== "receipt" ? (
            <AttrBadge
              value={freeTierCopy.label}
              locale={locale}
              kind="price"
              verified
              raw
            />
          ) : null}
        </div>
      </div>

      {/* Bottom author/verified + receipt count + tactile heart upvote row */}
      <footer
        className={cn(
          "relative z-[2] flex items-center justify-between gap-2 border-t px-3.5 py-2",
          isSponsored
            ? "border-[rgba(185,122,0,0.16)] bg-[#FDF8EC]/55"
            : "border-[rgba(15,17,21,0.06)] bg-[#FAF9F6]",
        )}
      >
        <div className="flex min-w-0 items-center gap-1.5">
          <ToolLogoPad host={tool.host} name={tool.name} size={22} />
          <span className="truncate text-[12px] font-semibold text-[#4A4F5A]">
            {tool.name}
          </span>
          {receiptCount > 0 ? (
            <ShieldCheck className="size-3.5 shrink-0 text-[#0F8B5F]" aria-hidden />
          ) : null}
          <span className="shrink-0 font-mono text-[11px] font-medium tabular-nums text-[#6B717E]">
            {receiptCount}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <CardHeartButton slug={tool.slug} initialCount={upvoteCount} locale={locale} />
          <a
            href={out.href}
            target="_blank"
            rel={out.rel}
            aria-label={`${tool.name} — ${siteLabel}`}
            title={`${tool.name} — ${siteLabel}`}
            className="inline-flex size-7 items-center justify-center rounded-full border border-[rgba(15,17,21,0.1)] bg-white text-[#4A4F5A] transition-colors hover:border-[#0F1115] hover:bg-[#0F1115] hover:text-white"
          >
            <ArrowUpRight className="size-3.5" aria-hidden />
          </a>
        </div>
      </footer>
    </article>
  );
}
