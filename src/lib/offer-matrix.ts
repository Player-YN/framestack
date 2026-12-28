import type { PlanId } from "@/lib/plans";
import type { Locale } from "@/lib/types";

/**
 * Single source of truth for FrameStack's 100M Offer value matrix,
 * shared across `/checkout`, `/sponsor`, and `/submit`.
 *
 * Truthfulness rules:
 * - Zero fake scarcity, zero fake countdowns, zero fabricated bonus dollar tags.
 * - Real verified FrameStack metrics only (42,813 monthly PV, 225 tools, 116 MCP servers, 22 locales, 11 hubs).
 * - All 11 Stripe PlanIds & prices stay owned by `src/lib/plans.ts`.
 */

export type OfferTierKey =
  | "free"
  | "instant-skip"
  | "express-dofollow"
  | "launch-geo-pack"
  | "category-sponsor-30d"
  | "featured-sponsor-30d"
  | "launch-surge-bundle"
  | "quarterly-pass"
  | "agency-5-pack";

export type OfferBandId = "speed-seo" | "brand-protection" | "geo-ai" | "visibility";

export type OfferBenefitId =
  | "auto-publish"
  | "dofollow-link"
  | "ad-free"
  | "no-rival-ads"
  | "multilingual"
  | "rich-media"
  | "geo-sync"
  | "compare-inclusion"
  | "waterfall-pin"
  | "hero-banner";

export type OfferBonusId =
  | "verified-badge"
  | "ai-citation-pack"
  | "rival-comparison"
  | "spec-refresh"
  | "telemetry-invoice";

export type EntitlementStatus = "included" | "missing" | "limited";

export interface OfferBand {
  readonly id: OfferBandId;
  readonly label: string;
  readonly labelZh: string;
}

export interface OfferBenefit {
  readonly id: OfferBenefitId;
  readonly band: OfferBandId;
  readonly label: string;
  readonly labelZh: string;
  readonly sub?: string;
  readonly subZh?: string;
}

export interface OfferBonus {
  readonly id: OfferBonusId;
  readonly label: string;
  readonly labelZh: string;
  readonly detail: string;
  readonly detailZh: string;
}

export interface EntitlementCell {
  readonly status: EntitlementStatus;
  readonly note?: string;
  readonly noteZh?: string;
}

export interface PlanEntitlementSpec {
  readonly key: OfferTierKey;
  readonly sku?: PlanId;
  readonly shortLabel: string;
  readonly shortLabelZh: string;
  readonly name: string;
  readonly nameZh: string;
  readonly headline: string;
  readonly headlineZh: string;
  readonly priceCents: number;
  readonly otoCents?: number;
  readonly intervalLabel: string;
  readonly intervalLabelZh: string;
  readonly badge?: string;
  readonly badgeZh?: string;
  readonly popular?: boolean;
  readonly ctaLabel: string;
  readonly ctaLabelZh: string;
  readonly perks: Readonly<Record<OfferBenefitId, EntitlementCell>>;
  readonly bonuses: readonly OfferBonusId[];
  readonly creditsLabel?: string;
  readonly creditsLabelZh?: string;
  /** Strictly arithmetic comparison note vs buying included existing SKUs separately (never fake). */
  readonly mathAnchor?: string;
  readonly mathAnchorZh?: string;
}

export const REAL_PROOF_METRICS = [
  { value: "42,813", label: "Monthly PV", labelZh: "月页面浏览" },
  { value: "225", label: "Verified tools", labelZh: "已核验工具" },
  { value: "116", label: "MCP servers", labelZh: "MCP 工具" },
  { value: "22", label: "Locales", labelZh: "覆盖语种" },
] as const;

export const OFFER_BANDS: readonly OfferBand[] = [
  { id: "speed-seo", label: "Speed & SEO Authority", labelZh: "极速上线与 SEO 权重" },
  { id: "brand-protection", label: "Brand Protection", labelZh: "品牌保护与零干扰" },
  { id: "geo-ai", label: "Global & AI Search (GEO)", labelZh: "全球多语种与 AI 搜索引用" },
  { id: "visibility", label: "Homepage & Waterfall Visibility", labelZh: "首页与瀑布流高曝光席位" },
] as const;

