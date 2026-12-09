import { NextResponse } from "next/server";
import { resolveGoDestination } from "@/lib/affiliates";
import { getTool } from "@/lib/catalog";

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

  console.info("[framestack] outbound redirect", { slug: tool.slug, target, src, isAffiliate });

  return NextResponse.redirect(destination, {
    status: 307,
    headers: {
      "Cache-Control": "no-store, max-age=0",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
