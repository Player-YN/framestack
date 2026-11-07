import Stripe from "stripe";

/** Construct at request time so an unconfigured checkout never prevents a build. */
export function testStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key?.startsWith("sk_test_")) return null;
  return new Stripe(key, { maxNetworkRetries: 1, timeout: 15000 });
}

export function checkoutOrigin(request: Request): string {
  const url = new URL(process.env.STRIPE_CHECKOUT_ORIGIN || new URL(request.url).origin);
  if (url.protocol !== "https:" && !(url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname))) {
    throw new Error("Invalid checkout origin");
  }
  return url.origin;
}
