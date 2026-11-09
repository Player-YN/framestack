"use client";

import { useEffect, useState } from "react";
import type { BeforeSendEvent } from "@vercel/analytics/next";

/** Crawlers and headless renderers are not visitors; drop their page views before they are sent. */
const BOT_UA = /Googlebot|GoogleOther|bot|crawler|spider|HeadlessChrome/i;

function beforeSend(event: BeforeSendEvent): BeforeSendEvent | null {
  if (typeof navigator !== "undefined" && BOT_UA.test(navigator.userAgent)) return null;
  return event;
}

type AnalyticsComponent = typeof import("@vercel/analytics/next").Analytics;

/**
 * Mounted exactly once, in RootShell, outside every remounting client tree.
 * The analytics library itself loads after idle so it stays out of the shared first-load chunk.
 */
export function SiteAnalytics() {
  const [Analytics, setAnalytics] = useState<AnalyticsComponent | null>(null);

  useEffect(() => {
    let cancelled = false;
    const start = () => {
      void import("@vercel/analytics/next").then((mod) => {
        if (!cancelled) setAnalytics(() => mod.Analytics);
      });
    };
    const idle = window.requestIdleCallback?.(start, { timeout: 2000 });
    const timer = idle == null ? window.setTimeout(start, 1200) : undefined;
    return () => {
      cancelled = true;
      if (idle != null) window.cancelIdleCallback?.(idle);
      if (timer != null) window.clearTimeout(timer);
    };
  }, []);

  if (!Analytics) return null;
  return <Analytics beforeSend={beforeSend} />;
}
