import { after } from "next/server";
import { extractClientIp } from "@/lib/anti-spam";
import { getTool } from "@/lib/catalog";
import { flushTelemetry, queueUxEvent } from "@/lib/telemetry-batcher";
import { computeVoterHash, toggleToolUpvote } from "@/lib/upvote-store";
import { assertSameOrigin, isBotUserAgent } from "@/lib/url-safety";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const origin = assertSameOrigin(request);
  if (!origin.ok) {
    return Response.json({ error: origin.reason, code: "FORBIDDEN_ORIGIN" }, { status: 403 });
  }
  if (isBotUserAgent(request.headers.get("user-agent"))) {
    return Response.json({ error: "Automated voting is not permitted." }, { status: 403 });
  }

  const { slug } = await context.params;
  const normalizedSlug = slug.trim().toLowerCase();
  const tool = getTool(normalizedSlug);
  if (!tool) {
    return Response.json({ error: "Tool not found.", code: "NOT_FOUND" }, { status: 404 });
  }

  const ip = extractClientIp(request.headers);
  const ua = request.headers.get("user-agent") || "unknown";
  const voterHash = computeVoterHash(ip, ua, tool.slug);

  const result = await toggleToolUpvote(tool.slug, voterHash);

  queueUxEvent("tool_upvote", "en", 1);
  after(async () => {
    await flushTelemetry();
  });

  return Response.json(result, {
    headers: { "Cache-Control": "no-store" },
  });
}
