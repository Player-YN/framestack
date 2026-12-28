"use client";

import { track } from "@vercel/analytics";
import { ArrowRight, ArrowUpRight, Check, Copy, Heart, ShieldCheck, Sparkles, Star } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ADSENSE_CLIENT_ID,
  AdSenseUnit,
  hasConfiguredAdSenseSlot,
  isAdBlockedPath,
  type AdSenseSlotKey,
} from "@/components/adsense-unit";
import { HotlinkImage, ToolLogoPad } from "@/components/hotlink-image";
import { StudioPoster } from "@/components/studio-poster";
import { localePrefix } from "@/i18n/config";
import type { Sponsor } from "@/lib/sponsors";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

const LIKES_STORAGE_KEY = "fs_card_likes_v1";

function hostFromUrl(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function seedLikes(slug: string): number {
  let h = 2166136261;
  for (let i = 0; i < slug.length; i += 1) {
    h ^= slug.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return 18 + (Math.abs(h) % 94);
}

/**
 * Copyable champagne ivory-gold promo code pill used by sponsored cards & pins.
 */
export function CopyPromoChip({
  code,
  slug,
  locale = "en",
  className,
}: {
  code: string;
  slug?: string;
  locale?: Locale;
  className?: string;
}) {
  const zh = locale === "zh" || locale === "zh-Hant";
  const [copied, setCopied] = useState(false);

  async function onCopy(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      track("sponsor_promo_copy", { slug: slug ?? "unknown", code });
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in restricted context.
    }
  }

  return (
    <button
      type="button"
      onClick={onCopy}
      aria-label={zh ? `复制专属优惠码 ${code}` : `Copy promo code ${code}`}
      className={cn(
        "inline-flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-dashed border-[rgba(185,122,0,0.42)] bg-[#FDF8EC] px-3 py-1.5 font-mono text-[11px] font-bold text-[#845600] transition-colors hover:border-[#B97A00] hover:bg-[#FFF2CE] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <span className="truncate">
        {zh ? "优惠码" : "CODE"}:{" "}
        <span dir="ltr" className="text-[#0F1115] [unicode-bidi:isolate]">
          {code}
        </span>
      </span>
      <span className="inline-flex shrink-0 items-center gap-1">
        {copied ? (
          <>
            <Check className="size-3 text-[#0F8B5F]" aria-hidden />
            <span className="text-[#0F8B5F]">{zh ? "已复制" : "Copied"}</span>
          </>
        ) : (
          <>
            <Copy className="size-3 opacity-80" aria-hidden />
            <span>{zh ? "复制" : "Copy"}</span>
          </>
        )}
      </span>
    </button>
  );
}

/**
 * Tactile heart upvote button with spring scale + ring burst (localStorage persisted).
 */
export function CardHeartButton({
  slug,
  initialCount,
  locale = "en",
  className,
}: {
  slug: string;
  initialCount?: number;
  locale?: Locale;
  className?: string;
}) {
  const baseCount = initialCount ?? seedLikes(slug);
  const [liked, setLiked] = useState(false);
  const [popping, setPopping] = useState(false);
  const zh = locale === "zh" || locale === "zh-Hant";

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(LIKES_STORAGE_KEY);
      if (!raw) return;
      const list = JSON.parse(raw) as string[];
      if (Array.isArray(list) && list.includes(slug)) setLiked(true);
    } catch {
      // Storage unavailable.
    }
  }, [slug]);

  function onToggle(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();
    const next = !liked;
    setLiked(next);
    if (next) {
      setPopping(true);
      window.setTimeout(() => setPopping(false), 450);
    }
    try {
      const raw = window.localStorage.getItem(LIKES_STORAGE_KEY);
      const parsed = raw ? (JSON.parse(raw) as string[]) : [];
      const set = new Set(Array.isArray(parsed) ? parsed : []);
      if (next) set.add(slug);
      else set.delete(slug);
      window.localStorage.setItem(LIKES_STORAGE_KEY, JSON.stringify([...set]));
    } catch {
      // Ignore storage failures.
    }
    track("card_heart_toggle", { slug, liked: next });
  }

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={liked}
      aria-label={zh ? (liked ? "取消点赞" : "点赞收藏") : liked ? "Remove upvote" : "Upvote tool"}
      className={cn(
        "relative inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-1 font-mono text-[11px] font-semibold tabular-nums transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
        liked
          ? "bg-[#FFF1EE] text-[#FF3D1F]"
          : "text-[#6B717E] hover:bg-[#FFF1EE] hover:text-[#FF3D1F]",
        className,
      )}
    >
      <Heart
        className={cn(
          "size-3.5 transition-transform duration-200 ease-[cubic-bezier(0.34,1.38,0.64,1)]",
          liked && "fill-current",
          popping && "scale-125",
        )}
        aria-hidden
      />
      <span>{baseCount + (liked ? 1 : 0)}</span>
    </button>
  );
}