export const OFFER_BENEFITS: readonly OfferBenefit[] = [
  {
    id: "auto-publish",
    band: "speed-seo",
    label: "<5 min automated publish",
    labelZh: "5 分钟自动化核验上线",
    sub: "Skip the 2–3 week free batch queue",
    subZh: "跳过 2–3 周免费批次排队",
  },
  {
    id: "dofollow-link",
    band: "speed-seo",
    label: 'Permanent dofollow backlink (rel="noopener")',
    labelZh: '永久 dofollow 外链（rel="noopener"）',
    sub: 'Replaces rel="nofollow ugc" permanently',
    subZh: '永久替换基础 rel="nofollow ugc"',
  },
  {
    id: "ad-free",
    band: "brand-protection",
    label: "Ad-Free profile forever (zero display ads)",
    labelZh: "工具详情页永久零广告（屏蔽展示广告）",
    sub: "Keep branded search visitors focused on you",
    subZh: "让搜品牌词进来的高意向用户专注看你",
  },
  {
    id: "no-rival-ads",
    band: "brand-protection",
    label: "Zero competitor sponsor banners on your page",
    labelZh: "屏蔽详情页内所有竞品赞助横幅",
    sub: "No rival promos intercepting your buyers",
    subZh: "杜绝竞品广告截流高意向访客",
  },
  {
    id: "multilingual",
    band: "geo-ai",
    label: "Bilingual EN + ZH + 22-locale reach roadmap",
    labelZh: "中英双语富档案 + 22 语种全球触达路线图",
    sub: "Indexed across global search markets",
    subZh: "面向全球开发者与创作者市场分发",
  },
  {
    id: "rich-media",
    band: "geo-ai",
    label: "Embedded video demo + copyable MCP/CLI setup block",
    labelZh: "嵌入官方视频演示 + 一键复制 MCP/CLI 配置块",
    sub: "Show live product workflow right on your card",
    subZh: "在详情页直展真实工作流与接入命令",
  },
  {
    id: "geo-sync",
    band: "geo-ai",
    label: "Priority llms.txt & framestack-mcp AI citation sync",
    labelZh: "优先同步 llms.txt 与 framestack-mcp AI 引用",
    sub: "Structured facts for ChatGPT, Claude & Perplexity",
    subZh: "供 ChatGPT / Claude / Perplexity 结构化引用",
  },
  {
    id: "compare-inclusion",
    band: "geo-ai",
    label: "Priority A vs B comparison & /best/* inclusion",
    labelZh: "优先纳入 A vs B 对比页与 /best/* 榜单",
    sub: "Capture active stack-selection searches",
    subZh: "切入高意向对比与选型搜索流量",
  },
  {
    id: "waterfall-pin",
    band: "visibility",
    label: "Ivory-Gold Sponsored Pin #1 in Waterfall + promo code",
    labelZh: "瀑布流象牙金置顶赞助位 #1 + 可复制专属优惠码",
    sub: 'Labeled "Sponsored" · rel="sponsored noopener"',
    subZh: '清晰标注「Sponsored」· rel="sponsored noopener"',
  },
  {
    id: "hero-banner",
    band: "visibility",
    label: "Pinned TV-Commercial Hero Banner #01 (30 days)",
    labelZh: "锁定首页电视级巨幅轮播第 1/2 席（30 天）",
    sub: "Strictly capped at 2 sitewide sponsors",
    subZh: "全站严格限 2 席，拒绝多广告轮播稀释",
  },
] as const;

