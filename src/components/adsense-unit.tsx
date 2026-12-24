"use client";

import { useEffect, useRef } from "react";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Manual-only Google AdSense hybrid unit (Auto Ads strictly OFF).
 *
 * - Loads `adsbygoogle.js` for `ca-pub-1268086029305913` lazily ONLY when
 *   `enabled && !suppressed && resolvedSlotId` so ad-free routes (/, /zh, /sponsor,
 *   /submit, /data, /badge, /about, /contact, /privacy, /terms, and paid/sponsored/affiliate
 *   tool pages) NEVER load ad scripts or render empty broken boxes.
 * - Reads slot IDs from static `NEXT_PUBLIC_ADSENSE_SLOT_*` env vars so Next.js inlines them
 *   cleanly on the client while staying 100% invisible until slots are configured.
 */

export const ADSENSE_CLIENT_ID = "ca-pub-1268086029305913";
const ADSENSE_SCRIPT_ID = "framestack-adsense-script";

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
  const globallyDisabled = process.env.NEXT_PUBLIC_ADSENSE_ENABLED === "false";
  const resolvedSlotId = (slotId ?? SLOT_ENV[slotKey] ?? "").trim();
  const active = enabled && !suppressed && !globallyDisabled && Boolean(resolvedSlotId);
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

  const zh = locale === "zh";

  return (
    <aside
      aria-label={zh ? "赞助广告" : "Advertisement"}
      data-adsense-slot={slotKey}
      className={cn(
        "flex min-h-[100px] w-full flex-col justify-center overflow-hidden rounded-2xl border border-border/50 bg-surface-1/75 px-3 py-2.5 sm:min-h-[120px]",
        className,
      )}
    >
      <div className="mb-1.5 flex items-center justify-between px-1">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground/75">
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
