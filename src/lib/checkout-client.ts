"use client";

import { siteConfig } from "@/config/site";
import { getStripeLocale, isSupportedLocale } from "@/i18n/config";
import { formatUsd, getPlan, type PlanId } from "@/lib/plans";
import type { Locale } from "@/lib/types";

export interface PrepareOrderInput {
  sku: PlanId;
  oto?: boolean;
  locale?: Locale;
  submissionId?: string;
  toolName?: string;
  website?: string;
  pricingUrl?: string;
  category?: string;
  targetHub?: string;
  email: string;
  mcpUrl?: string;
  demoUrl?: string;
  tagline?: string;
  promoCode?: string;
}

export type CheckoutFlowResult =
  | { status: "redirecting"; url: string; orderId?: string }
  | { status: "fallback-link"; url: string; orderId?: string }
  | { status: "fallback-mailto"; mailto: string; summary: string; orderId?: string; reason?: string };

function isSafeRedirectUrl(raw: unknown): raw is string {
  if (typeof raw !== "string" || !raw) return false;
  try {
    const parsed = new URL(raw);
    return (
      parsed.protocol === "https:" ||
      (parsed.protocol === "http:" && ["localhost", "127.0.0.1"].includes(parsed.hostname))
    );
  } catch {
    return false;
  }
}

export function buildOrderFallbackMailto(
  input: PrepareOrderInput,
  orderId?: string,
): { mailto: string; summary: string } {
  const locale: Locale = isSupportedLocale(input.locale) ? input.locale : "en";
  const zh = locale === "zh" || locale === "zh-Hant";
  const plan = getPlan(input.sku);
  const priceCents = input.oto && plan?.otoAmount ? plan.otoAmount : plan?.amount;
  const planTitle = plan ? (zh ? plan.nameZh : plan.name) : input.sku;
  const priceText = typeof priceCents === "number" ? formatUsd(priceCents) : "";

  const lines = [
    `Site: FrameStack`,
    `SKU: ${input.sku}${input.oto ? " (OTO)" : ""}`,
    `Plan: ${planTitle}${priceText ? ` (${priceText})` : ""}`,
    orderId ? `Order ID: ${orderId}` : null,
    input.submissionId ? `Submission ID: ${input.submissionId}` : null,
    `Email: ${input.email}`,
    input.toolName ? `Tool Name: ${input.toolName}` : null,
    input.website ? `Website: ${input.website}` : null,
    input.category ? `Category: ${input.category}` : null,
    input.targetHub && input.targetHub !== input.category ? `Target Hub: ${input.targetHub}` : null,
    input.pricingUrl ? `Pricing URL: ${input.pricingUrl}` : null,
    input.mcpUrl ? `MCP / Docs URL: ${input.mcpUrl}` : null,
    input.demoUrl ? `Demo URL: ${input.demoUrl}` : null,
    input.promoCode ? `Promo Code: ${input.promoCode}` : null,
    input.tagline ? `Tagline / Pitch: ${input.tagline}` : null,
  ].filter((line): line is string => Boolean(line));

  const summary = lines.join("\n");
  const subject = zh
    ? `FrameStack 订单预约：${planTitle}${input.toolName ? ` — ${input.toolName}` : ""}`
    : `FrameStack Order Request: ${planTitle}${input.toolName ? ` — ${input.toolName}` : ""}`;
  const mailto = `mailto:${siteConfig.operator.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(summary)}`;
  return { mailto, summary };
}

/**
 * Shared Intake-Before-Pay checkout flow aligned 100% with `cloud-fulfill-eng`:
 * 1. `POST /api/orders/prepare` -> `{ ok: true, orderId }` (best-effort; proceeds gracefully if offline)
 * 2. `POST /api/checkout` -> `{ url }` -> redirects to Stripe Checkout
 * 3. On non-2xx/503, gracefully falls back to static Stripe Payment Link (if wired) or prefilled mailto
 *    so checkout NEVER dead-ends.
 */
export async function startPreparedCheckout(
  input: PrepareOrderInput,
  paymentLinks?: Record<string, string | null>,
): Promise<CheckoutFlowResult> {
  const locale: Locale = isSupportedLocale(input.locale) ? input.locale : "en";
  let orderId: string | undefined;

  // Step 1: Prepare order metadata before payment
  try {
    const prepRes = await fetch("/api/orders/prepare", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sku: input.sku,
        oto: Boolean(input.oto),
        locale,
        submissionId: input.submissionId || undefined,
        toolName: input.toolName?.trim() || undefined,
        website: input.website?.trim() || undefined,
        pricingUrl: input.pricingUrl?.trim() || undefined,
        category: input.category?.trim() || undefined,
        targetHub: input.targetHub?.trim() || undefined,
        email: input.email.trim(),
        mcpUrl: input.mcpUrl?.trim() || undefined,
        demoUrl: input.demoUrl?.trim() || undefined,
        tagline: input.tagline?.trim() || undefined,
        promoCode: input.promoCode?.trim() || undefined,
      }),
    });
    if (prepRes.ok) {
      const prepData = (await prepRes.json().catch(() => null)) as { ok?: boolean; orderId?: string } | null;
      if (prepData?.ok && typeof prepData.orderId === "string" && prepData.orderId) {
        orderId = prepData.orderId;
      }
    }
  } catch {
    // Non-blocking: continue to checkout or static fallback
  }

  // Step 2: Create Stripe Checkout session
  let apiReason: string | undefined;
  try {
    const checkoutRes = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        plan: input.sku,
        orderId,
        oto: Boolean(input.oto),
        locale,
      }),
    });
    const data = (await checkoutRes.json().catch(() => null)) as { url?: string; error?: string } | null;
    if (checkoutRes.ok && isSafeRedirectUrl(data?.url)) {
      return { status: "redirecting", url: data.url, orderId };
    }
    apiReason = data?.error;
  } catch {
    apiReason = "Network error reaching checkout API.";
  }

  // Step 3: Graceful fallback to static Payment Link (prefer OTO link if oto=true)
  const otoKey = input.oto ? `${input.sku}:oto` : null;
  const staticLink =
    (otoKey ? paymentLinks?.[otoKey] : null) ??
    paymentLinks?.[input.sku] ??
    (input.sku === "launch-geo-pack" ? paymentLinks?.["fast-track-profile"] : null);

  if (isSafeRedirectUrl(staticLink)) {
    const url = new URL(staticLink);
    if (input.email && !url.searchParams.has("prefilled_email")) {
      url.searchParams.set("prefilled_email", input.email.trim());
    }
    if (orderId && !url.searchParams.has("client_reference_id")) {
      url.searchParams.set("client_reference_id", orderId);
    }
    const stripeLoc = getStripeLocale(locale);
    if (stripeLoc !== "auto" && !url.searchParams.has("locale")) {
      url.searchParams.set("locale", stripeLoc);
    }
    return { status: "fallback-link", url: url.toString(), orderId };
  }

  // Step 4: Final zero-dead-end mailto + copyable order brief fallback
  const { mailto, summary } = buildOrderFallbackMailto(input, orderId);
  return { status: "fallback-mailto", mailto, summary, orderId, reason: apiReason };
}
