import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";

export const runtime = "nodejs";

/**
 * Stateless Stripe webhook handler safe for Vercel serverless (no ephemeral local disk writes).
 * Stripe remains the system of record; verified fulfillment events are logged and optionally forwarded.
 */
export async function POST(request: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) {
    return Response.json({ error: "Stripe not configured", code: "STRIPE_NOT_CONFIGURED" }, { status: 503 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      await request.text(),
      request.headers.get("stripe-signature") || "",
      secret,
    );
  } catch {
    return Response.json({ error: "Invalid Stripe signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const session = event.data.object as Stripe.Checkout.Session;
    console.info("[framestack] stripe checkout completed", {
      eventId: event.id,
      livemode: event.livemode,
      sessionId: session.id,
      product: session.metadata?.product ?? "payment-link",
      plan: session.metadata?.plan ?? "unknown",
      amountTotal: session.amount_total,
      currency: session.currency,
      paymentStatus: session.payment_status,
    });
    return Response.json({ received: true, result: "logged" });
  }

  return Response.json({ received: true, result: "ignored" });
}
