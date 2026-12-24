import { randomUUID } from "node:crypto";
import { hubs } from "@/lib/catalog";
import {
  getFreeSubmission,
  saveOrder,
  updateFreeSubmission,
} from "@/lib/order-store";
import { isDatasetSku, isValidPlanId } from "@/lib/stripe-prices";
import { isValidEmail, validateSafeHttpsUrl } from "@/lib/url-safety";

export const runtime = "nodejs";

const VALID_HUB_SLUGS = new Set(hubs.map((h) => h.slug));

function cleanText(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim().slice(0, max);
  return trimmed || null;
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    const parsed = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return Response.json({ ok: false, error: "Invalid JSON payload", code: "INVALID_REQUEST" }, { status: 400 });
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON", code: "INVALID_REQUEST" }, { status: 400 });
  }

  const rawSku = body.sku ?? body.plan;
  if (!isValidPlanId(rawSku)) {
    return Response.json({ ok: false, error: "Choose a valid FrameStack SKU.", code: "INVALID_SKU" }, { status: 400 });
  }

  const submissionId = cleanText(body.submissionId, 120);
  const existingSub = submissionId ? await getFreeSubmission(submissionId).catch(() => null) : null;

  const emailRaw = cleanText(body.email, 200)?.toLowerCase() ?? existingSub?.email ?? null;
  if (!isValidEmail(emailRaw)) {
    return Response.json({ ok: false, error: "Enter a valid contact email.", code: "INVALID_EMAIL" }, { status: 400 });
  }

  const datasetOrder = isDatasetSku(rawSku);
  const toolName = cleanText(body.toolName ?? body.name, 100) ?? existingSub?.name ?? null;
  const rawWebsite = cleanText(body.website, 500) ?? existingSub?.website ?? null;
  const rawPricingUrl = cleanText(body.pricingUrl, 500) ?? existingSub?.pricingUrl ?? null;
  const rawMcpUrl = cleanText(body.mcpUrl, 500);
  const rawDemoUrl = cleanText(body.demoUrl, 500) ?? existingSub?.demoUrl ?? null;

  let website: string | null = null;
  if (rawWebsite) {
    website = validateSafeHttpsUrl(rawWebsite);
    if (!website) {
      return Response.json(
        { ok: false, error: "Enter a public https:// website URL.", code: "INVALID_WEBSITE" },
        { status: 400 },
      );
    }
  } else if (!datasetOrder) {
    return Response.json(
      { ok: false, error: "Website URL is required for listing and sponsor orders.", code: "MISSING_WEBSITE" },
      { status: 400 },
    );
  }

  if (!datasetOrder && (!toolName || toolName.length < 2)) {
    return Response.json(
      { ok: false, error: "Tool or brand name (at least 2 characters) is required.", code: "MISSING_TOOL_NAME" },
      { status: 400 },
    );
  }

  let pricingUrl: string | null = null;
  if (rawPricingUrl) {
    pricingUrl = validateSafeHttpsUrl(rawPricingUrl);
    if (!pricingUrl) {
      return Response.json(
        { ok: false, error: "Pricing URL must be a public https:// URL.", code: "INVALID_PRICING_URL" },
        { status: 400 },
      );
    }
  }

  let mcpUrl: string | null = null;
  if (rawMcpUrl) {
    mcpUrl = validateSafeHttpsUrl(rawMcpUrl);
    if (!mcpUrl) {
      return Response.json(
        { ok: false, error: "MCP URL must be a public https:// URL.", code: "INVALID_MCP_URL" },
        { status: 400 },
      );
    }
  }

  let demoUrl: string | null = null;
  if (rawDemoUrl) {
    demoUrl = validateSafeHttpsUrl(rawDemoUrl);
    if (!demoUrl) {
      return Response.json(
        { ok: false, error: "Demo URL must be a public https:// URL.", code: "INVALID_DEMO_URL" },
        { status: 400 },
      );
    }
  }

  const rawCategory = cleanText(body.category, 60) ?? existingSub?.category ?? null;
  const rawTargetHub = cleanText(body.targetHub, 60);
  if (rawCategory && !VALID_HUB_SLUGS.has(rawCategory)) {
    return Response.json({ ok: false, error: "Choose a valid category hub.", code: "INVALID_CATEGORY" }, { status: 400 });
  }
  if (rawTargetHub && !VALID_HUB_SLUGS.has(rawTargetHub)) {
    return Response.json({ ok: false, error: "Choose a valid target sponsor hub.", code: "INVALID_TARGET_HUB" }, { status: 400 });
  }

  const orderId = `ord_${randomUUID().replace(/-/g, "")}`;
  const now = new Date().toISOString();

  try {
    await saveOrder({
      orderId,
      status: "pending_payment",
      sku: rawSku,
      oto: Boolean(body.oto),
      locale: cleanText(body.locale, 20) ?? "en",
      submissionId: submissionId ?? null,
      toolName,
      website,
      pricingUrl,
      category: rawCategory,
      targetHub: rawTargetHub ?? rawCategory,
      email: emailRaw,
      mcpUrl,
      demoUrl,
      tagline: cleanText(body.tagline, 200),
      promoCode: cleanText(body.promoCode, 40),
      createdAt: now,
      updatedAt: now,
    });

    if (existingSub) {
      await updateFreeSubmission(existingSub.id, { status: "upgraded", orderId }).catch(() => null);
    }

    return Response.json(
      { ok: true, orderId },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("[framestack] orders/prepare failed", {
      sku: rawSku,
      message: error instanceof Error ? error.message : "unknown",
    });
    return Response.json(
      { ok: false, error: "Could not prepare order. Please try again.", code: "ORDER_PREPARE_FAILED" },
      { status: 500 },
    );
  }
}