export const OFFER_BONUSES: readonly OfferBonus[] = [
  {
    id: "verified-badge",
    label: "Verified Dark/Light SVG Badge",
    labelZh: "暗/亮双色核验 SVG 徽章",
    detail: "Live embed endpoint (/api/badge/[slug]) ready for your homepage or README.",
    detailZh: "直连 /api/badge/[slug]，可随时嵌入官网页脚或 GitHub README。",
  },
  {
    id: "ai-citation-pack",
    label: "AI Search & MCP Citation Pack",
    labelZh: "AI 搜索与 MCP 结构化引用包",
    detail: "Synced to llms.txt, llms-full.txt & framestack-mcp for agent discovery.",
    detailZh: "写入 llms.txt、llms-full.txt 与 framestack-mcp，方便 AI Agent 检索引用。",
  },
  {
    id: "rival-comparison",
    label: "Head-to-Head Rival Comparison Eligibility",
    labelZh: "竞品 A vs B 对比与榜单候选资格",
    detail: "Priority placement eligibility across /compare/* and /best/* collections.",
    detailZh: "优先纳入 /compare/* 对比页与 /best/* 精选合集。",
  },
  {
    id: "spec-refresh",
    label: "1× Free Spec, Demo or Promo Refresh (12 mo)",
    labelZh: "12 个月内 1 次免费规格/演示/优惠码更新",
    detail: "Ship a major update? We refresh your listing facts once free within a year.",
    detailZh: "产品发布大版本后，一年内可免费同步更新 1 次官方参数或演示视频。",
  },
  {
    id: "telemetry-invoice",
    label: "Founder Telemetry Access & Stripe PDF Invoice",
    labelZh: "创始人数据看板 (/dashboard) + Stripe PDF 发票",
    detail: "Track profile stats plus an automatic ExGrowth LLC PDF receipt for accounting.",
    detailZh: "查看基础档案数据，并由 ExGrowth LLC Stripe 自动开具正式 PDF 收据。",
  },
] as const;

export const GUARANTEE_PILLARS = [
  {
    id: "refund",
    title: "100% 3-Business-Day Eligibility Refund",
    titleZh: "3 个工作日 100% 退款保障",
    detail: "Ineligible tool or rejected pre-launch creative? Full refund, no hassle.",
    detailZh: "不符合准入标准或素材未过审，3 个工作日内全额原路退款。",
  },
  {
    id: "one-time",
    title: "One-Time Payment · Zero Auto-Renew",
    titleZh: "一次性买断 · 绝不自动续费",
    detail: "Single Stripe charge with PDF receipt. No surprise recurring billing.",
    detailZh: "单次 Stripe 扣费并附 PDF 发票，绝无隐藏周期续费。",
  },
  {
    id: "sla",
    title: "<5 Min Automated Live SLA",
    titleZh: "5 分钟自动化上线 SLA",
    detail: "Launch & Express SKUs trigger instant cloud verification after checkout.",
    detailZh: "Launch / Express / Skip 付款后立即触发云端核验与上线流水线。",
  },
  {
    id: "firewall",
    title: "Strict Editorial Firewall",
    titleZh: "严格编辑防火墙",
    detail: "Organic rank & official evidence checkmarks are never sold or altered.",
    detailZh: "绝不售卖自然排名或虚假核验勾号；赞助位均明确标注。",
  },
] as const;

const FREE_PERKS: Record<OfferBenefitId, EntitlementCell> = {
  "auto-publish": { status: "missing", note: "2–3 wk batch queue + badge", noteZh: "2–3 周批次审核 + 需挂徽章" },
  "dofollow-link": { status: "missing", note: 'rel="nofollow ugc"', noteZh: '仅 rel="nofollow ugc"' },
  "ad-free": { status: "missing", note: "Ad-supported page", noteZh: "含展示广告" },
  "no-rival-ads": { status: "missing", note: "May show hub sponsor", noteZh: "可能展示同分类赞助" },
  multilingual: { status: "missing", note: "EN card only", noteZh: "仅基础英文卡片" },
  "rich-media": { status: "missing", note: "Text summary only", noteZh: "仅纯文字摘要" },
  "geo-sync": { status: "missing", note: "Standard crawl", noteZh: "普通索引队列" },
  "compare-inclusion": { status: "missing", note: "Organic only", noteZh: "仅随自然队列" },
  "waterfall-pin": { status: "missing" },
  "hero-banner": { status: "missing" },
};

const INSTANT_SKIP_PERKS: Record<OfferBenefitId, EntitlementCell> = {
  ...FREE_PERKS,
  "auto-publish": { status: "included", note: "<5 min automated", noteZh: "<5 分钟极速上线" },
  "dofollow-link": { status: "included", note: 'Permanent rel="noopener"', noteZh: "永久 dofollow 外链" },
};

