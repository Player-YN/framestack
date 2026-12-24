export const SUPPORTED_PLAN_IDS = [
  "instant-skip",
  "express-dofollow",
  "launch-geo-pack",
  "fast-track-profile",
  "category-sponsor-30d",
  "featured-sponsor-30d",
  "launch-surge-bundle",
  "quarterly-pass",
  "agency-5-pack",
  "dataset-pro",
  "dataset-annual",
] as const;

export type FulfillPlanId = (typeof SUPPORTED_PLAN_IDS)[number];

export type PlanKind = "listing" | "sponsor" | "bundle" | "dataset";

export interface StripeSkuConfig {
  id: FulfillPlanId;
  canonicalSku: FulfillPlanId;
  name: string;
  product: string;
  kind: PlanKind;
  mode: "payment";
  env: string;
  fallbackEnvs: readonly string[];
  otoEnv?: string;
  otoFallbackEnvs?: readonly string[];
  /** Allowed USD amounts in cents (supports founding + standard pricing transitions). */
  amounts: readonly number[];
  otoAmounts?: readonly number[];
  durationDays?: number;
  returnPath: string;
}

export const STRIPE_SKU_CONFIG: Record<FulfillPlanId, StripeSkuConfig> = {
  "instant-skip": {
    id: "instant-skip",
    canonicalSku: "instant-skip",
    name: "Instant Skip-Queue & Permanent Dofollow",
    product: "framestack-instant-skip",
    kind: "listing",
    mode: "payment",
    env: "STRIPE_PRICE_INSTANT_SKIP",
    fallbackEnvs: [],
    amounts: [900],
    returnPath: "/sponsor",
  },
  "express-dofollow": {
    id: "express-dofollow",
    canonicalSku: "express-dofollow",
    name: "Express Dofollow & Ad-Free Listing",
    product: "framestack-express-dofollow",
    kind: "listing",
    mode: "payment",
    env: "STRIPE_PRICE_EXPRESS_DOFOLLOW",
    fallbackEnvs: [],
    otoEnv: "STRIPE_PRICE_EXPRESS_DOFOLLOW_OTO",
    otoFallbackEnvs: ["STRIPE_PRICE_EXPRESS_DOFOLLOW"],
    amounts: [2900, 1900],
    otoAmounts: [1900, 2900],
    returnPath: "/sponsor",
  },
  "launch-geo-pack": {
    id: "launch-geo-pack",
    canonicalSku: "launch-geo-pack",
    name: "Launch & GEO Pack",
    product: "framestack-fast-track",
    kind: "listing",
    mode: "payment",
    env: "STRIPE_PRICE_LAUNCH_GEO_PACK",
    fallbackEnvs: ["STRIPE_PRICE_FAST_TRACK_PROFILE"],
    otoEnv: "STRIPE_PRICE_LAUNCH_GEO_PACK_OTO",
    otoFallbackEnvs: ["STRIPE_PRICE_FAST_TRACK_PROFILE_OTO", "STRIPE_PRICE_LAUNCH_GEO_PACK", "STRIPE_PRICE_FAST_TRACK_PROFILE"],
    amounts: [4900, 3900],
    otoAmounts: [3900, 4900],
    returnPath: "/sponsor",
  },
  "fast-track-profile": {
    id: "fast-track-profile",
    canonicalSku: "launch-geo-pack",
    name: "Fast-Track & Rich SEO/GEO Profile",
    product: "framestack-fast-track",
    kind: "listing",
    mode: "payment",
    env: "STRIPE_PRICE_FAST_TRACK_PROFILE",
    fallbackEnvs: ["STRIPE_PRICE_LAUNCH_GEO_PACK"],
    otoEnv: "STRIPE_PRICE_FAST_TRACK_PROFILE_OTO",
    otoFallbackEnvs: ["STRIPE_PRICE_LAUNCH_GEO_PACK_OTO", "STRIPE_PRICE_FAST_TRACK_PROFILE", "STRIPE_PRICE_LAUNCH_GEO_PACK"],
    amounts: [4900, 3900],
    otoAmounts: [3900, 4900],
    returnPath: "/sponsor",
  },
  "category-sponsor-30d": {
    id: "category-sponsor-30d",
    canonicalSku: "category-sponsor-30d",
    name: "Category Sponsor Slot · 30 days",
    product: "framestack-category-sponsor",
    kind: "sponsor",
    mode: "payment",
    env: "STRIPE_PRICE_CATEGORY_SPONSOR_30D",
    fallbackEnvs: ["STRIPE_PRICE_SPONSOR_CATEGORY_30D"],
    amounts: [8900, 7900, 9900],
    durationDays: 30,
    returnPath: "/sponsor",
  },
  "featured-sponsor-30d": {
    id: "featured-sponsor-30d",
    canonicalSku: "featured-sponsor-30d",
    name: "Featured Sponsor Slot · 30 days",
    product: "framestack-sponsor-slot",
    kind: "sponsor",
    mode: "payment",
    env: "STRIPE_PRICE_FEATURED_SPONSOR_30D",
    fallbackEnvs: [],
    amounts: [14900, 19900],
    durationDays: 30,
    returnPath: "/sponsor",
  },
  "launch-surge-bundle": {
    id: "launch-surge-bundle",
    canonicalSku: "launch-surge-bundle",
    name: "Launch Surge Bundle",
    product: "framestack-launch-surge",
    kind: "bundle",
    mode: "payment",
    env: "STRIPE_PRICE_LAUNCH_SURGE_BUNDLE",
    fallbackEnvs: [],
    amounts: [29900, 24900],
    durationDays: 30,
    returnPath: "/sponsor",
  },
  "quarterly-pass": {
    id: "quarterly-pass",
    canonicalSku: "quarterly-pass",
    name: "Quarterly Sponsor Pass · 90 days",
    product: "framestack-quarterly-pass",
    kind: "sponsor",
    mode: "payment",
    env: "STRIPE_PRICE_QUARTERLY_PASS",
    fallbackEnvs: [],
    amounts: [49900, 39900],
    durationDays: 90,
    returnPath: "/sponsor",
  },
  "agency-5-pack": {
    id: "agency-5-pack",
    canonicalSku: "agency-5-pack",
    name: "Agency 5-Pack Launch Credits",
    product: "framestack-agency-5-pack",
    kind: "listing",
    mode: "payment",
    env: "STRIPE_PRICE_AGENCY_5_PACK",
    fallbackEnvs: [],
    amounts: [17900, 14900],
    returnPath: "/sponsor",
  },
  "dataset-pro": {
    id: "dataset-pro",
    canonicalSku: "dataset-pro",
    name: "Pro Dataset & Local MCP",
    product: "framestack-dataset-pro",
    kind: "dataset",
    mode: "payment",
    env: "STRIPE_PRICE_DATASET_PRO",
    fallbackEnvs: [],
    amounts: [4900],
    returnPath: "/data",
  },
  "dataset-annual": {
    id: "dataset-annual",
    canonicalSku: "dataset-annual",
    name: "Team Annual Drops",
    product: "framestack-dataset-annual",
    kind: "dataset",
    mode: "payment",
    env: "STRIPE_PRICE_DATASET_ANNUAL",
    fallbackEnvs: [],
    amounts: [12900],
    returnPath: "/data",
  },
};

