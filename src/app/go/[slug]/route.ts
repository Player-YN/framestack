import { after, NextResponse } from "next/server";
import { resolveGoDestination } from "@/lib/affiliates";
import { getTool } from "@/lib/catalog";
import { flushTelemetry, queueToolMetric } from "@/lib/telemetry-batcher";
import { isBotUserAgent } from "@/lib/url-safety";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const tool = getTool(slug);
  if (!tool) {
    return new NextResponse("Not found", {
      status: 404,
      headers: { "X-Robots-Tag": "noindex, nofollow", "Cache-Control": "no-store" },
    });
  }

  const reqUrl = new URL(request.url);
  const target = reqUrl.searchParams.get("target") === "pricing" ? "pricing" : "site";
  const src = (reqUrl.searchParams.get("src") || "direct").slice(0, 32);
  const { destination, isAffiliate } = resolveGoDestination(tool, target);

  if (!isBotUserAgent(request.headers.get("user-agent"))) {
    const metric =
      src.startsWith("sponsor")
        ? "sponsor_clicks"
        : target === "pricing"
          ? "pricing_clicks"
          : "outbound_clicks";
    queueToolMetric(tool.slug, metric, 1);
    after(async () => {
      await flushTelemetry();
    });
  }

  console.info("[framestack] outbound redirect", { slug: tool.slug, target, src, isAffiliate });

  return NextResponse.redirect(destination, {
    status: 307,
    headers: {
      "Cache-Control": "no-store, max-age=0",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