const EXPRESS_DOFOLLOW_PERKS: Record<OfferBenefitId, EntitlementCell> = {
  ...INSTANT_SKIP_PERKS,
  "ad-free": { status: "included", note: "Zero display ads forever", noteZh: "永久零展示广告" },
  "no-rival-ads": { status: "included", note: "Rival banners blocked", noteZh: "屏蔽竞品赞助拦截" },
};

const LAUNCH_GEO_PERKS: Record<OfferBenefitId, EntitlementCell> = {
  "auto-publish": { status: "included", note: "<5 min automated + IndexNow", noteZh: "<5 分钟上线 + 秒推" },
  "dofollow-link": { status: "included", note: 'Permanent rel="noopener"', noteZh: "永久 dofollow 外链" },
  "ad-free": { status: "included", note: "Zero display ads forever", noteZh: "永久零展示广告" },
  "no-rival-ads": { status: "included", note: "Rival banners blocked", noteZh: "屏蔽竞品赞助拦截" },
  multilingual: { status: "included", note: "EN + ZH live · 22-locale roadmap", noteZh: "中英双语 + 22 语种分发" },
  "rich-media": { status: "included", note: "Video demo + MCP/CLI block", noteZh: "视频演示 + MCP/CLI 块" },
  "geo-sync": { status: "included", note: "Priority llms.txt & MCP", noteZh: "优先同步 AI 搜索索引" },
  "compare-inclusion": { status: "included", note: "Priority /compare & /best", noteZh: "优先纳入对比与榜单" },
  "waterfall-pin": { status: "missing", note: "Add Sponsor slot", noteZh: "需搭配赞助席位" },
  "hero-banner": { status: "missing", note: "Add Featured TV", noteZh: "需搭配全站精选" },
};

const CATEGORY_SPONSOR_PERKS: Record<OfferBenefitId, EntitlementCell> = {
  "auto-publish": { status: "missing", note: "Launch Pack separate", noteZh: "收录需另选或选 Surge" },
  "dofollow-link": { status: "missing", note: 'rel="sponsored noopener"', noteZh: '赞助链接 rel="sponsored"' },
  "ad-free": { status: "included", note: "Zero display ads on hub", noteZh: "目标分类页屏蔽展示广告" },
  "no-rival-ads": { status: "included", note: "Exclusive hub top slot", noteZh: "独占分类页顶部唯一席位" },
  multilingual: { status: "missing", note: "EN + ZH banner copy", noteZh: "支持双语横幅文案" },
  "rich-media": { status: "missing", note: "Sponsor card format", noteZh: "原生赞助横幅格式" },
  "geo-sync": { status: "missing", note: "Organic index separate", noteZh: "与自然索引隔离" },
  "compare-inclusion": { status: "included", note: "3rd-option on /compare & /alt", noteZh: "同分类对比/替代页露出" },
  "waterfall-pin": { status: "included", note: "Category Hub #1 + promo", noteZh: "分类页置顶 #1 + 优惠码" },
  "hero-banner": { status: "missing", note: "Upgrade to $199 TV", noteZh: "升级 $199 解锁首页轮播" },
};

const FEATURED_SPONSOR_PERKS: Record<OfferBenefitId, EntitlementCell> = {
  "auto-publish": { status: "missing", note: "Launch Pack separate", noteZh: "收录需另选或选 Surge" },
  "dofollow-link": { status: "missing", note: 'rel="sponsored noopener"', noteZh: '赞助链接 rel="sponsored"' },
  "ad-free": { status: "included", note: "Zero rival clutter on slots", noteZh: "精选位零竞品干扰" },
  "no-rival-ads": { status: "included", note: "Max 2 sponsors sitewide", noteZh: "全站仅限 2 席无稀释" },
  multilingual: { status: "missing", note: "EN + ZH campaign copy", noteZh: "覆盖中英双语站点文案" },
  "rich-media": { status: "missing", note: "Hero visual spotlight", noteZh: "巨幅视觉轮播格式" },
  "geo-sync": { status: "missing", note: "Organic index separate", noteZh: "与自然索引隔离" },
  "compare-inclusion": { status: "included", note: "Hub + /alternatives rail", noteZh: "覆盖分类页与替代方案页" },
  "waterfall-pin": { status: "included", note: "Sitewide Pin #1 + promo", noteZh: "全站置顶 #1 + 优惠码" },
  "hero-banner": { status: "included", note: "Pinned #1/#2 · 30 days", noteZh: "锁定首页巨幅轮播 30 天" },
};

