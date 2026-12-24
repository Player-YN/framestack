import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { SUPPORTED_LOCALES, isSupportedLocale, type SupportedLocale } from "@/i18n/config";
import { allSitePathsForLocale } from "@/lib/i18n-indexation";
import { copyGroups, lastmodForPath } from "@/lib/sitemap-lastmod";

export const dynamic = "force-static";
export const revalidate = 86400;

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

/** Emits one static sitemap shard per locale at `/sitemap/{locale}.xml`. */
export async function generateSitemaps() {
  return SUPPORTED_LOCALES.map((id) => ({ id }));
}

export default async function sitemap(props: { id: Promise<string> | string }): Promise<MetadataRoute.Sitemap> {
  const resolvedId = await props.id;
  const locale: SupportedLocale = isSupportedLocale(resolvedId) ? resolvedId : "en";
  const homeDay = copyGroups.find((group) => group.id === "home")?.date;
  if (!homeDay) throw new Error("home sitemap copy date missing");
  try {
    return allSitePathsForLocale(locale).map((entry) => ({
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
