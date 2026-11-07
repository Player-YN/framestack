import { testStripe } from "@/lib/stripe";
import { recordEntitlement } from "@/lib/entitlements";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const stripe = testStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) return Response.json({ error: "Stripe not configured", code: "STRIPE_NOT_CONFIGURED" }, { status: 503 });
  let event;
  try {
    event = stripe.webhooks.constructEvent(await request.text(), request.headers.get("stripe-signature") || "", secret);
  } catch {
    return Response.json({ error: "Invalid Stripe signature" }, { status: 400 });
  }
  if (event.livemode) return Response.json({ error: "Only Stripe test events are accepted" }, { status: 400 });
  try {
    const result = await recordEntitlement(event);
    return Response.json({ received: true, result });
  } catch {
    return Response.json({ error: "Could not record test entitlement" }, { status: 500 });
  }
}