const LAUNCH_SURGE_PERKS: Record<OfferBenefitId, EntitlementCell> = {
  "auto-publish": { status: "included", note: "<5 min automated + IndexNow", noteZh: "<5 分钟上线 + 秒推" },
  "dofollow-link": { status: "included", note: 'Permanent rel="noopener"', noteZh: "永久 dofollow 外链" },
  "ad-free": { status: "included", note: "Ad-Free forever + hub", noteZh: "详情页永久零广告" },
  "no-rival-ads": { status: "included", note: "Exclusive hub + capped TV", noteZh: "分类独占 + 仅 2 席轮播" },
  multilingual: { status: "included", note: "EN + ZH live · 22-locale", noteZh: "中英双语 + 22 语种分发" },
  "rich-media": { status: "included", note: "Video demo + MCP/CLI block", noteZh: "视频演示 + MCP/CLI 块" },
  "geo-sync": { status: "included", note: "Priority llms.txt & MCP", noteZh: "优先同步 AI 搜索索引" },
  "compare-inclusion": { status: "included", note: "Priority + sponsored 3rd", noteZh: "自然优先 + 对比页赞助" },
  "waterfall-pin": { status: "included", note: "Pin #1 + 7d Top Ribbon", noteZh: "置顶 #1 + 加赠 7 天顶栏" },
  "hero-banner": { status: "included", note: "Pinned #1/#2 · 30 days", noteZh: "锁定首页巨幅轮播 30 天" },
};

const QUARTERLY_PASS_PERKS: Record<OfferBenefitId, EntitlementCell> = {
  ...FEATURED_SPONSOR_PERKS,
  "waterfall-pin": { status: "included", note: "Pin #1 locked 90 days", noteZh: "置顶 #1 锁定 90 天" },
  "hero-banner": { status: "included", note: "Pinned #1/#2 · 90 days", noteZh: "巨幅轮播锁定 90 天" },
};

