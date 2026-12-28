/**
 * FrameStack commercial SKU catalog (one-time payments, zero auto-renew dispute risk,
 * <5 min automated delivery SLA on Launch/Express SKUs, 100% refund if ineligible).
 *
 * Shared contract with `POST /api/orders/prepare` and `POST /api/checkout`:
 * - Exact `PlanId` union covers all 8 commercial SKUs + backward-compatible `fast-track-profile`
 *   alias (maps to `launch-geo-pack` at $49) + 2 Developer Dataset SKUs.
 * - Optional `paymentLinkEnv` lets static Stripe Payment Links serve as a zero-dead-end fallback.
 */

export type PlanId =
  | "instant-skip"
  | "express-dofollow"
  | "launch-geo-pack"
  | "fast-track-profile"
  | "category-sponsor-30d"
  | "featured-sponsor-30d"
  | "launch-surge-bundle"
  | "quarterly-pass"
  | "agency-5-pack"
  | "dataset-pro"
  | "dataset-annual";

export type PlanGroup = "launch" | "sponsor" | "bundle" | "dataset";
export type PlanInterval = "30-day" | "90-day" | "year" | null;

export interface CommercialPlan {
  readonly id: PlanId;
  readonly group: PlanGroup;
  readonly slot?: string;
  readonly name: string;
  readonly nameZh: string;
  readonly shortName: string;
  readonly shortNameZh: string;
  readonly tagline: string;
  readonly taglineZh: string;
  readonly badge?: string;
  readonly badgeZh?: string;
  /** Standard one-time price in USD cents. */
  readonly amount: number;
  /** Crossed-out anchor / stacked value in USD cents for value-stack display. */
  readonly anchorAmount?: number;
  /** Founding/compatibility price accepted by legacy Stripe price validator. */
  readonly foundingAmount?: number;
  /** Post-submit OTO or founder-claim discounted price in USD cents. */
  readonly otoAmount?: number;
  readonly mode: "payment";
  readonly interval: PlanInterval;
  readonly env: string;
  readonly otoEnv?: string;
  readonly paymentLinkEnv: string;
  readonly otoPaymentLinkEnv?: string;
  readonly highlighted?: boolean;
  readonly aliasOf?: PlanId;
  readonly highlights: readonly string[];
  readonly highlightsZh: readonly string[];
  readonly guarantee: string;
  readonly guaranteeZh: string;
}

