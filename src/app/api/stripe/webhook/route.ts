import Stripe from "stripe";
import { dispatchFulfillPaidOrder } from "@/lib/github-dispatch";
import {
  claimEventIdempotency,
  getOrder,
  saveOrder,
  updateOrder,
  type OrderRecord,
} from "@/lib/order-store";
import {
  getStripeSkuConfig,
  isDatasetSku,
  isValidPlanId,
  type FulfillPlanId,
} from "@/lib/stripe-prices";
import { getFulfillSigningSecret, signFulfillToken } from "@/lib/url-safety";

export const runtime = "nodejs";

const FROM_ADDRESS = "FrameStack Team <contact@framestack.tools>";
const SUPPORT_EMAIL = "contact@framestack.tools";
const ADMIN_NOTIFY_EMAIL = "contact@exgrowth.tech";
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://framestack.tools").replace(/\/$/, "");

function formatUsd(cents: number | null | undefined, currency: string | null | undefined): string {
  if (typeof cents !== "number") return "N/A";
  const cur = (currency || "usd").toUpperCase();
  return `${(cents / 100).toFixed(2)} ${cur}`;
}

async function sendResendEmail(
  apiKey: string,
  payload: { to: string; subject: string; text: string; reply_to?: string },
): Promise<boolean> {
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: FROM_ADDRESS,
        to: [payload.to],
        reply_to: payload.reply_to ?? SUPPORT_EMAIL,
        subject: payload.subject,
        text: payload.text,
      }),
      signal: AbortSignal.timeout(10000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

function inferSku(session: Stripe.Checkout.Session, order: OrderRecord | null): FulfillPlanId {
  if (order?.sku && isValidPlanId(order.sku)) return order.sku;
  const metaSku = session.metadata?.sku ?? session.metadata?.plan;
  if (isValidPlanId(metaSku)) return metaSku;
  const amount = session.amount_total ?? 0;
  if (amount >= 45000) return "quarterly-pass";
  if (amount >= 28000) return "launch-surge-bundle";
  if (amount >= 14000) return "featured-sponsor-30d";
  if (amount >= 12000) return "dataset-annual";
  if (amount >= 8000) return "category-sponsor-30d";
  if (amount > 0 && amount <= 1200) return "instant-skip";
  if (amount > 1200 && amount <= 3000) return "express-dofollow";
  return "fast-track-profile";
}

function buildFulfillUrl(sessionId: string, orderId: string, extraQuery = ""): string {
  const signingSecret = getFulfillSigningSecret();
  if (!signingSecret) return `${SITE_URL}/fulfill?session_id=${encodeURIComponent(sessionId)}`;
  const token = signFulfillToken(sessionId, orderId, signingSecret);
  const base = `${SITE_URL}/fulfill?session_id=${encodeURIComponent(sessionId)}&order_id=${encodeURIComponent(orderId)}&token=${encodeURIComponent(token)}`;
  return extraQuery ? `${base}&${extraQuery}` : base;
}

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!secret) {
    return Response.json(
      { error: "Stripe webhook secret not configured", code: "STRIPE_NOT_CONFIGURED" },
      { status: 503 },
    );
  }

  let event: Stripe.Event;
  try {
    event = Stripe.webhooks.constructEvent(
      await request.text(),
      request.headers.get("stripe-signature") || "",
      secret,
    );
  } catch {
    return Response.json({ error: "Invalid Stripe signature" }, { status: 400 });
  }

  if (
    event.type !== "checkout.session.completed" &&
    event.type !== "checkout.session.async_payment_succeeded"
  ) {
    return Response.json({ received: true, result: "ignored" });
  }

  const session = event.data.object as Stripe.Checkout.Session;
  if (session.payment_status !== "paid") {
    return Response.json({
      received: true,
      result: "awaiting_payment",
      paymentStatus: session.payment_status,
    });
  }

  const rawOrderId = (session.client_reference_id || session.metadata?.orderId || "").trim() || null;

  // Atomic idempotency guard on Stripe event ID (events/{event.id}.json)
  const claim = await claimEventIdempotency(event.id, {
    type: event.type,
    orderId: rawOrderId,
    sessionId: session.id,
    livemode: event.livemode,
  });
  if (!claim.claimed) {
    return Response.json({
      received: true,
      result: "duplicate",
      eventId: event.id,
    });
  }

  const existingOrder = rawOrderId ? await getOrder(rawOrderId).catch(() => null) : null;
  const sku = inferSku(session, existingOrder);
  const skuConfig = getStripeSkuConfig(sku);
  const customerEmail =
    session.customer_details?.email?.trim().toLowerCase() ||
    session.customer_email?.trim().toLowerCase() ||
    existingOrder?.email ||
    null;
  const customerName = session.customer_details?.name?.trim() || null;
  const amountLabel = formatUsd(session.amount_total, session.currency);
  const modeTag = event.livemode ? "" : "[SANDBOX TEST] ";
  const resendKey = process.env.RESEND_API_KEY?.trim() || "";
  const now = new Date().toISOString();

  /* ---------- Branch 1: Instant Dataset Delivery (dataset-pro / dataset-annual) ---------- */
  if (isDatasetSku(sku)) {
    const orderId = existingOrder?.orderId ?? rawOrderId ?? `ord_ds_${session.id.slice(-16)}`;
    await saveOrder({
      ...(existingOrder ?? {
        orderId,
        sku,
        email: customerEmail ?? "unknown@buyer.invalid",
        createdAt: now,
      }),
      orderId,
      sku,
      status: "delivered",
      email: customerEmail ?? existingOrder?.email ?? "unknown@buyer.invalid",
      stripeSessionId: session.id,
      stripeEventId: event.id,
      livemode: event.livemode,
      amountTotal: session.amount_total ?? null,
      currency: session.currency ?? "usd",
      updatedAt: now,
    });

    const signingSecret = getFulfillSigningSecret();
    const downloadUrl = signingSecret
      ? `${SITE_URL}/api/fulfill?download=dataset&session_id=${encodeURIComponent(session.id)}&order_id=${encodeURIComponent(orderId)}&token=${encodeURIComponent(signFulfillToken(session.id, orderId, signingSecret))}`
      : "https://github.com/Player-YN/framestack-mcp/blob/main/data/catalog.json";

    let emailedBuyer = false;
    let emailedAdmin = false;
    if (resendKey) {
      if (customerEmail) {
        emailedBuyer = await sendResendEmail(resendKey, {
          to: customerEmail,
          subject: `${modeTag}Your FrameStack Dataset & Local MCP Access (${skuConfig?.name ?? sku})`,
          text: [
            `Hi ${customerName || "there"},`,
            "",
            event.livemode
              ? "Thank you for purchasing the FrameStack Pro Dataset & Local MCP pack (ExGrowth LLC)."
              : "This is a Stripe Sandbox test delivery from FrameStack (no real charge was made).",
            "",
            `Order ID: ${orderId}`,
            `Stripe Session: ${session.id}`,
            `SKU: ${sku} (${amountLabel})`,
            "",
            "1) Direct Signed Dataset Snapshot (JSON):",
            `   ${downloadUrl}`,
            "",
            "2) Local MCP Server Setup (Claude Code / Cursor / Codex):",
            "   Run via npx:",
            "     npx -y framestack-mcp",
            "",
            "   MCP client JSON config:",
            '   { "mcpServers": { "framestack": { "command": "npx", "args": ["-y", "framestack-mcp"] } } }',
            "",
            "3) Public Repository & Schema Updates:",
            "   https://github.com/Player-YN/framestack-mcp",
            "",
            sku === "dataset-annual"
              ? "Annual Drops: Your signed link always serves the latest verified catalog snapshot throughout your 12-month window."
              : "Need CSV export or a custom invoice? Just reply directly to this email.",
            "",
            "Best regards,",
            "FrameStack Team · ExGrowth LLC",
          ].join("\n"),
        });
      }
      emailedAdmin = await sendResendEmail(resendKey, {
        to: ADMIN_NOTIFY_EMAIL,
        reply_to: customerEmail ?? SUPPORT_EMAIL,
        subject: `${modeTag}[Dataset Delivered] ${sku} (${amountLabel})`,
        text: [
          `Mode: ${event.livemode ? "LIVE" : "SANDBOX TEST"}`,
          `Order ID: ${orderId}`,
          `Event ID: ${event.id}`,
          `Session ID: ${session.id}`,
          `SKU: ${sku}`,
          `Amount: ${amountLabel}`,
          `Buyer Email: ${customerEmail ?? "missing"}`,
          `Buyer Email Sent: ${emailedBuyer}`,
        ].join("\n"),
      });
    }

    return Response.json({
      received: true,
      result: "dataset_delivered",
      orderId,
      sku,
      livemode: event.livemode,
      emailedBuyer,
      emailedAdmin,
    });
  }

  /* ---------- Branch 2: Missing Order / Legacy Static Payment Link Fallback ---------- */
  if (!existingOrder || !existingOrder.website) {
    const fallbackOrderId = existingOrder?.orderId ?? `ord_legacy_${session.id.slice(-16)}`;
    await saveOrder({
      ...(existingOrder ?? {
        orderId: fallbackOrderId,
        sku,
        email: customerEmail ?? "unknown@buyer.invalid",
        createdAt: now,
      }),
      orderId: fallbackOrderId,
      sku,
      status: "missing_intake",
      email: customerEmail ?? existingOrder?.email ?? "unknown@buyer.invalid",
      stripeSessionId: session.id,
      stripeEventId: event.id,
      livemode: event.livemode,
      amountTotal: session.amount_total ?? null,
      currency: session.currency ?? "usd",
      updatedAt: now,
    });

    const fulfillLink = buildFulfillUrl(session.id, fallbackOrderId);
    let emailedBuyer = false;
    let emailedAdmin = false;
    if (resendKey) {
      if (customerEmail) {
        emailedBuyer = await sendResendEmail(resendKey, {
          to: customerEmail,
          subject: `${modeTag}Action needed: Complete your tool details to go live in <5 min — FrameStack`,
          text: [
            `Hi ${customerName || "there"},`,
            "",
            `We received your payment (${amountLabel} · ${skuConfig?.name ?? sku}).`,
            "To trigger automated verification and publish your listing live in <5 minutes, submit your tool URL and details using your secure fulfillment link:",
            "",
            `  ${fulfillLink}`,
            "",
            `Order ID: ${fallbackOrderId}`,
            `Stripe Session: ${session.id}`,
            "",
            "Once submitted, our cloud verification pipeline verifies your official pages, publishes your permanent dofollow listing + bilingual card, syncs framestack-mcp, and emails you your live links automatically.",
            "",
            `Questions? Reply to ${SUPPORT_EMAIL}.`,
            "",
            "Best regards,",
            "FrameStack Team · ExGrowth LLC",
          ].join("\n"),
        });
      }
      emailedAdmin = await sendResendEmail(resendKey, {
        to: ADMIN_NOTIFY_EMAIL,
        reply_to: customerEmail ?? SUPPORT_EMAIL,
        subject: `${modeTag}[Missing Intake] FrameStack ${sku} (${amountLabel})`,
        text: [
          `Mode: ${event.livemode ? "LIVE" : "SANDBOX TEST"}`,
          `Order ID: ${fallbackOrderId}`,
          `Session ID: ${session.id}`,
          `SKU: ${sku}`,
          `Amount: ${amountLabel}`,
          `Buyer Email: ${customerEmail ?? "missing"}`,
          `Fulfill Link Sent: ${emailedBuyer}`,
          `Fulfill URL: ${fulfillLink}`,
        ].join("\n"),
      });
    }

    return Response.json({
      received: true,
      result: "missing_intake_notified",
      orderId: fallbackOrderId,
      sku,
      livemode: event.livemode,
      emailedBuyer,
      emailedAdmin,
    });
  }

  /* ---------- Branch 3: Paid Listing / Sponsor / Bundle with Complete Intake ---------- */
  if (
    existingOrder.status === "queued" ||
    existingOrder.status === "processing" ||
    existingOrder.status === "delivered"
  ) {
    return Response.json({
      received: true,
      result: "already_queued",
      orderId: existingOrder.orderId,
      status: existingOrder.status,
    });
  }

  const dryRun = !event.livemode;
  await updateOrder(existingOrder.orderId, {
    status: "queued",
    stripeSessionId: session.id,
    stripeEventId: event.id,
    livemode: event.livemode,
    amountTotal: session.amount_total ?? null,
    currency: session.currency ?? "usd",
    dispatchAttempts: (existingOrder.dispatchAttempts ?? 0) + 1,
    dispatchedAt: now,
  });

  const dispatchResult = await dispatchFulfillPaidOrder({
    orderId: existingOrder.orderId,
    sessionId: session.id,
    sku,
    livemode: event.livemode,
    dryRun,
    oto: Boolean(existingOrder.oto || session.metadata?.oto === "1"),
  });

  if (!dispatchResult.ok) {
    await updateOrder(existingOrder.orderId, {
      lastError: `GitHub dispatch failed: ${dispatchResult.reason ?? "unknown"}`,
    });
  }

  let emailedBuyer = false;
  let emailedAdmin = false;
  if (resendKey) {
    if (customerEmail) {
      emailedBuyer = await sendResendEmail(resendKey, {
        to: customerEmail,
        subject: `${modeTag}Order confirmed — Automated verification started (${existingOrder.toolName ?? sku})`,
        text: [
          `Hi ${customerName || "there"},`,
          "",
          event.livemode
            ? `Thank you for your order with FrameStack (ExGrowth LLC). Automated cloud verification for ${existingOrder.toolName ?? existingOrder.website} has started.`
            : "This is a Stripe Sandbox test order confirmation from FrameStack (dry-run mode; no real charge or live main push).",
          "",
          `Order ID: ${existingOrder.orderId}`,
          `Stripe Session: ${session.id}`,
          `Plan: ${skuConfig?.name ?? sku} (${amountLabel})`,
          existingOrder.website ? `Website: ${existingOrder.website}` : null,
          "",
          "What happens next:",
          "- Low-risk verified listings auto-publish live in <5 minutes (permanent dofollow link, bilingual EN + ZH card, framestack-mcp sync, and IndexNow ping).",
          "- If any URL or evidence check needs manual attention, our editorial team reviews within our 48-business-hour SLA (100% refund if ineligible or SLA missed).",
          "- You will receive a delivery email with your live URLs and Verified Badge snippet as soon as deployment finishes.",
          "",
          `Need an invoice adjustment or have extra docs to share? Reply directly to ${SUPPORT_EMAIL}.`,
          "",
          "Best regards,",
          "FrameStack Team · ExGrowth LLC",
        ]
          .filter((line): line is string => line !== null)
          .join("\n"),
      });
    }

    emailedAdmin = await sendResendEmail(resendKey, {
      to: ADMIN_NOTIFY_EMAIL,
      reply_to: customerEmail ?? SUPPORT_EMAIL,
      subject: `${modeTag}[Auto-Fulfill Queued] ${existingOrder.toolName ?? sku} · ${sku} (${amountLabel})`,
      text: [
        `Mode: ${event.livemode ? "LIVE" : "SANDBOX TEST (dryRun=true)"}`,
        `Order ID: ${existingOrder.orderId}`,
        `Event ID: ${event.id}`,
        `Session ID: ${session.id}`,
        `SKU: ${sku}`,
        `Amount: ${amountLabel}`,
        `Tool: ${existingOrder.toolName ?? "n/a"}`,
        `Website: ${existingOrder.website ?? "n/a"}`,
        `Hub: ${existingOrder.targetHub ?? existingOrder.category ?? "n/a"}`,
        `Buyer Email: ${customerEmail ?? "not provided"}`,
        `GitHub Dispatch OK: ${dispatchResult.ok} (${dispatchResult.reason ?? dispatchResult.status ?? "ok"})`,
        `Buyer Confirmation Sent: ${emailedBuyer}`,
      ].join("\n"),
    });
  }

  return Response.json({
    received: true,
    result: "queued",
    orderId: existingOrder.orderId,
    sku,
    livemode: event.livemode,
    dryRun,
    dispatched: dispatchResult.ok,
    emailedBuyer,
    emailedAdmin,
  });
}