export const PLAN_ENTITLEMENTS: Readonly<Record<OfferTierKey, PlanEntitlementSpec>> = {
  free: {
    key: "free",
    shortLabel: "Free",
    shortLabelZh: "免费版",
    name: "Free Community Listing",
    nameZh: "免费社区收录",
    headline: "Basic English card via backlink-gated batch queue",
    headlineZh: "需挂首页回链，进入按周/按月批次人工审核队列",
    priceCents: 0,
    intervalLabel: "free · badge required",
    intervalLabelZh: "免费 · 需回链校验",
    ctaLabel: "Submit Free with Badge",
    ctaLabelZh: "挂载徽章免费提交",
    perks: FREE_PERKS,
    bonuses: ["verified-badge"],
  },
  "instant-skip": {
    key: "instant-skip",
    sku: "instant-skip",
    shortLabel: "$9 Instant",
    shortLabelZh: "$9 插队",
    name: "Instant Skip-Queue & Dofollow",
    nameZh: "5 分钟插队上线 + 永久 Dofollow",
    headline: "Go live in <5 min with permanent dofollow — skip the badge",
    headlineZh: "免挂徽章，5 分钟极速上线并解锁永久 dofollow 外链",
    priceCents: 900,
    intervalLabel: "one-time",
    intervalLabelZh: "一次性买断",
    badge: "Skip Queue",
    badgeZh: "极速插队",
    ctaLabel: "Pay $9 & Go Live in <5 Min →",
    ctaLabelZh: "支付 $9 · 5 分钟上线 →",
    perks: INSTANT_SKIP_PERKS,
    bonuses: ["verified-badge", "telemetry-invoice"],
  },
  "express-dofollow": {
    key: "express-dofollow",
    sku: "express-dofollow",
    shortLabel: "$29 Ad-Free",
    shortLabelZh: "$29 零广告",
    name: "Express Dofollow & Ad-Free",
    nameZh: "极速 Dofollow + 永久零广告主页",
    headline: "Protect your brand page from display ads & rival banners forever",
    headlineZh: "永久关闭展示广告与竞品拦截 + 永久 dofollow 外链",
    priceCents: 2900,
    otoCents: 1900,
    intervalLabel: "one-time",
    intervalLabelZh: "一次性买断",
    badge: "Brand Defense",
    badgeZh: "品牌防御",
    ctaLabel: "Pay $29 & Remove Ads Forever →",
    ctaLabelZh: "支付 $29 · 永久去广告 →",
    perks: EXPRESS_DOFOLLOW_PERKS,
    bonuses: ["verified-badge", "telemetry-invoice"],
  },
  "launch-geo-pack": {
    key: "launch-geo-pack",
    sku: "launch-geo-pack",
    shortLabel: "$49 Launch & GEO",
    shortLabelZh: "$49 旗舰包",
    name: "Launch & GEO Pack",
    nameZh: "旗舰极速收录 + SEO/GEO 全球增长包",
    headline: "8/10 perks: <5 min live, Ad-Free, demo/MCP block & AI citation sync",
    headlineZh: "解锁 8/10 权益：5 分钟上线、永久零广告、视频/MCP 块与 AI 搜索引用",
    priceCents: 4900,
    otoCents: 3900,
    intervalLabel: "one-time",
    intervalLabelZh: "一次性买断",
    badge: "Most Popular",
    badgeZh: "最受欢迎",
    popular: true,
    ctaLabel: "Pay $49 with Stripe & Go Live in <5 Min →",
    ctaLabelZh: "Stripe 支付 $49 · 5 分钟上线 →",
    perks: LAUNCH_GEO_PERKS,
    bonuses: [
      "verified-badge",
      "ai-citation-pack",
      "rival-comparison",
      "spec-refresh",
      "telemetry-invoice",
    ],
  },
  "category-sponsor-30d": {
    key: "category-sponsor-30d",
    sku: "category-sponsor-30d",
    shortLabel: "$89 Hub",
    shortLabelZh: "$89 分类独占",
    name: "Category Hub Sponsor · 30d",
    nameZh: "垂直分类独占赞助 · 30 天",
    headline: "Own the single #1 Sponsored banner on 1 Category Hub + /compare",
    headlineZh: "独占 1 个垂直分类页对比表上方唯一赞助位 + 对比页露出",
    priceCents: 8900,
    intervalLabel: "/ 30 days once",
    intervalLabelZh: "/ 30 天一次性",
    badge: "1 Exclusive / Hub",
    badgeZh: "每类限 1 独占席",
    ctaLabel: "Reserve Category Hub — $89 →",
    ctaLabelZh: "锁定分类独占席位 — $89 →",
    perks: CATEGORY_SPONSOR_PERKS,
    bonuses: ["rival-comparison", "telemetry-invoice"],
  },
  "featured-sponsor-30d": {
    key: "featured-sponsor-30d",
    sku: "featured-sponsor-30d",
    shortLabel: "$199 Featured TV",
    shortLabelZh: "$199 全站轮播",
    name: "Featured Sponsor · 30d",
    nameZh: "全站精选巨幅轮播 · 30 天",
    headline: "Pinned Homepage TV Hero Banner #1/#2 + Waterfall Pin + Hub",
    headlineZh: "锁定首页巨幅轮播第 1/2 席 + 瀑布流置顶 #1 + 分类页",
    priceCents: 19900,
    intervalLabel: "/ 30 days once",
    intervalLabelZh: "/ 30 天一次性",
    badge: "Max 2 Sitewide",
    badgeZh: "全站限 2 席",
    ctaLabel: "Reserve Featured TV — $199 →",
    ctaLabelZh: "锁定全站精选轮播 — $199 →",
    perks: FEATURED_SPONSOR_PERKS,
    bonuses: ["rival-comparison", "telemetry-invoice"],
  },
  "launch-surge-bundle": {
    key: "launch-surge-bundle",
    sku: "launch-surge-bundle",
    shortLabel: "$299 Surge",
    shortLabelZh: "$299 全案",
    name: "Launch Surge Bundle",
    nameZh: "新品爆发全案包（10/10 全解锁）",
    headline: "All 10/10 perks: Launch & GEO + 30d TV Hero + 30d Hub + 7d Ribbon",
    headlineZh: "解锁全部 10/10 权益：Launch & GEO + 30 天轮播 + 分类独占 + 7 天顶栏",
    priceCents: 29900,
    intervalLabel: "one-time bundle",
    intervalLabelZh: "一次性全案买断",
    badge: "All 10 Perks",
    badgeZh: "全量 10 项权益",
    ctaLabel: "Pay $299 & Unlock Launch Surge →",
    ctaLabelZh: "支付 $299 · 启动新品全案 →",
    perks: LAUNCH_SURGE_PERKS,
    bonuses: [
      "verified-badge",
      "ai-citation-pack",
      "rival-comparison",
      "spec-refresh",
      "telemetry-invoice",
    ],
    mathAnchor: "vs $337 separately ($49 + $199 + $89) · saves $38 + 7d Top Ribbon included",
    mathAnchorZh: "单买 $49+$199+$89=$337，实省 $38 并含 7 天全站顶栏",
  },
  "quarterly-pass": {
    key: "quarterly-pass",
    sku: "quarterly-pass",
    shortLabel: "$499 Quarterly",
    shortLabelZh: "$499 季度通票",
    name: "Quarterly Sponsor Pass · 90d",
    nameZh: "季度全站精选通行证 · 90 天",
    headline: "Lock 1 of 2 Featured TV Hero slots for 90 days · rate-locked",
    headlineZh: "连续 90 天锁定全站仅 2 席巨幅轮播 · 锁价防涨",
    priceCents: 49900,
    intervalLabel: "/ 90 days once",
    intervalLabelZh: "/ 90 天一次性",
    badge: "Save $98 vs 3×",
    badgeZh: "较 3 个月省 $98",
    ctaLabel: "Reserve 90-Day Pass — $499 →",
    ctaLabelZh: "锁定 90 天通行证 — $499 →",
    perks: QUARTERLY_PASS_PERKS,
    bonuses: ["rival-comparison", "spec-refresh", "telemetry-invoice"],
    mathAnchor: "vs 3 × $199 ($597) · saves $98 + monthly creative refreshes",
    mathAnchorZh: "较连续购买 3 个月（$597）实省 $98，含每月素材更新",
  },
  "agency-5-pack": {
    key: "agency-5-pack",
    sku: "agency-5-pack",
    shortLabel: "$179 Agency 5×",
    shortLabelZh: "$179 工作室 5 席",
    name: "Agency / Studio 5-Pack",
    nameZh: "代理商 / 工作室 5 席组合包",
    headline: "5 transferable Launch & GEO Pack credits ($35.80/tool, never expire)",
    headlineZh: "5 个可转让 Launch & GEO 额度（$35.80/款，永不过期）",
    priceCents: 17900,
    intervalLabel: "5 credits · never expire",
    intervalLabelZh: "5 席额度 · 永不过期",
    badge: "$35.80 / tool",
    badgeZh: "折合 $35.80 / 款",
    creditsLabel: "5× full Launch & GEO credits",
    creditsLabelZh: "含 5 次完整 Launch & GEO 额度",
    ctaLabel: "Get 5-Pack Credits — $179 →",
    ctaLabelZh: "购买 5 席额度包 — $179 →",
    perks: LAUNCH_GEO_PERKS,
    bonuses: [
      "verified-badge",
      "ai-citation-pack",
      "rival-comparison",
      "spec-refresh",
      "telemetry-invoice",
    ],
    mathAnchor: "vs 5 × $49 ($245) · saves $66 · single Stripe PDF invoice",
    mathAnchorZh: "较单买 5 次（$245）实省 $66 · 单张对公发票",
  },
};