/** Developer Dataset SKUs (served on /data and /zh/data). Kept as `plans` for backward compatibility. */
export const plans = [
  {
    id: "dataset-pro",
    group: "dataset",
    name: "Pro Dataset & Local MCP",
    nameZh: "Pro 数据集与本地 MCP",
    shortName: "Dataset Pro",
    shortNameZh: "Pro 数据集",
    tagline: "Normalized tools.json & CSV with verbatim vendor receipts + local framestack-mcp stdio pack.",
    taglineZh: "含完整官网原文证据的标准化 tools.json/CSV 与本地 framestack-mcp (stdio) 包。",
    badge: "Most popular · One-time",
    badgeZh: "推荐 · 一次性买断",
    amount: 4900,
    anchorAmount: 7900,
    mode: "payment",
    interval: null,
    env: "STRIPE_PRICE_DATASET_PRO",
    paymentLinkEnv: "NEXT_PUBLIC_STRIPE_LINK_DATASET_PRO",
    highlighted: true,
    highlights: [
      "Normalized tools.json & tools.csv with every verbatim vendor evidence receipt",
      "Ready-to-run local framestack-mcp (stdio) server for Claude Code, Cursor & Codex",
      "Zero rate limits, zero recurring billing, complete JSON schema docs",
    ],
    highlightsZh: [
      "完整标准化 tools.json 与 tools.csv（含全部官网原文证据片段）",
      "开箱即用的本地 framestack-mcp (stdio) 包，直连 Claude Code / Cursor / Codex",
      "无 API 限流、无自动续费、附完整 Schema 文档",
    ],
    guarantee: "One-time purchase, no renewal; 7-day schema-match refund.",
    guaranteeZh: "一次性买断，无自动续费；7 天 Schema 不符全额退款。",
  },
  {
    id: "dataset-annual",
    group: "dataset",
    name: "Team Annual Drops",
    nameZh: "团队年度更新包",
    shortName: "Team Annual",
    shortNameZh: "团队年度包",
    tagline: "Current Pro Dataset + 4 quarterly verified snapshots & structured diff changelogs.",
    taglineZh: "含当前完整 Pro 数据集 + 未来 4 次季度核验快照与变更 Diff 日志。",
    badge: "Annual pass · No auto-renew",
    badgeZh: "年度通行证 · 不自动续费",
    amount: 12900,
    anchorAmount: 19600,
    mode: "payment",
    interval: "year",
    env: "STRIPE_PRICE_DATASET_ANNUAL",
    paymentLinkEnv: "NEXT_PUBLIC_STRIPE_LINK_DATASET_ANNUAL",
    highlights: [
      "Includes current Pro Dataset & local framestack-mcp stdio pack",
      "4 quarterly verified catalog drops + structured field diff logs",
      "Internal commercial team license (zero auto-renew)",
    ],
    highlightsZh: [
      "包含当前完整 Pro 数据集与本地 framestack-mcp 包",
      "含未来 4 次季度核验快照与字段变更 Diff 日志",
      "团队内部研发与选型商业许可（绝不自动续费）",
    ],
    guarantee: "One-time annual pass; never auto-renews.",
    guaranteeZh: "单次年度付费，绝不自动扣款续订。",
  },
] as const satisfies readonly CommercialPlan[];

export const datasetPlans = plans;