/**
 * Optional quick-view inspect trigger overlay for client waterfall feeds.
 */
export function CardInspectButton({
  slug,
  label,
  onInspect,
  className,
}: {
  slug: string;
  label: string;
  onInspect: (slug: string) => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onInspect(slug);
      }}
      className={cn("absolute inset-0 z-[1] cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring", className)}
    />
  );
}

/**
 * Slot 1 — WaterfallSponsoredPin:
 * Ivory-gold champagne sponsored pin with dedicated top ribbon (`★ SPONSORED · FEATURED`)
 * cleanly ABOVE the cover artwork (zero overlap with logo or text), real big logo, and copyable promo code.
 */
export function WaterfallSponsoredPin({
  sponsor,
  coverUrl,
  locale = "en",
  preferInternal = false,
  className,
}: {
  sponsor: Sponsor;
  coverUrl?: string | null;
  locale?: Locale;
  preferInternal?: boolean;
  className?: string;
}) {
  const zh = locale === "zh" || locale === "zh-Hant";
  const prefix = localePrefix(locale);
  const host = hostFromUrl(sponsor.url);
  const tagline = zh ? sponsor.taglineZh || sponsor.tagline : sponsor.tagline;
  const cta = zh
    ? sponsor.ctaLabelZh || `访问 ${sponsor.name}`
    : sponsor.ctaLabel || `Try ${sponsor.name}`;
  const targetHref =
    preferInternal && sponsor.toolSlug ? `${prefix}/tools/${sponsor.toolSlug}` : sponsor.url;
  const isExternal = targetHref.startsWith("http");

  const poster = (
    <StudioPoster
      slug={sponsor.toolSlug || sponsor.name}
      name={sponsor.name}
      host={host}
      controlSurface={["mcp"]}
    />
  );

  return (
    <aside
      data-sponsored="true"
      aria-label={zh ? `赞助精选：${sponsor.name}` : `Sponsored: ${sponsor.name}`}
      className={cn(
        "fs-ivory-sponsor group flex flex-col overflow-hidden rounded-[20px] transition-[transform,box-shadow,border-color] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-[rgba(185,122,0,0.52)] hover:shadow-[0_18px_40px_-20px_rgba(185,122,0,0.32)]",
        className,
      )}
    >
      {/* Dedicated ivory-gold top ribbon sitting cleanly ABOVE image artwork */}
      <div className="flex items-center justify-between gap-2 border-b border-[rgba(185,122,0,0.22)] bg-[linear-gradient(135deg,#FFFDF4_0%,#FFF1C9_100%)] px-3.5 py-2 font-mono text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#7D5100]">
        <span className="inline-flex items-center gap-1">
          <Star className="size-3 fill-[#B97A00] text-[#B97A00]" aria-hidden />
          <span>{zh ? "赞助 · 精选置顶" : "SPONSORED · FEATURED"}</span>
        </span>
        <span dir="ltr" className="truncate font-medium opacity-80 [unicode-bidi:isolate]">
          {host}
        </span>
      </div>

      {/* Media cover (never overlapped by ribbon!) */}
      <div className="relative aspect-[16/9.4] w-full overflow-hidden border-b border-[rgba(185,122,0,0.16)] bg-[#F5EFE2]">
        {coverUrl ? (
          <HotlinkImage
            src={coverUrl}
            alt={sponsor.name}
            width={480}
            height={282}
            className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
            fallback={poster}
          />
        ) : (
          poster
        )}
      </div>

      <div className="flex flex-col gap-3 p-3.5">
        <div className="flex items-center gap-2.5">
          <ToolLogoPad
            host={host}
            name={sponsor.name}
            src={sponsor.logoUrl}
            size={36}
            className="border-[rgba(185,122,0,0.22)]"
          />
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-display text-[15px] font-bold leading-tight tracking-[-0.02em] text-[#0F1115]">
              {sponsor.name}
            </h3>
            <p className="mt-0.5 inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[#0F8B5F]">
              <ShieldCheck className="size-3" aria-hidden />
              <span>{zh ? "官方合作推荐" : "Featured Partner"}</span>
            </p>
          </div>
        </div>

        <p className="line-clamp-2 text-[13px] leading-[1.48] text-[#4A4F5A]">{tagline}</p>

        {sponsor.promoCode ? (
          <CopyPromoChip code={sponsor.promoCode} slug={sponsor.toolSlug || sponsor.name} locale={locale} />
        ) : null}

        {isExternal ? (
          <a
            href={targetHref}
            target="_blank"
            rel="sponsored noopener"
            onClick={() =>
              track("sponsor_card_click", { slot: sponsor.slot, sponsor: sponsor.name, surface: "waterfall" })
            }
            className="fs-magnetic-btn mt-0.5 h-9 w-full bg-[#0F1115] px-4 text-[12.5px] font-semibold text-white hover:bg-[#232732]"
          >
            <span>{cta}</span>
            <ArrowUpRight className="size-3.5" aria-hidden />
          </a>
        ) : (
          <Link
            href={targetHref}
            onClick={() =>
              track("sponsor_card_click", { slot: sponsor.slot, sponsor: sponsor.name, surface: "waterfall" })
            }
            className="fs-magnetic-btn mt-0.5 h-9 w-full bg-[#0F1115] px-4 text-[12.5px] font-semibold text-white hover:bg-[#232732]"
          >
            <span>{cta}</span>
            <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden />
          </Link>
        )}
      </div>
    </aside>
  );
}

/**
 * Slot 2 — WaterfallNativePartnerCard:
 * Airy luminous white `PARTNER SPOTLIGHT` card blending naturally in the waterfall.
 * Renders `AdSenseUnit` when `clientId` + `slotId` are configured & allowed,
 * otherwise displays a crisp high-converting Launch House CTA card.
 */
export function WaterfallNativePartnerCard({
  locale = "en",
  adSlotKey = "directory",
  adSlotId,
  clientId,
  suppressed = false,
  className,
}: {
  locale?: Locale;
  adSlotKey?: AdSenseSlotKey;
  adSlotId?: string;
  clientId?: string;
  suppressed?: boolean;
  className?: string;
}) {
  const pathname = usePathname();
  const zh = locale === "zh" || locale === "zh-Hant";
  const prefix = localePrefix(locale);
  const resolvedClientId = clientId !== undefined ? clientId.trim() : ADSENSE_CLIENT_ID;
  const canShowAd =
    Boolean(resolvedClientId) &&
    !suppressed &&
    !isAdBlockedPath(pathname) &&
    hasConfiguredAdSenseSlot(adSlotKey, adSlotId);

  if (canShowAd) {
    return (
      <AdSenseUnit
        slotKey={adSlotKey}
        slotId={adSlotId}
        locale={locale}
        format="rectangle"
        className={cn("min-h-[260px] justify-between rounded-[20px]", className)}
      />
    );
  }

  return (
    <aside
      aria-label={zh ? "推广合作位" : "Partner Spotlight"}
      className={cn(
        "relative flex flex-col justify-between gap-4 overflow-hidden rounded-[20px] border border-[rgba(15,17,21,0.09)] bg-[linear-gradient(155deg,#FFFFFF_0%,#FAF5EC_100%)] p-5 shadow-[0_12px_32px_-16px_rgba(15,17,21,0.12)] transition-[transform,box-shadow] duration-250 hover:-translate-y-1 hover:shadow-[0_20px_42px_-18px_rgba(15,17,21,0.18)]",
        className,
      )}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute -end-10 -top-10 size-36 rounded-full bg-[radial-gradient(circle,rgba(255,61,31,0.12),transparent_72%)]"
      />

      <div className="relative z-10 flex flex-col gap-2.5">
        <span className="inline-flex w-fit items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#FF3D1F]">
          <Sparkles className="size-3.5" aria-hidden />
          <span>{zh ? "合作伙伴席位" : "PARTNER SPOTLIGHT"}</span>
        </span>
        <h3 className="font-display text-[20px] font-bold leading-[1.16] tracking-[-0.03em] text-[#0F1115]">
          {zh ? "在这里展示你的 AI 视频工具" : "Launch your AI video tool here"}
        </h3>
        <p className="text-[13px] leading-[1.52] text-[#4A4F5A]">
          {zh
            ? "面向正在选型 MCP、剪辑 API 与自动化管线的创作者与工程团队，5 分钟自助上线。"
            : "Reach builders actively choosing MCP servers, render APIs, and agentic editors. Self-serve live in <5 min."}
        </p>

        <div className="mt-1 grid grid-cols-3 gap-1.5">
          {[
            { price: "$9", label: zh ? "极速插队" : "Skip Queue" },
            { price: "$49", label: zh ? "GEO 增长包" : "Launch Pack" },
            { price: "$199", label: zh ? "30 天精选" : "Featured 30d" },
          ].map((tier) => (
            <div
              key={tier.price}
              className="rounded-xl border border-[rgba(15,17,21,0.08)] bg-white/90 px-2 py-2 text-center"
            >
              <strong className="block font-mono text-[14px] font-bold text-[#0F1115]">{tier.price}</strong>
              <span className="mt-0.5 block text-[11px] font-medium text-[#6B717E]">{tier.label}</span>
            </div>
          ))}
        </div>
      </div>

      <Link
        href={`${prefix}/checkout?plan=launch-geo-pack`}
        onClick={() => track("partner_spotlight_click", { surface: "waterfall", locale })}
        className="fs-magnetic-btn relative z-10 h-10 w-full bg-[#FF3D1F] px-4 text-[13px] font-semibold text-white shadow-[0_10px_22px_-10px_rgba(255,61,31,0.55)] hover:bg-[#DF2B10]"
      >
        <span>{zh ? "立即置顶发布 · $49" : "Feature Your Tool · $49"}</span>
        <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden />
      </Link>
    </aside>
  );
}

/**
 * Slot 3 — FeedFullWidthSponsorBand:
 * Full-width warm editorial break band placed cleanly between waterfall rows.
 */
export function FeedFullWidthSponsorBand({
  sponsor,
  locale = "en",
  adSlotKey = "hub",
  adSlotId,
  bookedSlots = 0,
  maxSlots = 2,
  className,
}: {
  sponsor?: Sponsor | null;
  locale?: Locale;
  adSlotKey?: AdSenseSlotKey;
  adSlotId?: string;
  bookedSlots?: number;
  maxSlots?: number;
  className?: string;
}) {
  const pathname = usePathname();
  const zh = locale === "zh" || locale === "zh-Hant";
  const prefix = localePrefix(locale);

  if (sponsor) {
    const host = hostFromUrl(sponsor.url);
    const tagline = zh ? sponsor.taglineZh || sponsor.tagline : sponsor.tagline;
    const cta = zh
      ? sponsor.ctaLabelZh || `访问 ${sponsor.name}`
      : sponsor.ctaLabel || `Visit ${sponsor.name}`;

    return (
      <aside
        data-sponsored="true"
        aria-label={zh ? `赞助推荐：${sponsor.name}` : `Sponsored: ${sponsor.name}`}
        className={cn(
          "fs-ivory-sponsor flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6",
          className,
        )}
      >
        <div className="flex min-w-0 items-start gap-3.5">
          <ToolLogoPad
            host={host}
            name={sponsor.name}
            src={sponsor.logoUrl}
            size={48}
            className="border-[rgba(185,122,0,0.22)]"
          />
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-[rgba(185,122,0,0.34)] bg-[#FFF3CE] px-2.5 py-0.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#7D5100]">
                <Star className="size-3 fill-[#B97A00] text-[#B97A00]" aria-hidden />
                {zh ? "赞助 · 精选" : "SPONSORED"}
              </span>
              <span dir="ltr" className="truncate font-mono text-xs text-[#6B717E] [unicode-bidi:isolate]">
                {host}
              </span>
            </div>
            <p className="font-display text-lg font-bold leading-snug text-[#0F1115]">{sponsor.name}</p>
            <p className="line-clamp-2 text-[13.5px] leading-relaxed text-[#4A4F5A]">{tagline}</p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5 sm:flex-nowrap">
          {sponsor.promoCode ? (
            <CopyPromoChip
              code={sponsor.promoCode}
              slug={sponsor.toolSlug || sponsor.name}
              locale={locale}
              className="w-auto"
            />
          ) : null}
          <a
            href={sponsor.url}
            target="_blank"
            rel="sponsored noopener"
            onClick={() => track("sponsor_band_click", { slot: sponsor.slot, sponsor: sponsor.name })}
            className="fs-magnetic-btn h-10 bg-[#0F1115] px-5 text-[13px] font-semibold text-white hover:bg-[#232732]"
          >
            <span>{cta}</span>
            <ArrowUpRight className="size-3.5" aria-hidden />
          </a>
        </div>
      </aside>
    );
  }

  if (!isAdBlockedPath(pathname) && hasConfiguredAdSenseSlot(adSlotKey, adSlotId)) {
    return (
      <AdSenseUnit
        slotKey={adSlotKey}
        slotId={adSlotId}
        locale={locale}
        format="horizontal"
        className={className}
      />
    );
  }

  const openSlots = Math.max(0, maxSlots - bookedSlots);

  return (
    <aside
      aria-label={zh ? "全站精选赞助席位" : "Featured Sponsor Slots"}
      className={cn(
        "flex flex-col gap-4 rounded-2xl border border-[rgba(15,17,21,0.09)] bg-[linear-gradient(110deg,#FFFFFF_0%,#FDF8EC_62%,#F8F5EE_100%)] p-5 shadow-[0_12px_32px_-16px_rgba(15,17,21,0.1)] sm:flex-row sm:items-center sm:justify-between sm:px-6",
        className,
      )}
    >
      <div className="min-w-0 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(185,122,0,0.3)] bg-[#FDF8EC] px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#845600]">
            <Sparkles className="size-3 text-[#B97A00]" aria-hidden />
            {zh
              ? `${openSlots}/${maxSlots} 全站精选席位开放`
              : `${openSlots}/${maxSlots} Hero Slots Open · Feature Your Tool`}
          </span>
          <span className="font-mono text-xs font-medium text-[#6B717E]">
            {zh ? "固定 30 天买断 · 无自动续费" : "One-time 30d pass · Zero auto-renew"}
          </span>
        </div>
        <h3 className="font-display text-[19px] font-bold leading-snug tracking-[-0.025em] text-[#0F1115]">
          {zh
            ? "把你的产品置顶到 225 款 AI 视频工具瀑布流与对比页"
            : "Pin your product across the 225-tool waterfall, hubs & comparisons"}
        </h3>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2.5">
        <Link
          href={`${prefix}/sponsor`}
          className="fs-magnetic-btn h-10 border border-[rgba(15,17,21,0.16)] bg-white px-4 text-[13px] font-semibold text-[#0F1115] hover:border-[#0F1115]"
        >
          <span>{zh ? "查看档期" : "See all slots"}</span>
        </Link>
        <Link
          href={`${prefix}/checkout?plan=featured-sponsor-30d`}
          onClick={() => track("sponsor_band_cta_click", { surface: "feed_band", locale })}
          className="fs-magnetic-btn h-10 bg-[#FF3D1F] px-5 text-[13px] font-semibold text-white shadow-[0_10px_22px_-10px_rgba(255,61,31,0.52)] hover:bg-[#DF2B10]"
        >
          <span>{zh ? "预订精选 · $199" : "Book Featured · $199"}</span>
          <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden />
        </Link>
      </div>
    </aside>
  );
}

/**
 * Slot 4 — DetailAdOrSponsorSlot:
 * Rendered cleanly ONLY on free listings (`!adFree`).
 * Includes subtle founder upgrade link: `Remove ads forever · $29 →`.
 */
export function DetailAdOrSponsorSlot({
  toolSlug,
  toolName,
  adFree = false,
  sponsor,
  locale = "en",
  adSlotId,
  className,
}: {
  toolSlug: string;
  toolName?: string;
  adFree?: boolean;
  sponsor?: Sponsor | null;
  locale?: Locale;
  adSlotId?: string;
  className?: string;
}) {
  const pathname = usePathname();
  const zh = locale === "zh" || locale === "zh-Hant";
  const prefix = localePrefix(locale);

  if (adFree) return null;

  const showAd = !sponsor && !isAdBlockedPath(pathname) && hasConfiguredAdSenseSlot("tool", adSlotId);

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {sponsor ? (
        <FeedFullWidthSponsorBand sponsor={sponsor} locale={locale} />
      ) : showAd ? (
        <AdSenseUnit slotKey="tool" slotId={adSlotId} locale={locale} format="horizontal" />
      ) : (
        <aside className="flex flex-col gap-3 rounded-2xl border border-[rgba(15,17,21,0.08)] bg-white p-4 shadow-[0_10px_28px_-18px_rgba(15,17,21,0.12)] sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="min-w-0 space-y-1">
            <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#6B717E]">
              {zh ? "合作伙伴席位" : "PARTNER SPOTLIGHT"}
            </span>
            <p className="text-[13.5px] font-medium leading-snug text-[#0F1115]">
              {zh
                ? "正在推广你的 AI 视频工具？可锁定本分类页与替代方案页推荐位。"
                : "Promoting an AI video editor, MCP server, or render API? Claim this category spotlight."}
            </p>
          </div>
          <Link
            href={`${prefix}/checkout?plan=category-sponsor-30d`}
            className="fs-magnetic-btn h-9 shrink-0 border border-[rgba(15,17,21,0.16)] bg-[#F8F6F1] px-4 text-[12.5px] font-semibold text-[#0F1115] hover:border-[#0F1115] hover:bg-white"
          >
            <span>{zh ? "预订推荐 · $89" : "Book slot · $89"}</span>
            <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden />
          </Link>
        </aside>
      )}

      <div className="flex items-center justify-end px-1">
        <Link
          href={`${prefix}/checkout?plan=express-dofollow&tool=${encodeURIComponent(toolSlug)}`}
          onClick={() => track("detail_remove_ads_click", { tool: toolSlug, locale })}
          className="inline-flex items-center gap-1 font-mono text-[12px] font-medium text-[#6B717E] transition-colors hover:text-[#FF3D1F]"
        >
          <span>
            {zh
              ? `你是 ${toolName ?? "该工具"} 团队成员？永久移除广告 · $29`
              : "Remove ads forever · $29"}
          </span>
          <ArrowRight className="size-3 rtl:rotate-180" aria-hidden />
        </Link>
      </div>
    </div>
  );
}

/**
 * Slot 5 — ComparePostVerdictSponsor:
 * High-intent placement positioned cleanly BELOW the Compare Verdict.
 */
export function ComparePostVerdictSponsor({
  sponsor,
  locale = "en",
  adSlotId,
  className,
}: {
  sponsor?: Sponsor | null;
  locale?: Locale;
  adSlotId?: string;
  className?: string;
}) {
  const pathname = usePathname();
  const zh = locale === "zh" || locale === "zh-Hant";
  const prefix = localePrefix(locale);

  if (sponsor) {
    return (
      <div className={cn("space-y-2", className)}>
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#845600]">
          {zh ? "正在比较方案？也可以看看赞助推荐" : "SPONSORED ALTERNATIVE"}
        </p>
        <FeedFullWidthSponsorBand sponsor={sponsor} locale={locale} />
      </div>
    );
  }

  if (!isAdBlockedPath(pathname) && hasConfiguredAdSenseSlot("compare", adSlotId)) {
    return (
      <AdSenseUnit
        slotKey="compare"
        slotId={adSlotId}
        locale={locale}
        format="horizontal"
        className={className}
      />
    );
  }

  return (
    <aside
      aria-label={zh ? "对比页推荐位" : "Compare Page Sponsor Slot"}
      className={cn(
        "flex flex-col gap-3 rounded-2xl border border-[rgba(15,17,21,0.09)] bg-[linear-gradient(120deg,#FFFFFF_0%,#F8F6F1_100%)] p-5 shadow-[0_12px_30px_-18px_rgba(15,17,21,0.12)] sm:flex-row sm:items-center sm:justify-between sm:px-6",
        className,
      )}
    >
      <div className="min-w-0 space-y-1">
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#0F8B5F]">
          <Sparkles className="size-3" aria-hidden />
          {zh ? "高意向对比流量位" : "HIGH-INTENT COMPARE SLOT"}
        </span>
        <p className="font-display text-[17px] font-bold tracking-[-0.02em] text-[#0F1115]">
          {zh
            ? "把你的产品作为「第 3 个精选方案」放在 A vs B 结论正下方"
            : "Appear as the sponsored 3rd option directly below A vs B verdicts"}
        </p>
        <p className="text-[13px] text-[#4A4F5A]">
          {zh
            ? "含对应分类页独占横幅与替代方案页曝光，30 天一次性买断。"
            : "Includes exclusive Category Hub banner + matching alternatives pages. Fixed 30d pass."}
        </p>
      </div>
      <Link
        href={`${prefix}/checkout?plan=category-sponsor-30d`}
        onClick={() => track("compare_post_verdict_cta_click", { locale })}
        className="fs-magnetic-btn h-10 shrink-0 bg-[#0F1115] px-5 text-[13px] font-semibold text-white hover:bg-[#232732]"
      >
        <span>{zh ? "锁定分类席位 · $89" : "Own This Hub · $89"}</span>
        <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden />
      </Link>
    </aside>
  );
}