const PLAN_ID_SET = new Set<string>(SUPPORTED_PLAN_IDS);

export function isValidPlanId(value: unknown): value is FulfillPlanId {
  return typeof value === "string" && PLAN_ID_SET.has(value);
}

export function getStripeSkuConfig(plan: unknown): StripeSkuConfig | null {
  if (!isValidPlanId(plan)) return null;
  return STRIPE_SKU_CONFIG[plan];
}

export function isDatasetSku(plan: unknown): boolean {
  const cfg = getStripeSkuConfig(plan);
  return cfg?.kind === "dataset";
}

export function isSponsorSku(plan: unknown): boolean {
  const cfg = getStripeSkuConfig(plan);
  return cfg?.kind === "sponsor" || cfg?.kind === "bundle";
}

export interface ResolvedStripePrice {
  config: StripeSkuConfig;
  priceId: string | null;
  envKey: string | null;
  validAmounts: readonly number[];
  isOto: boolean;
}

/**
 * Resolves a `(plan, oto)` pair to the configured Stripe `price_...` env var,
 * falling back cleanly across alias env vars (e.g., `launch-geo-pack` -> `STRIPE_PRICE_FAST_TRACK_PROFILE`).
 */
export function resolveStripePrice(
  plan: unknown,
  oto = false,
  env: Record<string, string | undefined> = process.env,
): ResolvedStripePrice | null {
  const config = getStripeSkuConfig(plan);
  if (!config) return null;

  const candidates = oto
    ? [config.otoEnv, ...(config.otoFallbackEnvs ?? []), config.env, ...config.fallbackEnvs].filter(
        (k): k is string => Boolean(k),
      )
    : [config.env, ...config.fallbackEnvs];

  const seen = new Set<string>();
  for (const key of candidates) {
    if (seen.has(key)) continue;
    seen.add(key);
    const val = env[key]?.trim();
    if (val && val.startsWith("price_")) {
      const matchedOto = Boolean(oto && (key === config.otoEnv || key.endsWith("_OTO")));
      return {
        config,
        priceId: val,
        envKey: key,
        validAmounts: matchedOto && config.otoAmounts ? config.otoAmounts : config.amounts,
        isOto: matchedOto,
      };
    }
  }

  return {
    config,
    priceId: null,
    envKey: candidates[0] ?? config.env,
    validAmounts: oto && config.otoAmounts ? config.otoAmounts : config.amounts,
    isOto: Boolean(oto),
  };
}

