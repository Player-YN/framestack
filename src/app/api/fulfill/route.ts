import { hubs, tools } from "@/lib/catalog";
import { dispatchFulfillPaidOrder } from "@/lib/github-dispatch";
import { getOrder, updateOrder } from "@/lib/order-store";
import { isDatasetSku } from "@/lib/stripe-prices";
import {
  getFulfillSigningSecret,
  isValidEmail,
  validateSafeHttpsUrl,
  verifyFulfillToken,
} from "@/lib/url-safety";

export const runtime = "nodejs";

const VALID_HUB_SLUGS = new Set(hubs.map((h) => h.slug));

function cleanText(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim().slice(0, max);
  return trimmed || null;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const sessionId = url.searchParams.get("session_id")?.trim() || "";
  const orderId = url.searchParams.get("order_id")?.trim() || "";
  const token = url.searchParams.get("token")?.trim() || "";
  const download = url.searchParams.get("download")?.trim() || "";

  if (!getFulfillSigningSecret()) {
    return Response.json({ ok: false, error: "Fulfillment signing not configured" }, { status: 503 });
  }
  if (!sessionId || !orderId || !token || !verifyFulfillToken(sessionId, orderId, token)) {
    return Response.json({ ok: false, error: "Invalid or expired fulfillment token." }, { status: 403 });
  }

  const order = await getOrder(orderId);
  if (!order) {
    return Response.json({ ok: false, error: "Order not found." }, { status: 404 });
  }
  if (order.stripeSessionId && order.stripeSessionId !== sessionId) {
    return Response.json({ ok: false, error: "Order session mismatch." }, { status: 403 });
  }

  if (download === "dataset") {
    if (!isDatasetSku(order.sku)) {
      return Response.json({ ok: false, error: "This order does not include dataset download." }, { status: 403 });
    }
    const snapshot = {
      source: "https://framestack.tools",
      exportedAt: new Date().toISOString(),
      orderId: order.orderId,
      sku: order.sku,
      stats: {
        tools: tools.length,
        hubs: hubs.length,
      },
      hubs: hubs.map((h) => ({
        slug: h.slug,
        title: h.title,
        titleZh: h.titleZh,
        keyword: h.keyword,
        intro: h.intro,
      })),
      tools,
    };
    return new Response(JSON.stringify(snapshot, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": 'attachment; filename="framestack-dataset.json"',
        "Cache-Control": "private, no-store",
      },
    });
  }

  return Response.json(
    {
      ok: true,
      order: {
        orderId: order.orderId,
        sku: order.sku,
        status: order.status,
        email: order.email,
        toolName: order.toolName ?? "",
        website: order.website ?? "",
        pricingUrl: order.pricingUrl ?? "",
        category: order.category ?? "",
        targetHub: order.targetHub ?? "",
        mcpUrl: order.mcpUrl ?? "",
        demoUrl: order.demoUrl ?? "",
        tagline: order.tagline ?? "",
        publishedSlug: order.publishedSlug ?? null,
        publishedUrls: order.publishedUrls ?? [],
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  if (!getFulfillSigningSecret()) {
    return Response.json({ ok: false, error: "Fulfillment signing not configured" }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    const parsed = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return Response.json({ ok: false, error: "Invalid JSON payload." }, { status: 400 });
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON." }, { status: 400 });
  }

  const sessionId = cleanText(body.session_id ?? body.sessionId, 200) ?? "";
  const orderId = cleanText(body.order_id ?? body.orderId, 120) ?? "";
  const token = cleanText(body.token, 200) ?? "";

  if (!sessionId || !orderId || !token || !verifyFulfillToken(sessionId, orderId, token)) {
    return Response.json({ ok: false, error: "Invalid or expired fulfillment token." }, { status: 403 });
  }

  const order = await getOrder(orderId);
  if (!order) {
    return Response.json({ ok: false, error: "Order not found." }, { status: 404 });
  }
  if (order.stripeSessionId && order.stripeSessionId !== sessionId) {
    return Response.json({ ok: false, error: "Order session mismatch." }, { status: 403 });
  }
  if (order.status === "queued" || order.status === "processing" || order.status === "delivered") {
    return Response.json(
      { ok: true, orderId: order.orderId, status: order.status, alreadyQueued: true },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  const toolName = cleanText(body.toolName ?? body.name, 100);
  if (!toolName || toolName.length < 2) {
    return Response.json({ ok: false, error: "Enter your tool name (at least 2 characters)." }, { status: 400 });
  }

  const website = validateSafeHttpsUrl(body.website);
  if (!website) {
    return Response.json({ ok: false, error: "Enter a public https:// website URL." }, { status: 400 });
  }

  const category = cleanText(body.category, 60);
  if (!category || !VALID_HUB_SLUGS.has(category)) {
    return Response.json({ ok: false, error: "Choose a valid category hub." }, { status: 400 });
  }

  const targetHubRaw = cleanText(body.targetHub, 60);
  if (targetHubRaw && !VALID_HUB_SLUGS.has(targetHubRaw)) {
    return Response.json({ ok: false, error: "Choose a valid target hub." }, { status: 400 });
  }

  const pricingUrlRaw = cleanText(body.pricingUrl, 500);
  const pricingUrl = pricingUrlRaw ? validateSafeHttpsUrl(pricingUrlRaw) : null;
  if (pricingUrlRaw && !pricingUrl) {
    return Response.json({ ok: false, error: "Pricing URL must be a public https:// URL." }, { status: 400 });
  }

  const mcpUrlRaw = cleanText(body.mcpUrl, 500);
  const mcpUrl = mcpUrlRaw ? validateSafeHttpsUrl(mcpUrlRaw) : null;
  if (mcpUrlRaw && !mcpUrl) {
    return Response.json({ ok: false, error: "MCP URL must be a public https:// URL." }, { status: 400 });
  }

  const demoUrlRaw = cleanText(body.demoUrl, 500);
  const demoUrl = demoUrlRaw ? validateSafeHttpsUrl(demoUrlRaw) : null;
  if (demoUrlRaw && !demoUrl) {
    return Response.json({ ok: false, error: "Demo URL must be a public https:// URL." }, { status: 400 });
  }

  const emailRaw = cleanText(body.email, 200)?.toLowerCase() ?? order.email;
  if (!isValidEmail(emailRaw)) {
    return Response.json({ ok: false, error: "Enter a valid contact email." }, { status: 400 });
  }

  const now = new Date().toISOString();
  const livemode = Boolean(order.livemode);
  const dryRun = !livemode;

  await updateOrder(order.orderId, {
    status: "queued",
    toolName,
    website,
    pricingUrl,
    category,
    targetHub: targetHubRaw ?? category,
    mcpUrl,
    demoUrl,
    tagline: cleanText(body.tagline, 200),
    promoCode: cleanText(body.promoCode, 40),
    email: emailRaw,
    dispatchAttempts: (order.dispatchAttempts ?? 0) + 1,
    dispatchedAt: now,
    lastError: null,
  });

  const dispatchResult = await dispatchFulfillPaidOrder({
    orderId: order.orderId,
    sessionId,
    sku: order.sku,
    livemode,
    dryRun,
    oto: Boolean(order.oto),
  });

  if (!dispatchResult.ok) {
    await updateOrder(order.orderId, {
      lastError: `GitHub dispatch failed: ${dispatchResult.reason ?? "unknown"}`,
    });
  }

  return Response.json(
    {
      ok: true,
      orderId: order.orderId,
      status: "queued",
      dispatched: dispatchResult.ok,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
