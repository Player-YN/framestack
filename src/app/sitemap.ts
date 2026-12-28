import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import {
  SUPPORTED_LOCALES,
  isSupportedLocale,
  localizePath,
  stripLocalePrefix,
  type SupportedLocale,
} from "@/i18n/config";
import { BEST_COLLECTION_SLUGS, isBestLocaleIndexable } from "@/lib/best-collections";
import type { SitePath } from "@/lib/catalog";
import { allSitePathsForLocale } from "@/lib/i18n-indexation";
import { copyGroups, lastmodForPath } from "@/lib/sitemap-lastmod";

export const dynamic = "force-static";
export const revalidate = false;

/** Transactional & private routes that must NEVER appear in XML sitemaps. */
const EXCLUDED_BARE_PREFIXES = ["/checkout", "/dashboard", "/fulfill"] as const;

function isExcludedPath(path: string): boolean {
  const { barePath } = stripLocalePrefix(path);
  return EXCLUDED_BARE_PREFIXES.some(
    (prefix) => barePath === prefix || barePath.startsWith(`${prefix}/`),
  );
}

function absoluteUrl(path: string): string {
  const base = (siteConfig.url || "https://framestack.tools").replace(/\/+$/, "");
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return normalized === "/" ? base : new URL(normalized, `${base}/`).toString();
}

/** Parse a content day. The clock is not consulted. */
function utcMidnight(day: string): Date {
  return new Date(`${day}T00:00:00.000Z`);
}

function lastModifiedFor(path: string): Date {
  const day = lastmodForPath(path);
  if (!day) throw new Error(`sitemap lastmod missing for ${path}`);
  return utcMidnight(day);
}

function extraV3PathsForLocale(locale: SupportedLocale): SitePath[] {
  if (!isBestLocaleIndexable(locale)) return [];
  const isEn = locale === "en";
  const p = (bare: string) => localizePath(bare, locale);
  const out: SitePath[] = [
    { path: p("/best"), priority: isEn ? 0.9 : 0.8, changeFrequency: "weekly" },
    { path: p("/recommend"), priority: isEn ? 0.85 : 0.75, changeFrequency: "weekly" },
  ];
  for (const slug of BEST_COLLECTION_SLUGS) {
    out.push({
      path: p(`/best/${slug}`),
      priority: isEn ? 0.85 : 0.75,
      changeFrequency: "weekly",
    });
  }
  return out;
}

/** Emits one static sitemap shard per locale at `/sitemap/{locale}.xml`. */
export async function generateSitemaps() {
  return SUPPORTED_LOCALES.map((id) => ({ id }));
}

export default async function sitemap(props: {
  id: Promise<string> | string;
}): Promise<MetadataRoute.Sitemap> {
  const resolvedId = await props.id;
  const locale: SupportedLocale = isSupportedLocale(resolvedId) ? resolvedId : "en";
  const homeDay = copyGroups.find((group) => group.id === "home")?.date;
  if (!homeDay) throw new Error("home sitemap copy date missing");
  try {
    const seen = new Set<string>();
    const combined: SitePath[] = [];
    for (const entry of [...allSitePathsForLocale(locale), ...extraV3PathsForLocale(locale)]) {
      if (isExcludedPath(entry.path) || seen.has(entry.path)) continue;
      seen.add(entry.path);
      combined.push(entry);
    }
    return combined.map((entry) => ({
      url: absoluteUrl(entry.path),
      lastModified: lastModifiedFor(entry.path),
      changeFrequency: entry.changeFrequency,
      priority: entry.priority,
    }));
  } catch (error) {
    console.error("[framestack] sitemap generation failed", { locale, error });
    return [
      {
        url: absoluteUrl(locale === "en" ? "/" : `/${locale}`),
        lastModified: utcMidnight(homeDay),
        changeFrequency: "daily",
        priority: 1,
      },
    ];
  }
}
