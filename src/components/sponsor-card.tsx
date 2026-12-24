"use client";

import { track } from "@vercel/analytics";
import { ArrowRight, ArrowUpRight, Check, Copy, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { HotlinkImage } from "@/components/hotlink-image";
import { useOptionalI18n } from "@/components/i18n-context";
import type { Sponsor } from "@/lib/sponsors";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface HouseSponsorCta {
  badge?: string;
  title: string;
  body: string;
  ctaLabel: string;
  href: string;
  priceTag?: string;
}

function hostFromUrl(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function faviconFor(host: string): string {
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`;
}

function PromoPill({ code, locale }: { code: string; locale: Locale }) {
  const i18n = useOptionalI18n();
  const [copied, setCopied] = useState(false);
  const zh = locale === "zh";

  async function onCopy(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  }

  return (
    <button
      type="button"
      onClick={onCopy}
      className="inline-flex items-center gap-1 rounded-full border border-primary/50 bg-primary/12 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-primary transition-colors hover:bg-primary/20"
      aria-label={zh ? `复制优惠码 ${code}` : `Copy promo code ${code}`}
    >
      {copied ? <Check className="size-3 text-info-verified" aria-hidden /> : <Copy className="size-3" aria-hidden />}
      <span dir="ltr" className="[unicode-bidi:isolate]">{copied ? (i18n?.dict.ui.copied ?? (zh ? "已复制" : "Copied")) : code}</span>
    </button>
  );
}

/**
 * Unified native Sponsor unit across 4 placement variants:
 * - `banner`: full-width category / compare / alternatives top spotlight
 * - `sidebar`: compact sticky left-rail card in DirectoryBrowser (`D1`)
 * - `grid`: catalog-card proportioned unit for Homepage Featured / grid rows
 * - `inline`: compact horizontal card for tool detail pages (`T2`)
 */
export function SponsorCard({
  variant,
  sponsor,
  locale = "en",
  slotLabel,
  houseCta,
  className,
}: {
  variant: "banner" | "sidebar" | "grid" | "inline";
  sponsor?: Sponsor | null;
  locale?: Locale;
  slotLabel?: string;
  houseCta?: HouseSponsorCta | null;
  className?: string;
}) {
  const i18n = useOptionalI18n();
  const zh = locale === "zh";
  const sponsoredLabel = i18n?.dict.nav.sponsored ?? (zh ? "赞助" : "Sponsored");

  if (!sponsor) {
    if (!houseCta) return null;
    if (variant === "sidebar") {
      return (
        <aside
          aria-label={houseCta.title}
          className={cn(
            "flex flex-col gap-2.5 rounded-2xl border border-primary/35 bg-[linear-gradient(180deg,hsl(36_28%_13%),hsl(30_21%_11%))] p-4 text-sm",
            className,
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-primary">
              <Sparkles className="size-3" aria-hidden />
              {houseCta.badge ?? (zh ? "推广席位" : "Sponsor slot")}
            </span>
            {houseCta.priceTag ? (
              <span className="font-mono text-[11px] font-semibold text-foreground/90">{houseCta.priceTag}</span>
            ) : null}
          </div>
          <p className="font-heading text-base font-semibold leading-snug text-foreground">{houseCta.title}</p>
          <p className="text-xs leading-relaxed text-muted-foreground">{houseCta.body}</p>
          <Link
            href={houseCta.href}
            onClick={() => track("sponsor_house_cta_click", { slot: slotLabel ?? variant, variant })}
            className="btn-primary mt-1 min-h-9 w-full rounded-full px-3 py-1.5 text-xs"
          >
            {houseCta.ctaLabel}
            <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden />
          </Link>
        </aside>
      );
    }

    return (
      <aside
        aria-label={houseCta.title}
        className={cn(
          "flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/30 bg-surface-1/85 px-4 py-3.5 text-sm sm:px-5",
          className,
        )}
      >
        <div className="flex min-w-0 flex-col gap-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-primary/45 bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-primary">
              <Sparkles className="size-3" aria-hidden />
              {houseCta.badge ?? (zh ? "开放独占赞助位" : "Exclusive Sponsor Slot Open")}
            </span>
            {houseCta.priceTag ? (
              <span className="font-mono text-xs font-semibold text-foreground">{houseCta.priceTag}</span>
            ) : null}
          </div>
          <p className="mt-1 font-heading text-base font-semibold text-foreground">{houseCta.title}</p>
          <p className="text-xs leading-relaxed text-muted-foreground">{houseCta.body}</p>
        </div>
        <Link
          href={houseCta.href}
          onClick={() => track("sponsor_house_cta_click", { slot: slotLabel ?? variant, variant })}
          className="btn-secondary min-h-9 shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold hover:border-primary"
        >
          {houseCta.ctaLabel}
          <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      </aside>
    );
  }

  const host = hostFromUrl(sponsor.url);
  const tagline = zh ? sponsor.taglineZh || sponsor.tagline : sponsor.tagline;
  const cta = zh
    ? sponsor.ctaLabelZh || `访问 ${sponsor.name}`
    : sponsor.ctaLabel || `Visit ${sponsor.name}`;
  const logoSrc = sponsor.logoUrl || faviconFor(host);
  const trackClick = () =>
    track("sponsor_card_click", {
      slot: slotLabel ?? sponsor.slot,
      sponsor: sponsor.name,
      variant,
    });

  if (variant === "banner" || variant === "inline") {
    return (
      <aside
        data-sponsored="true"
        aria-label={zh ? `赞助推荐：${sponsor.name}` : `Sponsored: ${sponsor.name}`}
        className={cn(
          "flex flex-col justify-between gap-4 rounded-2xl border border-primary/50 bg-card p-5 shadow-[0_14px_38px_-24px_hsl(40_79%_35%)] transition-colors hover:border-primary sm:flex-row sm:items-center",
          variant === "inline" && "p-4",
          className,
        )}
      >
        <div className="flex min-w-0 items-start gap-3.5">
          <div className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-xl border border-white/15 bg-surface-2 p-1.5">
            <HotlinkImage
              src={logoSrc}
              alt={`${sponsor.name} logo`}
              width={40}
              height={40}
              className="size-full rounded object-contain"
              fallback={<span className="font-heading text-sm font-bold text-primary">{sponsor.name.slice(0, 2).toUpperCase()}</span>}
            />
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-primary/60 bg-primary/12 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-primary">
                {sponsoredLabel}
              </span>
              <span dir="ltr" className="truncate font-mono text-xs text-muted-foreground [unicode-bidi:isolate]">{host}</span>
              {sponsor.promoCode ? <PromoPill code={sponsor.promoCode} locale={locale} /> : null}
            </div>
            <p className="font-heading text-lg font-semibold leading-snug text-foreground">{sponsor.name}</p>
            <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{tagline}</p>
          </div>
        </div>
        <a
          href={sponsor.url}
          target="_blank"
          rel="sponsored noopener"
          onClick={trackClick}
          className="btn-primary min-h-10 shrink-0 rounded-full px-5 py-2 text-sm"
        >
          {cta}
          <ArrowUpRight className="size-4" aria-hidden />
        </a>
      </aside>
    );
  }

  // `grid` and `sidebar` vertical card layout
  return (
    <aside
      data-sponsored="true"
      aria-label={zh ? `赞助推荐：${sponsor.name}` : `Sponsored: ${sponsor.name}`}
      className={cn(
        "flex h-full flex-col justify-between gap-4 rounded-2xl border border-primary/50 bg-card p-5 shadow-[0_12px_32px_-20px_hsl(40_79%_35%)] transition-colors hover:border-primary",
        variant === "sidebar" && "p-4",
        className,
      )}
    >
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="w-fit rounded-full border border-primary/60 bg-primary/12 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-primary">
            {sponsoredLabel}
          </span>
          <span dir="ltr" className="truncate font-mono text-xs text-muted-foreground [unicode-bidi:isolate]">{host}</span>
        </div>
        <div className="flex items-center gap-2.5">
          <div className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-lg border border-white/15 bg-surface-2 p-1">
            <HotlinkImage
              src={logoSrc}
              alt={`${sponsor.name} logo`}
              width={32}
              height={32}
              className="size-full rounded object-contain"
              fallback={<span className="font-heading text-xs font-bold text-primary">{sponsor.name.slice(0, 2).toUpperCase()}</span>}
            />
          </div>
          <span className="truncate font-heading text-lg font-semibold text-foreground">{sponsor.name}</span>
        </div>
        <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">{tagline}</p>
        {sponsor.promoCode ? (
          <div>
            <PromoPill code={sponsor.promoCode} locale={locale} />
          </div>
        ) : null}
      </div>
      <a
        href={sponsor.url}
        target="_blank"
        rel="sponsored noopener"
        onClick={trackClick}
        className="inline-flex items-center justify-between border-t border-border/60 pt-3 font-mono text-xs font-semibold text-primary hover:underline"
      >
        <span>{cta}</span>
        <ArrowUpRight className="size-3.5" aria-hidden />
      </a>
    </aside>
  );
}
