"use client";

import { track } from "@vercel/analytics";
import { ArrowRight, ArrowUpRight, X } from "lucide-react";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useOptionalI18n } from "@/components/i18n-context";
import { localePrefix } from "@/i18n/config";
import type { Sponsor } from "@/lib/sponsors";
import type { Locale } from "@/lib/types";

const DISMISS_KEY = "fs_ribbon_dismissed_v3_daylight";
const ribbonListeners = new Set<() => void>();
let ribbonMemoryDismissed = false;

function subscribeRibbon(listener: () => void): () => void {
  ribbonListeners.add(listener);
  return () => {
    ribbonListeners.delete(listener);
  };
}

function getRibbonSnapshot(): boolean {
  if (ribbonMemoryDismissed) return true;
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

function dismissRibbon() {
  ribbonMemoryDismissed = true;
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // sessionStorage unavailable
    }
  }
  for (const listener of ribbonListeners) listener();
}

/**
 * FrameStack v3: Sleek 28px dismissible (sessionStorage), NON-sticky warm archival top ribbon.
 * Scrolls away naturally so sticky navbar chrome stays strictly 58px on desktop & mobile.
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
  const dismissed = useSyncExternalStore(subscribeRibbon, getRibbonSnapshot, () => false);

  if (dismissed) return null;

  if (sponsor) {
    const copy = zh ? sponsor.taglineZh || sponsor.tagline : sponsor.tagline;
    const cta = zh
      ? sponsor.ctaLabelZh || `访问 ${sponsor.name}`
      : sponsor.ctaLabel || `Try ${sponsor.name}`;
    return (
      <div
        role="region"
        aria-label={i18n?.dict.nav.sponsored ?? (zh ? "赞助横幅" : "Sponsored announcement")}
        className="relative border-b border-[rgba(185,122,0,0.28)] bg-[linear-gradient(90deg,#FDF8EC_0%,#FFFDF7_50%,#FDF8EC_100%)]"
      >
        <div className="mx-auto flex h-7 w-full max-w-content items-center justify-center gap-2 px-9 text-[12px] leading-none">
          <span className="shrink-0 rounded-full border border-[rgba(185,122,0,0.34)] bg-[#FFF3CE] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[#7D5100]">
            {i18n?.dict.nav.sponsored ?? (zh ? "赞助" : "Sponsored")}
          </span>
          <span className="min-w-0 truncate text-[#4A4F5A]">
            <strong className="font-semibold text-[#0F1115]">{sponsor.name}</strong>
            <span className="mx-1.5 text-[#6B717E]">—</span>
            <span>{copy}</span>
          </span>
          {sponsor.promoCode ? (
            <span
              dir="ltr"
              className="hidden shrink-0 rounded-full border border-dashed border-[rgba(185,122,0,0.42)] bg-white px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[#845600] [unicode-bidi:isolate] md:inline"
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
            className="inline-flex shrink-0 items-center gap-0.5 font-mono text-[11px] font-semibold text-[#845600] transition-colors hover:text-[#FF3D1F] hover:underline"
          >
            <span>{cta}</span>
            <ArrowUpRight className="size-3" aria-hidden />
          </a>
        </div>
        <button
          type="button"
          onClick={dismissRibbon}
          aria-label={zh ? "关闭通知" : "Dismiss announcement"}
          className="absolute end-1.5 top-1/2 grid size-6 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-[#6B717E] transition-colors hover:bg-[#0F1115]/[0.06] hover:text-[#0F1115] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="size-3" aria-hidden />
        </button>
      </div>
    );
  }

  return (
    <div
      role="region"
      aria-label={i18n?.dict.nav.ribbonCta ?? "Launch announcement"}
      className="relative border-b border-[rgba(15,17,21,0.08)] bg-[#EFECE5]"
    >
      <div className="mx-auto flex h-7 w-full max-w-content items-center justify-center gap-2 px-9 text-[12px] leading-none">
        <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-[#0F8B5F]" />
        <p className="min-w-0 truncate text-[#4A4F5A]">
          <span className="hidden sm:inline">
            {i18n?.dict.nav.ribbonDesktop ?? "Go live in <5 min · Global AI Video + MCP Directory"}
          </span>
          <span className="sm:hidden">
            {i18n?.dict.nav.ribbonMobile ?? "Go live in <5 min · AI Video + MCP"}
          </span>
        </p>
        <Link
          href={`${prefix}/checkout?plan=launch-geo-pack`}
          onClick={() => track("ribbon_house_cta_click", { locale })}
          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/85 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#C82C13] ring-1 ring-[#FF3D1F]/22 transition-colors hover:bg-white hover:text-[#FF3D1F]"
        >
          <span>{zh ? "立即收录 · $49" : "Feature · $49"}</span>
          <ArrowRight className="size-3 rtl:rotate-180" aria-hidden />
        </Link>
        <Link
          href={`${prefix}/sponsor`}
          className="hidden shrink-0 font-mono text-[11px] font-medium text-[#6B717E] transition-colors hover:text-[#0F1115] sm:inline"
        >
          {zh ? "赞助档期" : "Sponsor slots"}
        </Link>
      </div>
      <button
        type="button"
        onClick={dismissRibbon}
        aria-label={zh ? "关闭通知" : "Dismiss announcement"}
        className="absolute end-1.5 top-1/2 grid size-6 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-[#6B717E] transition-colors hover:bg-[#0F1115]/[0.06] hover:text-[#0F1115] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
      >
        <X className="size-3" aria-hidden />
      </button>
    </div>
  );
}
