"use client";

import { useEffect, useState } from "react";
import type { BeforeSendEvent } from "@vercel/analytics/next";

/** Crawlers and headless renderers are not visitors; drop their page views before they are sent. */
const BOT_UA = /Googlebot|GoogleOther|bot|crawler|spider|HeadlessChrome/i;
const MAX_BEACON_BYTES = 3900;
const MAX_BATCH_EVENTS = 24;

export type ClientTelemetryEvent =
  | {
      type: "tool";
      slug: string;
      metric:
        | "impressions"
        | "views"
        | "outbound_clicks"
        | "pricing_clicks"
        | "sponsor_impressions"
        | "sponsor_clicks"
        | "promo_copies"
        | "mcp_queries";
      delta?: number;
    }
  | {
      type: "ux";
      event: string;
      locale?: string;
      delta?: number;
    };

declare global {
  interface Window {
    __fsTrack?: (event: ClientTelemetryEvent) => void;
  }
}

function isBotOrWebdriver(): boolean {
  if (typeof navigator === "undefined") return true;
  if (BOT_UA.test(navigator.userAgent)) return true;
  if ((navigator as Navigator & { webdriver?: boolean }).webdriver === true) return true;
  return false;
}

function beforeSend(event: BeforeSendEvent): BeforeSendEvent | null {
  if (isBotOrWebdriver()) return null;
  return event;
}

function byteLength(text: string): number {
  if (typeof TextEncoder !== "undefined") {
    return new TextEncoder().encode(text).length;
  }
  return text.length;
}

type AnalyticsComponent = typeof import("@vercel/analytics/next").Analytics;

/**
 * Mounted exactly once, in RootShell, outside every remounting client tree.
 * - Idle-loads Vercel Analytics outside the shared first-load chunk.
 * - Exposes a tiny non-blocking batched telemetry helper (`window.__fsTrack`) that flushes
 *   via `navigator.sendBeacon("/api/t", ...)` on `visibilitychange` / `pagehide` (<= 4 KB, zero bots).
 */
export function SiteAnalytics() {
  const [Analytics, setAnalytics] = useState<AnalyticsComponent | null>(null);

  useEffect(() => {
    let cancelled = false;
    const queue: ClientTelemetryEvent[] = [];

    const flush = () => {
      if (queue.length === 0 || isBotOrWebdriver()) {
        queue.length = 0;
        return;
      }

      const batch: ClientTelemetryEvent[] = [];
      let payload = "";
      while (queue.length > 0 && batch.length < MAX_BATCH_EVENTS) {
        const next = queue[0];
        const candidate = JSON.stringify({ events: [...batch, next] });
        if (batch.length > 0 && byteLength(candidate) > MAX_BEACON_BYTES) {
          break;
        }
        queue.shift();
        if (byteLength(candidate) <= MAX_BEACON_BYTES) {
          batch.push(next);
          payload = candidate;
        }
      }

      if (!payload || batch.length === 0) return;

      try {
        if (typeof navigator.sendBeacon === "function") {
          const blob = new Blob([payload], { type: "application/json" });
          const sent = navigator.sendBeacon("/api/t", blob);
          if (sent) return;
        }
        void fetch("/api/t", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
        }).catch(() => {});
      } catch {
        // Non-blocking telemetry never surfaces UI errors.
      }
    };

    const track = (event: ClientTelemetryEvent) => {
      if (!event || isBotOrWebdriver()) return;
      queue.push(event);
      if (queue.length >= MAX_BATCH_EVENTS) {
        flush();
        return;
      }
      const approxSize = byteLength(JSON.stringify({ events: queue }));
      if (approxSize >= MAX_BEACON_BYTES - 300) {
        flush();
      }
    };

    window.__fsTrack = track;

    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") flush();
    };
    const onPageHide = () => flush();

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pagehide", onPageHide);

    const start = () => {
      void import("@vercel/analytics/next").then((mod) => {
        if (!cancelled) setAnalytics(() => mod.Analytics);
      });
    };
    const idle = window.requestIdleCallback?.(start, { timeout: 2000 });
    const timer = idle == null ? window.setTimeout(start, 1200) : undefined;

    return () => {
      cancelled = true;
      flush();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pagehide", onPageHide);
      if (window.__fsTrack === track) delete window.__fsTrack;
      if (idle != null) window.cancelIdleCallback?.(idle);
      if (timer != null) window.clearTimeout(timer);
    };
  }, []);

  if (!Analytics) return null;
  return <Analytics beforeSend={beforeSend} />;
}
