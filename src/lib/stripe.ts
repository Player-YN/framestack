import Stripe from "stripe";
import { allPlans, getPlan } from "@/lib/plans";

/**
 * Construct a Stripe client at request time for live/test secret (`sk_live_`, `sk_test_`)
 * or restricted (`rk_live_`, `rk_test_`) keys.
 * Returns null when unconfigured so static builds and inquiry-only deployments never fail.
 */
export function isValidStripeApiKey(key: string | undefined): boolean {
  if (!key) return false;
  return (
    key.startsWith("sk_live_") ||
    key.startsWith("sk_test_") ||
    key.startsWith("rk_live_") ||
    key.startsWith("rk_test_")
  );
}

export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!isValidStripeApiKey(key)) return null;
  return new Stripe(key!, { maxNetworkRetries: 1, timeout: 15000 });
}

/** Backwards-compatible alias kept for callers checking if Stripe API checkout is enabled. */
export const testStripe = getStripe;

export function isStripeTestMode(key: string | undefined = process.env.STRIPE_SECRET_KEY): boolean {
  const trimmed = key?.trim();
  return Boolean(trimmed && (trimmed.startsWith("sk_test_") || trimmed.startsWith("rk_test_")));
}

/**
 * Resolve a Stripe Payment Link from an env var name (`NEXT_PUBLIC_STRIPE_LINK_*`)
 * or directly from a `PlanId` (e.g. `"launch-geo-pack"`).
 */
export function stripePaymentLink(envKeyOrPlanId: string): string | null {
  const plan = getPlan(envKeyOrPlanId);
  const envKey = plan ? plan.paymentLinkEnv : envKeyOrPlanId;
  let raw = process.env[envKey]?.trim();
  if (!raw && plan?.id === "launch-geo-pack") {
    raw = process.env.NEXT_PUBLIC_STRIPE_LINK_FAST_TRACK_PROFILE?.trim();
  }
  if (!raw && plan?.id === "instant-skip") {
    raw = process.env.NEXT_PUBLIC_STRIPE_LINK_INSTANT_SKIP?.trim();
  }
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:") return null;
    if (parsed.hostname !== "buy.stripe.com" && !parsed.hostname.endsWith(".stripe.com")) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

/** Server helper: resolve static Stripe Payment Links for every commercial + OTO SKU. */
export function resolveAllPaymentLinks(): Record<string, string | null> {
  const out: Record<string, string | null> = {};
  for (const plan of allPlans) {
    out[plan.id] = stripePaymentLink(plan.id);
    if (plan.otoPaymentLinkEnv) {
      out[`${plan.id}:oto`] = stripePaymentLink(plan.otoPaymentLinkEnv);
    }
  }
  return out;
}

export function checkoutOrigin(request: Request): string {
  const url = new URL(process.env.STRIPE_CHECKOUT_ORIGIN || new URL(request.url).origin);
  if (url.protocol !== "https:" && !(url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname))) {
    throw new Error("Invalid checkout origin");
  }
  return url.origin;
}
