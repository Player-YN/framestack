export type LocaleDir = "ltr" | "rtl";
export type LocaleTier = 1 | 2 | 3;
export type LocaleRegion = "global" | "europe" | "apac" | "mena";

export const SUPPORTED_LOCALES = [
  "en",
  "zh",
  "ja",
  "ko",
  "de",
  "fr",
  "es",
  "pt",
  "zh-Hant",
  "it",
  "ar",
  "hi",
  "nl",
  "pl",
  "sv",
  "tr",
  "vi",
  "id",
  "th",
  "ms",
  "ru",
  "uk",
] as const;

export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];
export type LocalizedLocale = Exclude<SupportedLocale, "en">;

export const LOCALIZED_LOCALES: readonly LocalizedLocale[] = SUPPORTED_LOCALES.filter(
  (loc): loc is LocalizedLocale => loc !== "en",
);

export const TIER1_LOCALES: readonly SupportedLocale[] = ["en", "zh", "ja", "ko", "de", "fr", "es", "pt"];
export const TIER2_LOCALES: readonly SupportedLocale[] = ["zh-Hant", "it", "ar", "hi", "nl", "pl", "sv", "tr"];
export const TIER3_LOCALES: readonly SupportedLocale[] = ["vi", "id", "th", "ms", "ru", "uk"];

export type StripeCheckoutLocaleCode =
  | "auto"
  | "de"
  | "en"
  | "es"
  | "fr"
  | "hi-IN"
  | "id"
  | "it"
  | "ja"
  | "ko"
  | "ms"
  | "nl"
  | "pl"
  | "pt-BR"
  | "ru"
  | "sv"
  | "th"
  | "tr"
  | "vi"
  | "zh"
  | "zh-TW";

export interface LocaleMeta {
  code: SupportedLocale;
  htmlLang: string;
  hreflang: string;
  ogLocale: string;
  stripeLocale: StripeCheckoutLocaleCode;
  dir: LocaleDir;
  nativeName: string;
  englishName: string;
  shortLabel: string;
  region: LocaleRegion;
  tier: LocaleTier;
  isDefault?: boolean;
}

