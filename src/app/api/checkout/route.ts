import { getPlan, getSponsorPlan } from "@/lib/plans";
import { checkoutOrigin, testStripe } from "@/lib/stripe";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let input;
  try { input = await request.json(); } catch {
    return Response.json({ error: "Invalid JSON", code: "INVALID_REQUEST" }, { status: 400 });
  }
  const sponsor = getSponsorPlan(input?.plan);
  const plan = getPlan(input?.plan) ?? sponsor;
  if (!plan) return Response.json({ error: "Choose a valid plan.", code: "INVALID_PLAN" }, { status: 400 });
  const product = sponsor ? "framestack-sponsor-slot" : "framestack-agent-access";
  const returnPath = sponsor ? "/sponsor" : "/pricing";
  const stripe = testStripe();
  const priceId = process.env[plan.env];
  if (!stripe || !priceId?.startsWith("price_")) {
    return Response.json({ error: "Stripe not configured", code: "STRIPE_NOT_CONFIGURED" }, { status: 503 });
  }
  try {
    const origin = checkoutOrigin(request);
    if (request.headers.get("origin") && request.headers.get("origin") !== origin) {
      return Response.json({ error: "Invalid request origin", code: "INVALID_ORIGIN" }, { status: 403 });
    }
    // Refuse accidentally mismatched prices, recurrence or currency before checkout.
    const price = await stripe.prices.retrieve(priceId);
    if (price.livemode || !price.active || price.currency !== "usd" || price.unit_amount !== plan.amount ||
        (plan.interval ? price.recurring?.interval !== plan.interval || price.recurring.interval_count !== 1 : price.recurring !== null)) {
      return Response.json({ error: "Stripe test price does not match this plan", code: "INVALID_PRICE" }, { status: 503 });
    }
    const zh = input?.locale === "zh";
    const prefix = zh ? "/zh" : "";
    const session = await stripe.checkout.sessions.create({
      mode: plan.mode,
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${origin}${prefix}${returnPath}${sponsor ? "?checkout=success&session_id={CHECKOUT_SESSION_ID}" : "/success?session_id={CHECKOUT_SESSION_ID}"}`,
      cancel_url: `${origin}${prefix}${returnPath}`,
      locale: zh ? "zh" : "en",
      metadata: { product, plan: plan.id },
      ...(plan.mode === "subscription" ? { subscription_data: { metadata: { product, plan: plan.id } } } : {}),
    });
    if (session.livemode || !session.url) throw new Error("Invalid test checkout session");
    return Response.json({ url: session.url }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Could not create Stripe test checkout. Check the test configuration and try again.", code: "CHECKOUT_FAILED" }, { status: 502 });
  }
}
