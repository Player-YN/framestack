import { checkAndRecordRateLimit, extractClientIp, RATE_LIMITS } from "@/lib/anti-spam";
import { verifyBacklinkOnSite } from "@/lib/backlink-verify";
import { getTool } from "@/lib/catalog";
import { getAuthenticatedFounder } from "@/lib/founder-auth";
import { assertSafeFetchTarget, assertSameOrigin, isBotUserAgent } from "@/lib/url-safety";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * SSRF-hardened live FrameStack badge / dofollow backlink verifier.
 * - Accepts `{ slug }` (checks the verified catalog tool's official URL) OR `{ url }` (requires founder session).
 * - Performs DNS-rebinding defense via `assertSafeFetchTarget()` before fetching remote HTML.
 */
export async function POST(request: Request) {
  const origin = assertSameOrigin(request);
  if (!origin.ok) {
    return Response.json({ error: origin.reason, code: "FORBIDDEN_ORIGIN" }, { status: 403 });
  }
  if (isBotUserAgent(request.headers.get("user-agent"))) {
    return Response.json({ error: "Automated probes are not allowed." }, { status: 403 });
  }

  const ip = extractClientIp(request.headers);
  const limit = await checkAndRecordRateLimit({
    bucket: RATE_LIMITS.backlinkProbePerIpHour.bucket,
    identifier: ip,
    maxCount: RATE_LIMITS.backlinkProbePerIpHour.maxCount,
    windowMs: RATE_LIMITS.backlinkProbePerIpHour.windowMs,
  });
  if (!limit.allowed) {
    return Response.json(
      { error: "Too many badge checks. Please retry in an hour.", code: "RATE_LIMITED" },
      { status: 429 },
    );
  }

  let body: { slug?: unknown; url?: unknown };
  try {
    body = (await request.json()) as { slug?: unknown; url?: unknown };
  } catch {
    return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  let targetUrl: string | null = null;
  let checkedSlug: string | null = null;

  if (typeof body.slug === "string" && body.slug.trim()) {
    const tool = getTool(body.slug.trim().toLowerCase());
    if (!tool) {
      return Response.json({ error: "Tool slug not found.", code: "TOOL_NOT_FOUND" }, { status: 404 });
    }
    targetUrl = tool.url;
    checkedSlug = tool.slug;
  } else if (typeof body.url === "string" && body.url.trim()) {
    const auth = await getAuthenticatedFounder(request);
    if (auth.status === "unauthenticated") {
      return Response.json(
        { error: "Sign in to verify a custom URL, or pass a catalog tool `slug`.", code: "UNAUTHORIZED" },
        { status: 401 },
      );
    }
    targetUrl = body.url.trim();
  } else {
    return Response.json({ error: "Provide `slug` or `url` to check." }, { status: 400 });
  }

  // Mandatory DNS-rebinding SSRF defense BEFORE making any outbound HTTP connection
  const ssrfCheck = await assertSafeFetchTarget(targetUrl);
  if (!ssrfCheck.ok) {
    return Response.json(
      {
        verified: false,
        code: ssrfCheck.code,
        reason: ssrfCheck.reason,
      },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const verification = await verifyBacklinkOnSite(ssrfCheck.url, { timeoutMs: 5000, maxRedirects: 2 });

  return Response.json(
    {
      ...verification,
      slug: checkedSlug,
      checkedUrl: ssrfCheck.url,
      checkedAt: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
