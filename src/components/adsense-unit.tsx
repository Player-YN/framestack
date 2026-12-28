"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { stripLocalePrefix } from "@/i18n/config";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Manual-only Google AdSense hybrid unit (Auto Ads strictly OFF).
 *
 * Strict revenue & trust guardrails:
 * - Loads `adsbygoogle.js` for `ca-pub-2800074976646707` lazily ONLY when
 *   `enabled && !suppressed && !isAdBlockedPath(pathname) && resolvedSlotId`.
 * - NEVER emits `adsbygoogle.js` on `/sponsor`, `/submit`, `/checkout`, `/data`,
 *   `/fulfill`, or `/dashboard` (across all 22 locales!).
 * - Reads slot IDs from static `NEXT_PUBLIC_ADSENSE_SLOT_*` env vars so Next.js
 *   inlines them cleanly while staying 100% invisible until slots are configured.
 */

export const ADSENSE_CLIENT_ID = "ca-pub-2800074976646707";
const ADSENSE_SCRIPT_ID = "framestack-adsense-script";

export const AD_BLOCKED_PREFIXES = [
  "/sponsor",
  "/submit",
  "/checkout",
  "/data",
  "/fulfill",
  "/dashboard",
] as const;

export type AdSenseSlotKey =
  | "directory"
  | "hub"
  | "tool"
  | "compare"
  | "alternatives"
  | "market";

const SLOT_ENV: Record<AdSenseSlotKey, string | undefined> = {
  directory: process.env.NEXT_PUBLIC_ADSENSE_SLOT_DIRECTORY,
  hub: process.env.NEXT_PUBLIC_ADSENSE_SLOT_HUB,
  tool: process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOOL,
  compare: process.env.NEXT_PUBLIC_ADSENSE_SLOT_COMPARE,
  alternatives: process.env.NEXT_PUBLIC_ADSENSE_SLOT_ALTERNATIVES,
  market: process.env.NEXT_PUBLIC_ADSENSE_SLOT_MARKET,
};

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export function isAdBlockedPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  const { barePath } = stripLocalePrefix(pathname);
  return AD_BLOCKED_PREFIXES.some(
    (prefix) => barePath === prefix || barePath.startsWith(`${prefix}/`),
  );
}

export function hasConfiguredAdSenseSlot(slotKey: AdSenseSlotKey, slotId?: string): boolean {
  if (process.env.NEXT_PUBLIC_ADSENSE_ENABLED === "false") return false;
  return Boolean((slotId ?? SLOT_ENV[slotKey] ?? "").trim());
}

function ensureAdSenseScript(): void {
  if (typeof document === "undefined") return;
  if (document.getElementById(ADSENSE_SCRIPT_ID)) return;
  const script = document.createElement("script");
  script.id = ADSENSE_SCRIPT_ID;
  script.async = true;
  script.crossOrigin = "anonymous";
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`;
  document.head.appendChild(script);
}

export function AdSenseUnit({
  slotKey,
  slotId,
  enabled = true,
  suppressed = false,
  locale = "en",
  format = "auto",
  className,
}: {
  slotKey: AdSenseSlotKey;
  slotId?: string;
  enabled?: boolean;
  suppressed?: boolean;
  locale?: Locale;
  format?: "auto" | "horizontal" | "rectangle";
  className?: string;
}) {
  const pathname = usePathname();
  const blockedRoute = isAdBlockedPath(pathname);
  const globallyDisabled = process.env.NEXT_PUBLIC_ADSENSE_ENABLED === "false";
  const resolvedSlotId = (slotId ?? SLOT_ENV[slotKey] ?? "").trim();
  const active =
    enabled && !suppressed && !globallyDisabled && !blockedRoute && Boolean(resolvedSlotId);
  const pushedRef = useRef(false);

  useEffect(() => {
    if (!active || pushedRef.current) return;
    pushedRef.current = true;
    try {
      ensureAdSenseScript();
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
    } catch {
      // Never break page interaction if ad blockers or CSP block adsbygoogle.
    }
  }, [active]);

  if (!active) return null;

  const zh = locale === "zh" || locale === "zh-Hant";

  return (
    <aside
      aria-label={zh ? "赞助广告" : "Advertisement"}
      data-adsense-slot={slotKey}
      className={cn(
        "flex min-h-[104px] w-full flex-col justify-center overflow-hidden rounded-2xl border border-[rgba(15,17,21,0.08)] bg-white px-3.5 py-3 shadow-[0_1px_2px_rgba(15,17,21,0.03),0_10px_26px_-18px_rgba(15,17,21,0.12)] sm:min-h-[120px]",
        className,
      )}
    >
      <div className="mb-1.5 flex items-center justify-between px-0.5">
        <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#6B717E]">
          {zh ? "广告 · Advertisement" : "Advertisement"}
        </span>
      </div>
      <ins
        className="adsbygoogle block min-h-[76px] w-full sm:min-h-[92px]"
        style={{ display: "block" }}
        data-ad-client={ADSENSE_CLIENT_ID}
        data-ad-slot={resolvedSlotId}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </aside>
  );
}