/**
 * Exact subset of Stripe Checkout Session `locale` values we emit.
 * Unsupported locales (`ar`, `uk`, unknown) cleanly map to `'auto'`.
 */
export type StripeCheckoutLocale =
  | "auto"
  | "de"
  | "en"
  | "en-GB"
  | "es"
  | "es-419"
  | "fr"
  | "fr-CA"
  | "hi-IN"
  | "id"
  | "it"
  | "ja"
  | "ko"
  | "ms"
  | "nl"
  | "pl"
  | "pt"
  | "pt-BR"
  | "ru"
  | "sv"
  | "th"
  | "tr"
  | "vi"
  | "zh"
  | "zh-HK"
  | "zh-TW";

const STRIPE_LOCALE_MAP: Record<string, StripeCheckoutLocale> = {
  en: "en",
  "en-us": "en",
  "en-gb": "en-GB",
  zh: "zh",
  "zh-cn": "zh",
  "zh-hans": "zh",
  "zh-hant": "zh-TW",
  "zh-tw": "zh-TW",
  "zh-hk": "zh-HK",
  pt: "pt-BR",
  "pt-br": "pt-BR",
  "pt-pt": "pt",
  hi: "hi-IN",
  "hi-in": "hi-IN",
  ja: "ja",
  "ja-jp": "ja",
  ko: "ko",
  "ko-kr": "ko",
  de: "de",
  "de-de": "de",
  fr: "fr",
  "fr-fr": "fr",
  "fr-ca": "fr-CA",
  es: "es",
  "es-es": "es",
  "es-419": "es-419",
  it: "it",
  "it-it": "it",
  nl: "nl",
  pl: "pl",
  sv: "sv",
  tr: "tr",
  vi: "vi",
  id: "id",
  th: "th",
  ms: "ms",
  ru: "ru",
  ar: "auto",
  uk: "auto",
  auto: "auto",
};

export function normalizeStripeLocale(locale: unknown): StripeCheckoutLocale {
  if (typeof locale !== "string") return "auto";
  const key = locale.trim().toLowerCase().replace(/_/g, "-");
  if (!key) return "auto";
  return STRIPE_LOCALE_MAP[key] ?? "auto";
}

const RETURN_PREFIX_MAP: Record<string, string> = {
  en: "",
  "en-us": "",
  "en-gb": "",
  zh: "/zh",
  "zh-cn": "/zh",
  "zh-hans": "/zh",
  "zh-hant": "/zh-Hant",
  "zh-tw": "/zh-Hant",
  "zh-hk": "/zh-Hant",
  ja: "/ja",
  "ja-jp": "/ja",
  ko: "/ko",
  "ko-kr": "/ko",
  de: "/de",
  "de-de": "/de",
  fr: "/fr",
  "fr-fr": "/fr",
  es: "/es",
  "es-es": "/es",
  pt: "/pt",
  "pt-br": "/pt",
  it: "/it",
  "it-it": "/it",
  ar: "/ar",
  "ar-sa": "/ar",
  hi: "/hi",
  "hi-in": "/hi",
  nl: "/nl",
  "nl-nl": "/nl",
  pl: "/pl",
  "pl-pl": "/pl",
  sv: "/sv",
  "sv-se": "/sv",
  tr: "/tr",
  "tr-tr": "/tr",
  vi: "/vi",
  "vi-vn": "/vi",
  id: "/id",
  "id-id": "/id",
  th: "/th",
  "th-th": "/th",
  ms: "/ms",
  "ms-my": "/ms",
  ru: "/ru",
  "ru-ru": "/ru",
  uk: "/uk",
  "uk-ua": "/uk",
};

/**
 * Returns the route prefix for Stripe Checkout success/cancel URLs across all 22 locales.
 */
export function returnPrefixForLocale(locale: unknown): string {
  if (typeof locale !== "string") return "";
  const normalized = locale.trim().toLowerCase().replace(/_/g, "-");
  return RETURN_PREFIX_MAP[normalized] ?? "";
}
