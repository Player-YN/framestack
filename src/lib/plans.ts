export const plans = [
  { id: "monthly", name: "Monthly", nameZh: "月付", amount: 2900, mode: "subscription", interval: "month", env: "STRIPE_PRICE_MONTHLY" },
  { id: "annual", name: "Annual", nameZh: "年付", amount: 29000, mode: "subscription", interval: "year", env: "STRIPE_PRICE_ANNUAL" },
  { id: "lifetime", name: "Lifetime", nameZh: "终身", amount: 59900, mode: "payment", interval: null, env: "STRIPE_PRICE_LIFETIME" },
] as const;
export type PlanId = (typeof plans)[number]["id"];
export function getPlan(id: unknown) {
  return plans.find(plan => plan.id === id);
}

/* Sponsor placements (vendor-facing). Kept separate from agent plans so they never grant API entitlements. */
export const sponsorPlans = [
  { id: "sponsor-carousel-week", slot: "carousel", name: "Homepage carousel · weekly", nameZh: "首页轮播 · 周租", amount: 5900, mode: "subscription", interval: "week", env: "STRIPE_PRICE_SPONSOR_CAROUSEL_WEEK" },
  { id: "sponsor-carousel-month", slot: "carousel", name: "Homepage carousel · monthly", nameZh: "首页轮播 · 月租", amount: 17900, mode: "subscription", interval: "month", env: "STRIPE_PRICE_SPONSOR_CAROUSEL_MONTH" },
  { id: "sponsor-trending2-week", slot: "trending-2", name: "Trending #2 · weekly", nameZh: "Trending 第 2 位 · 周租", amount: 9900, mode: "subscription", interval: "week", env: "STRIPE_PRICE_SPONSOR_TRENDING2_WEEK" },
  { id: "sponsor-trending2-month", slot: "trending-2", name: "Trending #2 · monthly", nameZh: "Trending 第 2 位 · 月租", amount: 29900, mode: "subscription", interval: "month", env: "STRIPE_PRICE_SPONSOR_TRENDING2_MONTH" },
  { id: "sponsor-trending3-week", slot: "trending-3", name: "Trending #3 · weekly", nameZh: "Trending 第 3 位 · 周租", amount: 6900, mode: "subscription", interval: "week", env: "STRIPE_PRICE_SPONSOR_TRENDING3_WEEK" },
  { id: "sponsor-trending3-month", slot: "trending-3", name: "Trending #3 · monthly", nameZh: "Trending 第 3 位 · 月租", amount: 19900, mode: "subscription", interval: "month", env: "STRIPE_PRICE_SPONSOR_TRENDING3_MONTH" },
  { id: "sponsor-bundle-month", slot: "bundle", name: "Bundle: carousel + Trending #2 + #3 · monthly", nameZh: "套餐：轮播 + Trending 第 2、3 位 · 月租", amount: 32900, mode: "subscription", interval: "month", env: "STRIPE_PRICE_SPONSOR_BUNDLE_MONTH" },
] as const;
export type SponsorPlanId = (typeof sponsorPlans)[number]["id"];
export function getSponsorPlan(id: unknown) {
  return sponsorPlans.find(plan => plan.id === id);
}
