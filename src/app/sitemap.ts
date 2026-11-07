import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { allSitePaths } from "@/lib/catalog";

export const dynamic = "force-static";
export const revalidate = 86400;

function absoluteUrl(path: string): string {
  const base = siteConfig.url || "https://framestack.tools";
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return new URL(normalized, `${base}/`).toString();
}

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-11-03T00:00:00.000Z");
  try {
    return allSitePaths().map((entry) => ({
      url: absoluteUrl(entry.path),
      lastModified,
      changeFrequency: entry.changeFrequency,
      priority: entry.priority,
    }));
  } catch (error) {
    console.error("[framestack] sitemap generation failed", error);
    return [
      {
        url: absoluteUrl("/"),
        lastModified,
        changeFrequency: "daily",
        priority: 1,
      },
    ];
  }
}
