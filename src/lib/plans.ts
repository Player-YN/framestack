/**
 * Personal-Stripe-ready one-time SKUs (zero auto-renew dispute risk, instant or 48h delivery).
 * Optional `paymentLinkEnv` lets live Stripe Payment Links activate with a single Vercel env var.
 */
export const plans = [
  {
    id: "dataset-pro",
    name: "Pro Dataset & Local MCP",
    nameZh: "Pro 数据集与本地 MCP",
    amount: 4900,
    mode: "payment",
    interval: null,
    env: "STRIPE_PRICE_DATASET_PRO",
    paymentLinkEnv: "NEXT_PUBLIC_STRIPE_LINK_DATASET_PRO",
  },
  {
    id: "dataset-annual",
    name: "Team Annual Drops",
    nameZh: "团队年度更新包",
    amount: 12900,
    mode: "payment",
    interval: null,
    env: "STRIPE_PRICE_DATASET_ANNUAL",
    paymentLinkEnv: "NEXT_PUBLIC_STRIPE_LINK_DATASET_ANNUAL",
  },
] as const;

export type PlanId = (typeof plans)[number]["id"];
export function getPlan(id: unknown) {
  return plans.find((plan) => plan.id === id);
}

/** Expedited listing & bilingual SEO/GEO rich profile (editorial firewall enforced). */
export const verificationPlans = [
  {
    id: "fast-track-profile",
    name: "Fast-Track & Rich SEO/GEO Profile",
    nameZh: "48 小时快速收录 + 高权重详情包",
    amount: 4900,
    mode: "payment",
    interval: null,
    env: "STRIPE_PRICE_FAST_TRACK_PROFILE",
    paymentLinkEnv: "NEXT_PUBLIC_STRIPE_LINK_FAST_TRACK_PROFILE",
  },
] as const;

export type VerificationPlanId = (typeof verificationPlans)[number]["id"];
export function getVerificationPlan(id: unknown) {
  return verificationPlans.find((plan) => plan.id === id);
}

/** Fixed 30-day one-time native sponsor slot (no auto-renew; max 2 slots site-wide). */
export const sponsorPlans = [
  {
    id: "featured-sponsor-30d",
    slot: "featured",
    name: "Featured Sponsor Slot · 30 days",
    nameZh: "全站精选赞助位 · 30 天（限 2 席）",
    amount: 14900,
    foundingAmount: 14900,
    mode: "payment",
    interval: "30-day" as const,
    env: "STRIPE_PRICE_FEATURED_SPONSOR_30D",
    paymentLinkEnv: "NEXT_PUBLIC_STRIPE_LINK_FEATURED_SPONSOR_30D",
  },
] as const;

export type SponsorPlanId = (typeof sponsorPlans)[number]["id"];
export function getSponsorPlan(id: unknown) {
  return sponsorPlans.find((plan) => plan.id === id);
}