export const LOCALE_META: Record<SupportedLocale, LocaleMeta> = {
  en: {
    code: "en",
    htmlLang: "en",
    hreflang: "en",
    ogLocale: "en_US",
    stripeLocale: "en",
    dir: "ltr",
    nativeName: "English",
    englishName: "English",
    shortLabel: "EN",
    region: "global",
    tier: 1,
    isDefault: true,
  },
  zh: {
    code: "zh",
    htmlLang: "zh-CN",
    hreflang: "zh-CN",
    ogLocale: "zh_CN",
    stripeLocale: "zh",
    dir: "ltr",
    nativeName: "简体中文",
    englishName: "Chinese (Simplified)",
    shortLabel: "中文",
    region: "apac",
    tier: 1,
  },
  ja: {
    code: "ja",
    htmlLang: "ja",
    hreflang: "ja",
    ogLocale: "ja_JP",
    stripeLocale: "ja",
    dir: "ltr",
    nativeName: "日本語",
    englishName: "Japanese",
    shortLabel: "JA",
    region: "apac",
    tier: 1,
  },
  ko: {
    code: "ko",
    htmlLang: "ko",
    hreflang: "ko",
    ogLocale: "ko_KR",
    stripeLocale: "ko",
    dir: "ltr",
    nativeName: "한국어",
    englishName: "Korean",
    shortLabel: "KO",
    region: "apac",
    tier: 1,
  },
  de: {
    code: "de",
    htmlLang: "de",
    hreflang: "de",
    ogLocale: "de_DE",
    stripeLocale: "de",
    dir: "ltr",
    nativeName: "Deutsch",
    englishName: "German",
    shortLabel: "DE",
    region: "europe",
    tier: 1,
  },
  fr: {
    code: "fr",
    htmlLang: "fr",
    hreflang: "fr",
    ogLocale: "fr_FR",
    stripeLocale: "fr",
    dir: "ltr",
    nativeName: "Français",
    englishName: "French",
    shortLabel: "FR",
    region: "europe",
    tier: 1,
  },
  es: {
    code: "es",
    htmlLang: "es",
    hreflang: "es",
    ogLocale: "es_ES",
    stripeLocale: "es",
    dir: "ltr",
    nativeName: "Español",
    englishName: "Spanish",
    shortLabel: "ES",
    region: "global",
    tier: 1,
  },
  pt: {
    code: "pt",
    htmlLang: "pt-BR",
    hreflang: "pt-BR",
    ogLocale: "pt_BR",
    stripeLocale: "pt-BR",
    dir: "ltr",
    nativeName: "Português",
    englishName: "Portuguese (Brazil)",
    shortLabel: "PT",
    region: "global",
    tier: 1,
  },
  "zh-Hant": {
    code: "zh-Hant",
    htmlLang: "zh-TW",
    hreflang: "zh-TW",
    ogLocale: "zh_TW",
    stripeLocale: "zh-TW",
    dir: "ltr",
    nativeName: "繁體中文",
    englishName: "Chinese (Traditional)",
    shortLabel: "繁體",
    region: "apac",
    tier: 2,
  },
  it: {
    code: "it",
    htmlLang: "it",
    hreflang: "it",
    ogLocale: "it_IT",
    stripeLocale: "it",
    dir: "ltr",
    nativeName: "Italiano",
    englishName: "Italian",
    shortLabel: "IT",
    region: "europe",
    tier: 2,
  },
  ar: {
    code: "ar",
    htmlLang: "ar",
    hreflang: "ar",
    ogLocale: "ar_SA",
    stripeLocale: "auto",
    dir: "rtl",
    nativeName: "العربية",
    englishName: "Arabic",
    shortLabel: "AR",
    region: "mena",
    tier: 2,
  },
  hi: {
    code: "hi",
    htmlLang: "hi",
    hreflang: "hi",
    ogLocale: "hi_IN",
    stripeLocale: "hi-IN",
    dir: "ltr",
    nativeName: "हिन्दी",
    englishName: "Hindi",
    shortLabel: "HI",
    region: "apac",
    tier: 2,
  },
  nl: {
    code: "nl",
    htmlLang: "nl",
    hreflang: "nl",
    ogLocale: "nl_NL",
    stripeLocale: "nl",
    dir: "ltr",
    nativeName: "Nederlands",
    englishName: "Dutch",
    shortLabel: "NL",
    region: "europe",
    tier: 2,
  },
  pl: {
    code: "pl",
    htmlLang: "pl",
    hreflang: "pl",
    ogLocale: "pl_PL",
    stripeLocale: "pl",
    dir: "ltr",
    nativeName: "Polski",
    englishName: "Polish",
    shortLabel: "PL",
    region: "europe",
    tier: 2,
  },
  sv: {
    code: "sv",
    htmlLang: "sv",
    hreflang: "sv",
    ogLocale: "sv_SE",
    stripeLocale: "sv",
    dir: "ltr",
    nativeName: "Svenska",
    englishName: "Swedish",
    shortLabel: "SV",
    region: "europe",
    tier: 2,
  },
  tr: {
    code: "tr",
    htmlLang: "tr",
    hreflang: "tr",
    ogLocale: "tr_TR",
    stripeLocale: "tr",
    dir: "ltr",
    nativeName: "Türkçe",
    englishName: "Turkish",
    shortLabel: "TR",
    region: "mena",
    tier: 2,
  },
  vi: {
    code: "vi",
    htmlLang: "vi",
    hreflang: "vi",
    ogLocale: "vi_VN",
    stripeLocale: "vi",
    dir: "ltr",
    nativeName: "Tiếng Việt",
    englishName: "Vietnamese",
    shortLabel: "VI",
    region: "apac",
    tier: 3,
  },
  id: {
    code: "id",
    htmlLang: "id",
    hreflang: "id",
    ogLocale: "id_ID",
    stripeLocale: "id",
    dir: "ltr",
    nativeName: "Bahasa Indonesia",
    englishName: "Indonesian",
    shortLabel: "ID",
    region: "apac",
    tier: 3,
  },
  th: {
    code: "th",
    htmlLang: "th",
    hreflang: "th",
    ogLocale: "th_TH",
    stripeLocale: "th",
    dir: "ltr",
    nativeName: "ไทย",
    englishName: "Thai",
    shortLabel: "TH",
    region: "apac",
    tier: 3,
  },
  ms: {
    code: "ms",
    htmlLang: "ms",
    hreflang: "ms",
    ogLocale: "ms_MY",
    stripeLocale: "ms",
    dir: "ltr",
    nativeName: "Bahasa Melayu",
    englishName: "Malay",
    shortLabel: "MS",
    region: "apac",
    tier: 3,
  },
  ru: {
    code: "ru",
    htmlLang: "ru",
    hreflang: "ru",
    ogLocale: "ru_RU",
    stripeLocale: "ru",
    dir: "ltr",
    nativeName: "Русский",
    englishName: "Russian",
    shortLabel: "RU",
    region: "europe",
    tier: 3,
  },
  uk: {
    code: "uk",
    htmlLang: "uk",
    hreflang: "uk",
    ogLocale: "uk_UA",
    stripeLocale: "auto",
    dir: "ltr",
    nativeName: "Українська",
    englishName: "Ukrainian",
    shortLabel: "UK",
    region: "europe",
    tier: 3,
  },
};

