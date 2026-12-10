import Stripe from "stripe";

export const runtime = "nodejs";

const FROM_ADDRESS = "FrameStack Team <contact@framestack.tools>";
const SUPPORT_EMAIL = "contact@framestack.tools";
const ADMIN_NOTIFY_EMAIL = "contact@exgrowth.tech";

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

/**
 * Stateless Stripe webhook handler safe for Vercel serverless (no ephemeral local disk writes).
 * Verifies Stripe webhook signatures directly from STRIPE_WEBHOOK_SECRET and dispatches
 * confirmation + fulfillment emails via Resend when configured.
 */
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    return Response.json({ error: "Stripe webhook secret not configured", code: "STRIPE_NOT_CONFIGURED" }, { status: 503 });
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

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const session = event.data.object as Stripe.Checkout.Session;
    const customerEmail = session.customer_details?.email || session.customer_email || null;
    const customerName = session.customer_details?.name || null;
    const plan = session.metadata?.plan ?? "framestack-order";
    const product = session.metadata?.product ?? "payment-link";
    const amountLabel = formatUsd(session.amount_total, session.currency);
    const modeTag = event.livemode ? "" : "[SANDBOX TEST] ";

    let emailedBuyer = false;
    let emailedAdmin = false;
    const resendKey = process.env.RESEND_API_KEY?.trim();

    if (resendKey && session.payment_status === "paid") {
      if (customerEmail) {
        emailedBuyer = await sendResendEmail(resendKey, {
          to: customerEmail,
          subject: `${modeTag}Order confirmed — FrameStack (${plan})`,
          text: [
            `Hi ${customerName || "there"},`,
            "",
            event.livemode
              ? "Thank you for your one-time order with FrameStack (ExGrowth LLC)."
              : "This is a Stripe Sandbox test order confirmation from FrameStack (no real charge was made).",
            "",
            `Order Session ID: ${session.id}`,
            `Plan: ${plan} (${product})`,
            `Amount: ${amountLabel}`,
            "",
            "Fulfillment & After-Sales SLA:",
            "- Pro Dataset & Local MCP orders: delivered via this email thread within 15 minutes (manual backup within 24 hours). You can also install the public open-source MCP package via `npx -y framestack-mcp`.",
            "- Verified Express Setup (48h): completed within 48 business hours after we receive your official docs/pricing URLs.",
            "- Sponsor Placements (30d one-time, zero auto-renew): creative & schedule confirmed with you before going live.",
            "",
            "Refund Policy: 100% refund if Verified Express misses the 48h SLA or pre-launch sponsor creative is rejected; 7-day full refund if Pro Dataset files do not match the published schema. Full terms: https://framestack.tools/terms",
            "",
            `Questions or need an invoice adjustment? Simply reply to this email (${SUPPORT_EMAIL}).`,
            "",
            "Best regards,",
            "FrameStack Team · ExGrowth LLC",
          ].join("\n"),
        });
      }

      emailedAdmin = await sendResendEmail(resendKey, {
        to: ADMIN_NOTIFY_EMAIL,
        subject: `${modeTag}[Order Alert] FrameStack ${plan} (${amountLabel})`,
        reply_to: customerEmail || SUPPORT_EMAIL,
        text: [
          `Mode: ${event.livemode ? "LIVE" : "SANDBOX TEST"}`,
          `Event ID: ${event.id}`,
          `Session ID: ${session.id}`,
          `Product: ${product}`,
          `Plan: ${plan}`,
          `Amount: ${amountLabel}`,
          `Payment Status: ${session.payment_status}`,
          `Buyer Email: ${customerEmail ?? "not provided"}`,
          `Buyer Name: ${customerName ?? "not provided"}`,
          `Buyer Auto-Email Dispatched: ${emailedBuyer}`,
        ].join("\n"),
      });
    }

    console.info("[framestack] stripe checkout completed", {
      eventId: event.id,
      livemode: event.livemode,
      sessionId: session.id,
      product,
      plan,
      amountTotal: session.amount_total,
      currency: session.currency,
      paymentStatus: session.payment_status,
      emailedBuyer,
      emailedAdmin,
    });
    return Response.json({
      received: true,
      result: "processed",
      livemode: event.livemode,
      emailedBuyer,
      emailedAdmin,
    });
  }

  return Response.json({ received: true, result: "ignored" });
}