export const CHECKOUT_PRIMARY_TIERS: readonly OfferTierKey[] = [
  "instant-skip",
  "express-dofollow",
  "launch-geo-pack",
  "category-sponsor-30d",
  "featured-sponsor-30d",
  "launch-surge-bundle",
] as const;

export const CHECKOUT_EXTRA_TIERS: readonly OfferTierKey[] = [
  "quarterly-pass",
  "agency-5-pack",
] as const;

export const DIFF_MATRIX_TIERS: readonly OfferTierKey[] = [
  "free",
  "instant-skip",
  "express-dofollow",
  "launch-geo-pack",
  "featured-sponsor-30d",
  "launch-surge-bundle",
] as const;

export function normalizeOfferTierKey(raw: string | null | undefined): OfferTierKey {
  if (!raw) return "launch-geo-pack";
  const lower = raw.trim().toLowerCase();
  if (lower === "fast-track-profile") return "launch-geo-pack";
  if (lower in PLAN_ENTITLEMENTS) return lower as OfferTierKey;
  return "launch-geo-pack";
}

export function countIncludedPerks(tier: OfferTierKey): number {
  const perks = PLAN_ENTITLEMENTS[tier].perks;
  return OFFER_BENEFITS.reduce((acc, b) => (perks[b.id].status === "included" ? acc + 1 : acc), 0);
}