export const LOCALE_REGION_GROUPS: ReadonlyArray<{
  id: LocaleRegion;
  label: string;
  locales: readonly SupportedLocale[];
}> = [
  { id: "global", label: "Global & Americas", locales: ["en", "es", "pt"] },
  { id: "europe", label: "Europe", locales: ["de", "fr", "it", "nl", "pl", "sv", "ru", "uk"] },
  { id: "apac", label: "Asia-Pacific", locales: ["zh", "zh-Hant", "ja", "ko", "hi", "vi", "id", "th", "ms"] },
  { id: "mena", label: "Middle East & Turkey", locales: ["ar", "tr"] },
];

const SUPPORTED_SET = new Set<string>(SUPPORTED_LOCALES);
const LOCALIZED_SET = new Set<string>(LOCALIZED_LOCALES);

export function isSupportedLocale(value: unknown): value is SupportedLocale {
  return typeof value === "string" && SUPPORTED_SET.has(value);
}

export function isLocalizedLocale(value: unknown): value is LocalizedLocale {
  return typeof value === "string" && LOCALIZED_SET.has(value);
}

export function getLocaleMeta(locale: SupportedLocale): LocaleMeta {
  return LOCALE_META[locale];
}

export function localePrefix(locale: SupportedLocale): string {
  return locale === "en" ? "" : `/${locale}`;
}

export function localizePath(path: string, locale: SupportedLocale): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (locale === "en") return normalized;
  return normalized === "/" ? `/${locale}` : `/${locale}${normalized}`;
}

export function getStripeLocale(locale: SupportedLocale): StripeCheckoutLocaleCode {
  return LOCALE_META[locale].stripeLocale;
}

/**
 * Extract the active locale and bare (locale-free) pathname from any route path.
 * Example: "/zh-Hant/tools/klap" -> { locale: "zh-Hant", barePath: "/tools/klap" }
 */
export function stripLocalePrefix(pathname: string): { locale: SupportedLocale; barePath: string } {
  const clean = pathname.startsWith("/") ? pathname : `/${pathname}`;
  const segEnd = clean.indexOf("/", 1);
  const firstSeg = segEnd === -1 ? clean.slice(1) : clean.slice(1, segEnd);
  if (isLocalizedLocale(firstSeg)) {
    const rest = segEnd === -1 ? "/" : clean.slice(segEnd) || "/";
    return { locale: firstSeg, barePath: rest };
  }
  return { locale: "en", barePath: clean || "/" };
}
