"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

/** Crawlers and headless renderers are not visitors; drop their page views before they are sent. */
const BOT_UA = /Googlebot|GoogleOther|bot|crawler|spider|HeadlessChrome/i;

function beforeSend(event: BeforeSendEvent): BeforeSendEvent | null {
  if (typeof navigator !== "undefined" && BOT_UA.test(navigator.userAgent)) return null;
  return event;
}

/** Mounted exactly once, in RootShell, outside every remounting client tree. */
export function SiteAnalytics() {
  return <Analytics beforeSend={beforeSend} />;
}
