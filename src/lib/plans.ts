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

/** Expedited vendor verification & official setup profile (editorial firewall enforced). */
export const verificationPlans = [
  {
    id: "verified-express",
    name: "Verified Express Setup",
    nameZh: "48 小时加急核验与官方配置",
    amount: 14900,
    mode: "payment",
    interval: null,
    env: "STRIPE_PRICE_VERIFIED_EXPRESS",
    paymentLinkEnv: "NEXT_PUBLIC_STRIPE_LINK_VERIFIED_EXPRESS",
  },
  {
    id: "verified-annual",
    name: "Verified Maintenance Pass",
    nameZh: "年度核验维护通行证",
    amount: 29900,
    mode: "payment",
    interval: null,
    env: "STRIPE_PRICE_VERIFIED_ANNUAL",
    paymentLinkEnv: "NEXT_PUBLIC_STRIPE_LINK_VERIFIED_ANNUAL",
  },
] as const;

export type VerificationPlanId = (typeof verificationPlans)[number]["id"];
export function getVerificationPlan(id: unknown) {
  return verificationPlans.find((plan) => plan.id === id);
}

/** Fixed 30-day one-time native sponsor passes (no auto-renew; Founding-3 launch pricing). */
export const sponsorPlans = [
  {
    id: "sponsor-category-30d",
    slot: "category",
    name: "Category Hub Spotlight · 30 days",
    nameZh: "分类页精选位 · 30 天",
    amount: 24900,
    foundingAmount: 17900,
    mode: "payment",
    interval: "30-day" as const,
    env: "STRIPE_PRICE_SPONSOR_CATEGORY_30D",
    paymentLinkEnv: "NEXT_PUBLIC_STRIPE_LINK_SPONSOR_CATEGORY",
  },
  {
    id: "sponsor-homepage-30d",
    slot: "homepage",
    name: "Homepage Featured Slot · 30 days",
    nameZh: "首页精选/热门第 2 位 · 30 天",
    amount: 49900,
    foundingAmount: 34900,
    mode: "payment",
    interval: "30-day" as const,
    env: "STRIPE_PRICE_SPONSOR_HOMEPAGE_30D",
    paymentLinkEnv: "NEXT_PUBLIC_STRIPE_LINK_SPONSOR_HOMEPAGE",
  },
  {
    id: "sponsor-takeover-30d",
    slot: "takeover",
    name: "Launch Takeover Bundle · 30 days",
    nameZh: "新品发布全站组合 · 30 天",
    amount: 79900,
    foundingAmount: 59900,
    mode: "payment",
    interval: "30-day" as const,
    env: "STRIPE_PRICE_SPONSOR_TAKEOVER_30D",
    paymentLinkEnv: "NEXT_PUBLIC_STRIPE_LINK_SPONSOR_TAKEOVER",
  },
] as const;

export type SponsorPlanId = (typeof sponsorPlans)[number]["id"];
export function getSponsorPlan(id: unknown) {
  return sponsorPlans.find((plan) => plan.id === id);
}
