import { after } from "next/server";
import { getTool } from "@/lib/catalog";
import {
  ALLOWED_TOOL_METRICS,
  ALLOWED_UX_EVENTS,
  flushTelemetry,
  queueToolMetric,
  queueUxEvent,
  type ToolMetricKey,
} from "@/lib/telemetry-batcher";
import { assertSameOrigin, isBotUserAgent } from "@/lib/url-safety";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 4096;
const MAX_EVENTS_PER_BATCH = 30;

interface IncomingTelemetryEvent {
  type?: "tool" | "ux";
  slug?: string;
  metric?: string;
  event?: string;
  locale?: string;
  delta?: number;
}

export async function POST(request: Request) {
  const origin = assertSameOrigin(request);
  if (!origin.ok) {
    return new Response(null, { status: 403 });
  }

  // Silently drop bots / headless scrapers before parsing or touching Neon
  if (isBotUserAgent(request.headers.get("user-agent"))) {
    return new Response(null, { status: 204 });
  }

  const contentLength = Number(request.headers.get("content-length") || "0");
  if (contentLength > MAX_BODY_BYTES) {
    return new Response(null, { status: 413 });
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return new Response(null, { status: 400 });
  }

  if (!rawText || Buffer.byteLength(rawText, "utf8") > MAX_BODY_BYTES) {
    return new Response(null, { status: 413 });
  }

  let parsed: { events?: IncomingTelemetryEvent[]; webdriver?: boolean };
  try {
    parsed = JSON.parse(rawText) as typeof parsed;
  } catch {
    return new Response(null, { status: 400 });
  }

  // Drop headless browser sessions reporting navigator.webdriver === true
  if (parsed.webdriver === true) {
    return new Response(null, { status: 204 });
  }

  const events = Array.isArray(parsed.events) ? parsed.events.slice(0, MAX_EVENTS_PER_BATCH) : [];
  let accepted = 0;

  for (const item of events) {
    if (!item || typeof item !== "object") continue;
    const delta = typeof item.delta === "number" && Number.isFinite(item.delta) ? item.delta : 1;

    if (item.type === "ux" || (item.event && !item.metric)) {
      const eventName = typeof item.event === "string" ? item.event.trim() : "";
      if (ALLOWED_UX_EVENTS.has(eventName)) {
        queueUxEvent(eventName, typeof item.locale === "string" ? item.locale : "en", delta);
        accepted += 1;
      }
      continue;
    }

    const slug = typeof item.slug === "string" ? item.slug.trim().toLowerCase() : "";
    const metric = typeof item.metric === "string" ? (item.metric.trim() as ToolMetricKey) : null;
    if (slug && metric && ALLOWED_TOOL_METRICS.has(metric) && getTool(slug)) {
      queueToolMetric(slug, metric, delta);
      accepted += 1;
    }
  }

  if (accepted > 0) {
    after(async () => {
      await flushTelemetry();
    });
  }

  return new Response(null, {
    status: 204,
    headers: { "Cache-Control": "no-store" },
  });
}