/** Self-serve Launch, Permanent Dofollow & AI GEO packs (<5 min automated publish SLA). */
export const launchPlans = [
  {
    id: "instant-skip",
    group: "launch",
    name: "Instant Skip-Queue & Dofollow",
    nameZh: "5 分钟插队上线 + 永久 Dofollow",
    shortName: "Instant Skip-Queue",
    shortNameZh: "5 分钟插队上线",
    tagline: "Skip the 2–3 week free queue: <5 min automated English listing, 1 permanent dofollow backlink (rel=\"noopener\"), and instant IndexNow ping.",
    taglineZh: "跳过 2–3 周免费排队：5 分钟内自动审核上线基础英文卡片、1 条永久 dofollow 外链（rel=\"noopener\"）与 IndexNow 秒推。",
    badge: "$9 · Skip the Queue",
    badgeZh: "$9 · 5 分钟极速插队",
    amount: 900,
    anchorAmount: 1900,
    mode: "payment",
    interval: null,
    env: "STRIPE_PRICE_INSTANT_SKIP",
    paymentLinkEnv: "NEXT_PUBLIC_STRIPE_LINK_INSTANT_SKIP",
    highlights: [
      "Skip the 2–3 week free batch queue (<5 min automated publish & verification)",
      "1 permanent dofollow backlink (rel=\"noopener\") replacing rel=\"nofollow ugc\"",
      "Standard English tool card with verified official-page receipts",
      "Instant IndexNow search engine ping (upgrade anytime to Ad-Free or 22-Language GEO)",
    ],
    highlightsZh: [
      "跳过 2–3 周免费批次审核队列（5 分钟内自动化核验并上线）",
      "1 条永久高权重 dofollow 外链（rel=\"noopener\"），替换基础 nofollow 标记",
      "标准英文核验详情页，完整展示官网原文证据",
      "IndexNow 搜索引擎秒推（后续随时可升级零广告或 22 语种 GEO 包）",
    ],
    guarantee: "100% refund within 3 business days if tool is ineligible. One-time $9, zero auto-renew.",
    guaranteeZh: "不符合视频/Agent 收录标准 3 个工作日内 100% 原路退款；一次性 $9 无续费。",
  },
  {
    id: "express-dofollow",
    group: "launch",
    name: "Express Dofollow & Ad-Free",
    nameZh: "极速永久 Dofollow + 无广告主页",
    shortName: "Express Dofollow",
    shortNameZh: "极速 Dofollow",
    tagline: "Instant <5 min upgrade to permanent dofollow backlink + clean Ad-Free tool profile forever.",
    taglineZh: "5 分钟自助升级永久高权重 dofollow 外链与永久无广告工具详情页。",
    badge: "<5 min · Founder Claim",
    badgeZh: "5 分钟自助 · 认领升级",
    amount: 2900,
    anchorAmount: 4900,
    otoAmount: 1900,
    mode: "payment",
    interval: null,
    env: "STRIPE_PRICE_EXPRESS_DOFOLLOW",
    otoEnv: "STRIPE_PRICE_EXPRESS_DOFOLLOW_OTO",
    paymentLinkEnv: "NEXT_PUBLIC_STRIPE_LINK_EXPRESS_DOFOLLOW",
    otoPaymentLinkEnv: "NEXT_PUBLIC_STRIPE_LINK_EXPRESS_DOFOLLOW_OTO",
    highlights: [
      "Automated <5 min publish or existing-profile upgrade (skip the 2–3 week queue)",
      "Permanent dofollow backlink (rel=\"noopener\") replacing rel=\"nofollow ugc\"",
      "Ad-Free profile forever — zero display ads or competitor sponsor cards on your page",
      "Verified embeddable badge + instant IndexNow search ping",
    ],
    highlightsZh: [
      "5 分钟内自动化上线或认领升级（跳过 2–3 周免费审核队列）",
      "永久高权重 dofollow 外链（rel=\"noopener\"），替换基础 nofollow 标记",
      "工具详情页永久零广告 — 不展示第三方广告位或竞品赞助卡片",
      "含核验徽章与 IndexNow 搜索引擎秒推",
    ],
    guarantee: "100% refund within 3 business days if tool is ineligible. One-time, zero auto-renew.",
    guaranteeZh: "不符合视频/Agent 收录标准 3 个工作日内 100% 原路退款；一次性无续费。",
  },
  {
    id: "launch-geo-pack",
    group: "launch",
    name: "Launch & GEO Pack",
    nameZh: "极速收录 + SEO/GEO 全球增长包",
    shortName: "Launch & GEO Pack",
    shortNameZh: "Launch & GEO 包",
    tagline: "Our flagship $49 launch pack: <5 min live publish, permanent dofollow, bilingual EN+ZH rich card, MCP & llms.txt GEO citation, and Ad-Free profile.",
    taglineZh: "旗舰 $49 增长包：5 分钟极速上线、永久 dofollow、中英双语富媒体详情页、MCP 与 llms.txt AI 搜索引用及永久零广告主页。",
    badge: "Most Popular · <5 min Delivery",
    badgeZh: "最受欢迎 · 5 分钟极速交付",
    amount: 4900,
    anchorAmount: 7900,
    otoAmount: 3900,
    mode: "payment",
    interval: null,
    env: "STRIPE_PRICE_LAUNCH_GEO_PACK",
    otoEnv: "STRIPE_PRICE_LAUNCH_GEO_PACK_OTO",
    paymentLinkEnv: "NEXT_PUBLIC_STRIPE_LINK_LAUNCH_GEO_PACK",
    otoPaymentLinkEnv: "NEXT_PUBLIC_STRIPE_LINK_LAUNCH_GEO_PACK_OTO",
    highlighted: true,
    highlights: [
      "<5 min automated publish & verification SLA (vs. monthly free queue)",
      "Permanent dofollow backlink + Ad-Free tool profile forever (no rival ads)",
      "Bilingual EN + ZH rich profile (embedded official demo + copyable MCP/CLI setup block)",
      "Priority llms.txt & framestack-mcp GEO citation for ChatGPT / Claude / Perplexity discovery",
      "Priority A vs B comparison coverage + 22-language global reach roadmap inclusion",
      "1 free spec refresh within 12 months + IndexNow instant ping",
    ],
    highlightsZh: [
      "5 分钟内自动化审核与极速上线（告别按月排队）",
      "永久 dofollow 外链 + 工具详情页永久零广告（屏蔽竞品赞助与展示广告）",
      "中英双语富媒体详情页（嵌入官方视频演示 + 一键复制 MCP/CLI 配置块）",
      "优先写入 llms.txt 与 framestack-mcp，加速被 ChatGPT / Claude / Perplexity 引用",
      "优先纳入 A vs B 对比页与 22 语种全球本地化分发路线图",
      "含 12 个月内 1 次免费规格更新 + IndexNow 搜索引擎秒推",
    ],
    guarantee: "100% full refund if ineligible or automated delivery fails. One-time payment, zero auto-renew.",
    guaranteeZh: "不符合准入或未能按约上线 100% 全额退款；一次性付费，绝不自动续费。",
  },
] as const satisfies readonly CommercialPlan[];

