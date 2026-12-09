import { getPlan, getSponsorPlan, getVerificationPlan } from "@/lib/plans";
import { checkoutOrigin, getStripe } from "@/lib/stripe";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let input;
  try {
    input = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON", code: "INVALID_REQUEST" }, { status: 400 });
  }
  const sponsor = getSponsorPlan(input?.plan);
  const verification = getVerificationPlan(input?.plan);
  const plan = getPlan(input?.plan) ?? sponsor ?? verification;
  if (!plan) return Response.json({ error: "Choose a valid plan.", code: "INVALID_PLAN" }, { status: 400 });

  const product = sponsor
    ? "framestack-sponsor-slot"
    : verification
      ? "framestack-verified-express"
      : "framestack-pro-dataset";
  const returnPath = sponsor || verification ? "/sponsor" : "/pricing";

  const stripe = getStripe();
  const priceId = process.env[plan.env];
  if (!stripe || !priceId?.startsWith("price_")) {
    return Response.json({ error: "Stripe not configured", code: "STRIPE_NOT_CONFIGURED" }, { status: 503 });
  }

  try {
    const origin = checkoutOrigin(request);
    if (request.headers.get("origin") && request.headers.get("origin") !== origin) {
      return Response.json({ error: "Invalid request origin", code: "INVALID_ORIGIN" }, { status: 403 });
    }
    const price = await stripe.prices.retrieve(priceId);
    const validAmounts: number[] = "foundingAmount" in plan ? [plan.amount, plan.foundingAmount] : [plan.amount];
    if (!price.active || price.currency !== "usd" || !validAmounts.includes(price.unit_amount ?? -1)) {
      return Response.json({ error: "Stripe price does not match this plan", code: "INVALID_PRICE" }, { status: 503 });
    }

    const zh = input?.locale === "zh";
    const prefix = zh ? "/zh" : "";
    const session = await stripe.checkout.sessions.create({
      mode: plan.mode,
      line_items: [{ price: priceId, quantity: 1 }],
      invoice_creation: { enabled: true },
      tax_id_collection: { enabled: true },
      success_url: `${origin}${prefix}${returnPath}${sponsor || verification ? "?checkout=success&session_id={CHECKOUT_SESSION_ID}" : "/success?session_id={CHECKOUT_SESSION_ID}"}`,
      cancel_url: `${origin}${prefix}${returnPath}`,
      locale: zh ? "zh" : "en",
      metadata: { product, plan: plan.id },
    });
    if (!session.url) throw new Error("Invalid checkout session");
    return Response.json({ url: session.url }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json(
      { error: "Could not create Stripe checkout session. Please try again or email contact@framestack.tools.", code: "CHECKOUT_FAILED" },
      { status: 502 },
    );
  }
}
