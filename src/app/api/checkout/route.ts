import type Stripe from "stripe";
import { getOrder } from "@/lib/order-store";
import { checkoutOrigin, getStripe } from "@/lib/stripe";
import {
  normalizeStripeLocale,
  resolveStripePrice,
  returnPrefixForLocale,
} from "@/lib/stripe-prices";
import { extractHost } from "@/lib/url-safety";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let input: Record<string, unknown>;
  try {
    const parsed = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return Response.json({ error: "Invalid JSON", code: "INVALID_REQUEST" }, { status: 400 });
    }
    input = parsed as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Invalid JSON", code: "INVALID_REQUEST" }, { status: 400 });
  }

  const orderId = typeof input.orderId === "string" && input.orderId.trim() ? input.orderId.trim().slice(0, 80) : null;
  const order = orderId ? await getOrder(orderId).catch(() => null) : null;

  const requestedPlan = input.plan ?? input.sku ?? order?.sku;
  const oto = typeof input.oto === "boolean" ? input.oto : Boolean(order?.oto);
  const resolved = resolveStripePrice(requestedPlan, oto);
  if (!resolved) {
    return Response.json(
      { error: "Choose a valid FrameStack plan.", code: "INVALID_PLAN" },
      { status: 400 },
    );
  }

  const stripe = getStripe();
  const priceId = resolved.priceId;
  if (!stripe || !priceId) {
    return Response.json(
      {
        error: "Stripe not configured",
        code: "STRIPE_NOT_CONFIGURED",
        missingEnv: resolved.envKey,
      },
      { status: 503 },
    );
  }

  try {
    const origin = checkoutOrigin(request);
    if (request.headers.get("origin") && request.headers.get("origin") !== origin) {
      return Response.json({ error: "Invalid request origin", code: "INVALID_ORIGIN" }, { status: 403 });
    }

    const price = await stripe.prices.retrieve(priceId);
    const skipAmountCheck = process.env.STRIPE_SKIP_AMOUNT_CHECK === "1";
    if (
      !price.active ||
      price.currency !== "usd" ||
      (!skipAmountCheck && !resolved.validAmounts.includes(price.unit_amount ?? -1))
    ) {
      return Response.json(
        { error: "Stripe price does not match this plan", code: "INVALID_PRICE" },
        { status: 503 },
      );
    }

    const localeInput = input.locale ?? order?.locale;
    const stripeLocale = normalizeStripeLocale(localeInput);
    const prefix = returnPrefixForLocale(localeInput);
    const returnPath = resolved.config.returnPath;
    const toolHost = order?.website ? extractHost(order.website).slice(0, 100) : "";
    const hub = (order?.targetHub || order?.category || "").slice(0, 60);

    const metadata: Record<string, string> = {
      orderId: orderId ?? "",
      sku: resolved.config.id,
      oto: resolved.isOto ? "1" : "0",
      toolHost,
      hub,
      product: resolved.config.product,
      plan: resolved.config.id,
    };

    const orderQuery = orderId ? `&order_id=${encodeURIComponent(orderId)}` : "";
    const successUrl = `${origin}${prefix}${returnPath}?checkout=success&session_id={CHECKOUT_SESSION_ID}${orderQuery}`;
    const cancelUrl = `${origin}${prefix}${returnPath}?checkout=cancelled${orderQuery}`;

    const sessionParams: Stripe.Checkout.SessionCreateParams = {
      mode: resolved.config.mode,
      line_items: [{ price: priceId, quantity: 1 }],
      invoice_creation: { enabled: true },
      tax_id_collection: { enabled: true },
      allow_promotion_codes: true,
      success_url: successUrl,
      cancel_url: cancelUrl,
      locale: stripeLocale as Stripe.Checkout.SessionCreateParams.Locale,
      metadata,
      ...(orderId ? { client_reference_id: orderId } : {}),
      ...(order?.email ? { customer_email: order.email } : {}),
    };

    const session = await stripe.checkout.sessions.create(sessionParams);
    if (!session.url) throw new Error("Invalid checkout session");
    return Response.json(
      { url: session.url, orderId: orderId ?? undefined },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("[framestack] checkout session creation failed", {
      plan: resolved.config.id,
      orderId,
      message: error instanceof Error ? error.message : "unknown",
    });
    return Response.json(
      {
        error: "Could not create Stripe checkout session. Please try again or email contact@framestack.tools.",
        code: "CHECKOUT_FAILED",
      },
      { status: 502 },
    );
  }
}