/** Backward-compatible alias for `launch-geo-pack` ($49) so existing links, webhooks & tests never break. */
export const fastTrackAliasPlan = {
  ...launchPlans[2],
  id: "fast-track-profile" as const,
  aliasOf: "launch-geo-pack" as const,
  name: "Fast-Track & Rich SEO/GEO Profile",
  nameZh: "48 小时快速收录 + 高权重详情包",
  env: "STRIPE_PRICE_FAST_TRACK_PROFILE",
  paymentLinkEnv: "NEXT_PUBLIC_STRIPE_LINK_FAST_TRACK_PROFILE",
} as const satisfies CommercialPlan;

export const verificationPlans = [
  fastTrackAliasPlan,
  ...launchPlans,
] as const satisfies readonly CommercialPlan[];

export type VerificationPlanId = (typeof verificationPlans)[number]["id"];

/** High-intent native Sponsorship Slots (one-time fixed 30-day passes, zero auto-renew). */
export const sponsorPlans = [
  {
    id: "featured-sponsor-30d",
    group: "sponsor",
    slot: "featured",
    name: "Featured Sponsor Slot · 30 days",
    nameZh: "全站精选赞助位 · 30 天（限 2 席）",
    shortName: "Featured Sponsor 30d",
    shortNameZh: "全站精选赞助 · 30 天",
    tagline: "Pinned slot #1/#2 in Homepage Hero Carousel + Featured row + 1 Category Hub + /alternatives + Directory rail. Strictly capped at 2 slots sitewide.",
    taglineZh: "锁定首页电视级巨幅轮播第 1/2 席 + 首页精选行 + 1 个目标分类页 + 替代方案页 + 目录侧栏。全站严格限 2 席。",
    badge: "Flagship · Max 2 Sitewide",
    badgeZh: "旗舰席位 · 全站限 2 席",
    amount: 19900,
    anchorAmount: 29900,
    foundingAmount: 19900,
    mode: "payment",
    interval: "30-day" as const,
    env: "STRIPE_PRICE_FEATURED_SPONSOR_30D",
    paymentLinkEnv: "NEXT_PUBLIC_STRIPE_LINK_FEATURED_SPONSOR_30D",
    highlighted: true,
    highlights: [
      "Pinned paid position (slot 0 or 1) in Homepage 5-slide Hero Spotlight Carousel",
      "Homepage Featured Row + Sticky Directory Sidebar + 1 target Category Hub + matching /alternatives",
      "Clearly labeled Sponsored card (rel=\"sponsored noopener\") with optional copyable promo code",
      "Strictly capped at 2 site-wide sponsors — zero 20-banner carousel dilution",
      "Fixed 30-day one-time pass, zero auto-renew; #1 organic rank is never sold",
    ],
    highlightsZh: [
      "严格锁定首页 5 档电视广告级轮播第 1 或第 2 席（绝不随机洗牌掉队）",
      "同步覆盖首页精选行 + 目录页悬浮侧栏 + 1 个核心分类页 + 对应替代方案页",
      "原生暗色 Sponsored 卡片（rel=\"sponsored noopener\"），支持一键复制专属优惠码",
      "全站严格限 2 席，拒绝多广告轮播稀释曝光",
      "固定 30 天一次性买断，不自动续费；自然排序与官网证据保持完全独立",
    ],
    guarantee: "Creative reviewed pre-launch; 100% refund if rejected before going live, pro-rated refund for any unserved days.",
    guaranteeZh: "上线前人工核验素材；未上线前取消或未过审 100% 全额退款，未展示天数按日折退。",
  },
  {
    id: "category-sponsor-30d",
    group: "sponsor",
    slot: "category",
    name: "Category Hub Sponsor · 30 days",
    nameZh: "垂直分类独占赞助 · 30 天",
    shortName: "Category Sponsor 30d",
    shortNameZh: "分类独占赞助 · 30 天",
    tagline: "Own the single exclusive top Sponsored banner on 1 Category Hub + its matching /compare & /alternatives pages for 30 days.",
    taglineZh: "独占 1 个垂直分类页顶部赞助横幅，并覆盖对应 A vs B 对比页与替代方案页，为期 30 天。",
    badge: "1 Exclusive Slot / Hub",
    badgeZh: "每分类仅 1 独占席位",
    amount: 8900,
    anchorAmount: 12900,
    foundingAmount: 8900,
    mode: "payment",
    interval: "30-day" as const,
    env: "STRIPE_PRICE_CATEGORY_SPONSOR_30D",
    paymentLinkEnv: "NEXT_PUBLIC_STRIPE_LINK_CATEGORY_SPONSOR_30D",
    highlights: [
      "Exclusive #1 Sponsored banner above the comparison table on your chosen Category Hub",
      "Sponsored 3rd-option placement on matching /compare/* and /alternatives/* pages",
      "Optional copyable partner promo code pill + click attribution",
      "Fixed 30-day one-time pass — zero auto-renew, zero third-party display ads on your hub",
    ],
    highlightsZh: [
      "独占目标分类页对比表上方唯一顶部 Sponsored 横幅（屏蔽该分类页 AdSense）",
      "同步露出在同分类 A vs B 对比页与竞品替代方案页",
      "支持专属可复制优惠码标签与点击归因统计",
      "固定 30 天一次性买断，绝不自动续费",
    ],
    guarantee: "100% pre-launch refund if creative is not approved; pro-rated refund for any unserved calendar days.",
    guaranteeZh: "上线前审核不通过 100% 原路退款；未展示天数按日折算退款。",
  },
] as const satisfies readonly CommercialPlan[];