export interface TierDelta {
  unlocked: OfferBenefitId[];
  kept: OfferBenefitId[];
  lost: OfferBenefitId[];
  addedBonuses: OfferBonusId[];
}

export function computeTierDelta(planKey: OfferTierKey, prevKey: OfferTierKey | null): TierDelta {
  const next = PLAN_ENTITLEMENTS[planKey];
  if (!prevKey || prevKey === planKey) {
    return {
      unlocked: [],
      kept: OFFER_BENEFITS.filter((b) => next.perks[b.id].status === "included").map((b) => b.id),
      lost: [],
      addedBonuses: [],
    };
  }
  const prev = PLAN_ENTITLEMENTS[prevKey];
  const unlocked: OfferBenefitId[] = [];
  const kept: OfferBenefitId[] = [];
  const lost: OfferBenefitId[] = [];

  for (const benefit of OFFER_BENEFITS) {
    const nowOn = next.perks[benefit.id].status === "included";
    const wasOn = prev.perks[benefit.id].status === "included";
    if (nowOn && !wasOn) unlocked.push(benefit.id);
    else if (nowOn && wasOn) kept.push(benefit.id);
    else if (!nowOn && wasOn) lost.push(benefit.id);
  }

  const prevBonuses = new Set<OfferBonusId>(prev.bonuses);
  const addedBonuses = next.bonuses.filter((id) => !prevBonuses.has(id));

  return { unlocked, kept, lost, addedBonuses };
}

export function isZhLocale(locale: Locale): boolean {
  return locale === "zh" || locale === "zh-Hant";
}

export function extractCleanHost(rawUrl: string | undefined | null): string {
  if (!rawUrl) return "";
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";
  try {
    const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const parsed = new URL(withProto);
    if (!parsed.hostname.includes(".")) return "";
    return parsed.hostname.replace(/^www\./i, "");
  } catch {
    return "";
  }
}

export function buildCheckoutHref(
  prefix: string,
  params: {
    plan: PlanId | OfferTierKey;
    oto?: boolean;
    tool?: string;
    hub?: string;
    name?: string;
    url?: string;
    email?: string;
  },
): string {
  const qs = new URLSearchParams();
  qs.set("plan", params.plan === "free" ? "launch-geo-pack" : params.plan);
  if (params.oto) qs.set("oto", "1");
  if (params.tool?.trim()) qs.set("tool", params.tool.trim());
  if (params.hub?.trim()) qs.set("hub", params.hub.trim());
  if (params.name?.trim()) qs.set("name", params.name.trim());
  if (params.url?.trim()) qs.set("url", params.url.trim());
  if (params.email?.trim()) qs.set("email", params.email.trim());
  return `${prefix}/checkout?${qs.toString()}`;
}

export function formatOfferPrice(cents: number): string {
  return `$${cents % 100 === 0 ? cents / 100 : (cents / 100).toFixed(2)}`;
}
