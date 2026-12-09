import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { allSitePaths } from "@/lib/catalog";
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

export default function sitemap(): MetadataRoute.Sitemap {
  const homeDay = copyGroups.find((group) => group.id === "home")?.date;
  if (!homeDay) throw new Error("home sitemap copy date missing");
  try {
    return allSitePaths().map((entry) => ({
      url: absoluteUrl(entry.path),
      lastModified: lastModifiedFor(entry.path),
      changeFrequency: entry.changeFrequency,
      priority: entry.priority,
    }));
  } catch (error) {
    console.error("[framestack] sitemap generation failed", error);
    return [
      {
        url: absoluteUrl("/"),
        lastModified: utcMidnight(homeDay),
        changeFrequency: "daily",
        priority: 1,
      },
    ];
  }
}