export type SponsorPlanId = (typeof sponsorPlans)[number]["id"];

/** High-Value Launch Bundles, Quarterly Pass & Agency Packs. */
export const bundlePlans = [
  {
    id: "launch-surge-bundle",
    group: "bundle",
    slot: "surge",
    name: "Launch Surge Bundle",
    nameZh: "新品爆发全案包（省 $137）",
    shortName: "Launch Surge",
    shortNameZh: "新品爆发全案",
    tagline: "Everything to dominate launch month: Launch & GEO Pack ($49) + Featured Sponsor 30d ($199) + Category Sponsor 30d ($89) + 7d Top Ribbon ($99 value).",
    taglineZh: "新品发布月全站霸屏组合：Launch & GEO 包 ($49) + 30 天全站精选 ($199) + 30 天分类独占 ($89) + 7 天全站顶栏 ($99 价值)。",
    badge: "Best Value · $436 Stacked Value",
    badgeZh: "超值旗舰 · 总价值 $436",
    amount: 29900,
    anchorAmount: 43600,
    foundingAmount: 29900,
    mode: "payment",
    interval: "30-day" as const,
    env: "STRIPE_PRICE_LAUNCH_SURGE_BUNDLE",
    paymentLinkEnv: "NEXT_PUBLIC_STRIPE_LINK_LAUNCH_SURGE_BUNDLE",
    highlighted: true,
    highlights: [
      "Includes Launch & GEO Pack ($49 value): <5 min publish, permanent dofollow, bilingual rich card, MCP/llms.txt GEO & Ad-Free forever",
      "Includes 30d Featured Sponsor ($199 value): Pinned Homepage Hero Carousel + Featured Row + Directory Rail",
      "Includes 30d Category Sponsor ($89 value): Exclusive top banner on your target Category Hub + /compare & /alternatives",
      "BONUS: 7-day Global Top Announcement Ribbon Takeover ($99 value) across EN + ZH",
    ],
    highlightsZh: [
      "含 Launch & GEO 增长包（价值 $49）：5 分钟极速上线、永久 dofollow、双语富媒体页、MCP/GEO 与永久零广告",
      "含 30 天全站精选赞助（价值 $199）：锁定首页巨幅轮播 + 首页精选行 + 目录悬浮侧栏",
      "含 30 天分类独占赞助（价值 $89）：独占核心分类页顶部横幅 + 对比/替代方案页露出",
      "加赠：7 天全站顶部公告栏霸屏（价值 $99），覆盖英文与中文全站",
    ],
    guarantee: "Saves $137 vs buying separately. One-time payment, zero auto-renew, 100% pre-launch refund guarantee.",
    guaranteeZh: "比单项购买立省 $137。一次性买断不自动续费，未过审上线 100% 全额退款。",
  },
  {
    id: "quarterly-pass",
    group: "bundle",
    slot: "quarterly",
    name: "Quarterly Sponsor Pass · 90 days",
    nameZh: "季度全站精选通行证 · 90 天",
    shortName: "Quarterly Pass 90d",
    shortNameZh: "季度通行证 · 90 天",
    tagline: "Lock 1 of only 2 sitewide Featured Sponsor slots for 90 straight days — save $98 vs monthly with monthly creative/promo refreshes.",
    taglineZh: "连续 90 天锁定全站仅 2 席的精选赞助位，比单月立省 $98，并支持每月免费更新文案与优惠码。",
    badge: "Save $98 · 90 Days Locked",
    badgeZh: "立省 $98 · 锁定 90 天",
    amount: 49900,
    anchorAmount: 59700,
    foundingAmount: 49900,
    mode: "payment",
    interval: "90-day" as const,
    env: "STRIPE_PRICE_QUARTERLY_PASS",
    paymentLinkEnv: "NEXT_PUBLIC_STRIPE_LINK_QUARTERLY_PASS",
    highlights: [
      "90 consecutive days of Featured Sponsor placement (Pinned Carousel + Featured + Hub + /alternatives)",
      "Rate-locked against future traffic pricing increases (max 2 site-wide cap)",
      "Monthly creative, headline, and promo-code refresh included",
      "One-time 90-day pass with automatic Stripe PDF invoice — zero auto-renew",
    ],
    highlightsZh: [
      "连续 90 天锁定全站精选赞助（首页巨幅轮播 + 精选行 + 分类页 + 替代方案页）",
      "锁定当前费率，免受后续流量涨价影响（全站限 2 席）",
      "含每月 1 次免费素材、标语与优惠码更新",
      "单次 90 天买断，自动开具 Stripe PDF 收据，绝不自动续费",
    ],
    guarantee: "100% pre-launch refund; pro-rated refund for any unserved calendar days.",
    guaranteeZh: "上线前未通过 100% 全额退款；未展示天数按日折退。",
  },
  {
    id: "agency-5-pack",
    group: "bundle",
    slot: "agency",
    name: "Agency / Studio 5-Pack",
    nameZh: "代理商 / 工作室 5 席组合包",
    shortName: "Agency 5-Pack",
    shortNameZh: "工作室 5 席包",
    tagline: "5 transferable Launch & GEO Pack credits ($35.80/tool) for AI studios, launch agencies, and multi-tool makers. Credits never expire.",
    taglineZh: "5 个可转让 Launch & GEO 极速收录额度（折合 $35.8/款），适合 AI 工作室、发品代运营与多产品团队，永久有效。",
    badge: "5× Credits · $35.80 / tool",
    badgeZh: "5 席额度 · 折合 $35.8/款",
    amount: 17900,
    anchorAmount: 24500,
    foundingAmount: 17900,
    mode: "payment",
    interval: null,
    env: "STRIPE_PRICE_AGENCY_5_PACK",
    paymentLinkEnv: "NEXT_PUBLIC_STRIPE_LINK_AGENCY_5_PACK",
    highlights: [
      "5× full Launch & GEO Pack credits ($245 value — save $66)",
      "Each tool gets <5 min publish, permanent dofollow, bilingual EN+ZH card, MCP/llms.txt GEO & Ad-Free forever",
      "Use across client tools or your own product portfolio anytime — credits never expire",
      "Single Stripe PDF invoice for effortless agency accounting",
    ],
    highlightsZh: [
      "5 次完整 Launch & GEO 增长包额度（总价值 $245，立省 $66）",
      "每款工具均享 5 分钟上线、永久 dofollow、双语富媒体详情页、MCP/GEO 与永久零广告",
      "可随时用于旗下多款产品或代运营客户工具，额度永久不过期",
      "单张 Stripe 发票，便于工作室与企业报销对账",
    ],
    guarantee: "Unused credits refunded pro-rata within 30 days; ineligible client tools never consume a credit.",
    guaranteeZh: "不符合收录标准的客户工具不扣减额度；未使用额度 30 天内可按比例退款。",
  },
] as const satisfies readonly CommercialPlan[];

