import { localizePath, stripLocalePrefix, type SupportedLocale } from "@/i18n/config";

const supportedStaticPaths = new Set([
  "/",
  "/about",
  "/alternatives",
  "/badge",
  "/compare",
  "/contact",
  "/data",
  "/newsletter",
  "/pricing/success",
  "/privacy",
  "/sponsor",
  "/submit",
  "/terms",
  "/tools",
]);

/** Regional-only market slugs that do not exist in the global catalog (fallback to /tools or /compare when switching locales). */
const REGIONAL_ONLY_TOOL_SLUGS = new Set([
  "vrew",
  "video-brain",
  "nolang",
  "gom-mix",
  "vllo",
  "subanana",
  "enlit",
  "alphacut",
  "bake",
  "steve-ai",
  "buttercut",
  "powerdirector",
  "flexclip",
  "whatsub",
  "fomofly",
]);

const REGIONAL_ONLY_COMPARE_SLUGS = new Set([
  "vrew-vs-video-brain",
  "vrew-vs-gom-mix",
  "invideo-vs-steve-ai",
  "powerdirector-vs-flexclip",
]);

function normalizeSearch(search: string): string {
  if (!search || search === "?") return "";
  return search.startsWith("?") ? search : `?${search}`;
}

function normalizeHash(hash: string): string {
  if (!hash || hash === "#") return "";
  return hash.startsWith("#") ? hash : `#${hash}`;
}

/** Build the equivalent URL in `targetLocale` while preserving query string and hash. */
export function localeHrefFor(
  pathname: string,
  targetLocale: SupportedLocale,
  search = "",
  hash = "",
): string {
  const { locale: currentLocale, barePath } = stripLocalePrefix(pathname);
  const suffix = `${normalizeSearch(search)}${normalizeHash(hash)}`;

  // Keep regional-only paths intact only when staying on the same locale; otherwise route cleanly to the section index.
  if (currentLocale !== targetLocale) {
    const toolMatch = /^\/tools\/([^/]+)$/.exec(barePath);
    if (toolMatch && REGIONAL_ONLY_TOOL_SLUGS.has(toolMatch[1])) {
      return `${localizePath("/tools", targetLocale)}${suffix}`;
    }
    const compareMatch = /^\/compare\/([^/]+)$/.exec(barePath);
    if (compareMatch && REGIONAL_ONLY_COMPARE_SLUGS.has(compareMatch[1])) {
      return `${localizePath("/compare", targetLocale)}${suffix}`;
    }
  }

  const isKnownRoute =
    supportedStaticPaths.has(barePath) ||
    /^\/(category|tools|compare|alternatives)\/[^/]+$/.test(barePath);

  const destination = isKnownRoute ? localizePath(barePath, targetLocale) : localizePath("/", targetLocale);
  return `${destination}${suffix}`;
}

/** Backwards-compatible EN/ZH switch helper preserving query string and hash. */
export function localeSwitchHrefs(pathname: string, search = "", hash = "") {
  const { locale } = stripLocalePrefix(pathname);
  return {
    locale,
    isZh: locale === "zh",
    enHref: localeHrefFor(pathname, "en", search, hash),
    zhHref: localeHrefFor(pathname, "zh", search, hash),
  };
}
