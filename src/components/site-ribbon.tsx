"use client";

import { track } from "@vercel/analytics";
import { ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { useOptionalI18n } from "@/components/i18n-context";
import { localePrefix } from "@/i18n/config";
import type { Sponsor } from "@/lib/sponsors";
import type { Locale } from "@/lib/types";

/**
 * G1: 36px global announcement / paid takeover ribbon.
 * Shows active `ribbon` sponsor when booked, or a crisp house Launch CTA otherwise.
 */
export function SiteRibbon({
  locale = "en",
  sponsor,
}: {
  locale?: Locale;
  sponsor?: Sponsor | null;
}) {
  const i18n = useOptionalI18n();
  const zh = locale === "zh" || locale === "zh-Hant";
  const prefix = localePrefix(locale);

  if (sponsor) {
    const copy = zh ? sponsor.taglineZh || sponsor.tagline : sponsor.tagline;
    const cta = zh
      ? sponsor.ctaLabelZh || `访问 ${sponsor.name}`
      : sponsor.ctaLabel || `Try ${sponsor.name}`;
    return (
      <div
        role="region"
        aria-label={i18n?.dict.nav.sponsored ?? (zh ? "赞助横幅" : "Sponsored announcement")}
        className="border-b border-primary/25 bg-[linear-gradient(90deg,hsl(30_22%_11%),hsl(36_32%_14%),hsl(30_22%_11%))]"
      >
        <div className="mx-auto flex min-h-9 w-full max-w-content items-center justify-center gap-2.5 px-4 py-1 text-xs">
          <span className="shrink-0 rounded-full border border-primary/60 bg-primary/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-primary">
            {i18n?.dict.nav.sponsored ?? (zh ? "赞助" : "Sponsored")}
          </span>
          <span className="min-w-0 truncate font-medium text-foreground/95">
            <strong className="font-semibold text-foreground">{sponsor.name}</strong>
            {" — "}
            <span className="text-foreground/80">{copy}</span>
          </span>
          {sponsor.promoCode ? (
            <span
              dir="ltr"
              className="hidden shrink-0 rounded border border-primary/40 bg-black/35 px-1.5 py-0.5 font-mono text-[10px] text-primary [unicode-bidi:isolate] md:inline"
            >
              {sponsor.promoCode}
            </span>
          ) : null}
          <a
            href={sponsor.url}
            target="_blank"
            rel="sponsored noopener"
            data-sponsored="true"
            onClick={() => track("sponsor_click", { slot: "ribbon", sponsor: sponsor.name })}
            className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] font-semibold text-primary underline-offset-2 hover:underline"
          >
            {cta}
            <ArrowUpRight className="size-3" aria-hidden />
          </a>
        </div>
      </div>
    );
  }

  return (
    <div
      role="region"
      aria-label={i18n?.dict.nav.ribbonCta ?? "Launch announcement"}
      className="border-b border-border/50 bg-[linear-gradient(90deg,hsl(30_21%_9%),hsl(35_26%_13%),hsl(30_21%_9%))]"
    >
      <div className="mx-auto flex min-h-9 w-full max-w-content items-center justify-center gap-2 px-4 py-1 text-xs">
        <Sparkles className="size-3.5 shrink-0 text-primary" aria-hidden />
        <p className="min-w-0 truncate text-foreground/85">
          <span className="hidden sm:inline">
            {i18n?.dict.nav.ribbonDesktop ?? "Go live in <5 min · Global AI Video + MCP Directory"}
          </span>
          <span className="sm:hidden">
            {i18n?.dict.nav.ribbonMobile ?? "Go live in <5 min · AI Video + MCP"}
          </span>
        </p>
        <Link
          href={`${prefix}/sponsor`}
          onClick={() => track("ribbon_house_cta_click", { locale })}
          className="inline-flex shrink-0 items-center gap-1 rounded-full border border-primary/45 bg-primary/12 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
        >
          {i18n?.dict.nav.ribbonCta ?? "Launch / Promote"}
          <ArrowRight className="size-3 rtl:rotate-180" aria-hidden />
        </Link>
      </div>
    </div>
  );
}