export const allPlans: readonly CommercialPlan[] = [
  ...launchPlans,
  fastTrackAliasPlan,
  ...sponsorPlans,
  ...bundlePlans,
  ...datasetPlans,
];

export const PLANS = allPlans;

const byId = new Map<string, CommercialPlan>(allPlans.map((plan) => [plan.id, plan]));

export function isPlanId(id: unknown): id is PlanId {
  return typeof id === "string" && byId.has(id);
}

export function resolveCanonicalPlanId(id: PlanId): PlanId {
  return id === "fast-track-profile" ? "launch-geo-pack" : id;
}

export function getPlan(id: unknown): CommercialPlan | undefined {
  return typeof id === "string" ? byId.get(id) : undefined;
}

export function getVerificationPlan(id: unknown) {
  return verificationPlans.find((plan) => plan.id === id);
}

export function getSponsorPlan(id: unknown) {
  return [...sponsorPlans, ...bundlePlans].find((plan) => plan.id === id);
}

export function formatUsd(cents: number): string {
  return `$${cents % 100 === 0 ? cents / 100 : (cents / 100).toFixed(2)}`;
}

/**
 * Dynamic offer price range derived directly from active commercial plans so metadata
 * and marketing copy never drift when pricing changes (e.g. "$9–$499").
 */
export function formatOfferRange(
  scope: "sponsor-page" | "launch" | "sponsor" | "dataset" | "all" = "sponsor-page",
): string {
  const pool: readonly CommercialPlan[] =
    scope === "launch"
      ? launchPlans
      : scope === "sponsor"
        ? sponsorPlans
        : scope === "dataset"
          ? datasetPlans
          : scope === "all"
            ? [...launchPlans, ...sponsorPlans, ...bundlePlans, ...datasetPlans]
            : [...launchPlans, ...sponsorPlans, ...bundlePlans];

  const amounts = pool.map((p) => p.amount).filter((n) => Number.isFinite(n) && n > 0);
  if (amounts.length === 0) return "$9–$499";
  const min = Math.min(...amounts);
  const max = Math.max(...amounts);
  return min === max ? formatUsd(min) : `${formatUsd(min)}–${formatUsd(max)}`;
}
