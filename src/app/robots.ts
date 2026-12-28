import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

const FACET_PARAMS = ["control", "autonomy", "ops", "export", "hosting", "pricing", "free", "oss", "q", "page", "view", "catalog"];

const BLOCKED_SCRAPERS = [
  "Bytespider",
  "PetalBot",
  "Amazonbot",
  "AhrefsBot",
  "SemrushBot",
  "MJ12bot",
  "DotBot",
  "BLEXBot",
  "DataForSeoBot",
  "Barkrowler",
  "CCBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Faceted/filter combinations are client views of the same static pages; keep crawlers on
        // canonical URLs. Plain category, tool, compare and alternatives paths stay crawlable.
        disallow: ["/go/", "/api/", ...FACET_PARAMS.flatMap((k) => [`/*?${k}=`, `/*&${k}=`])],
      },
      ...BLOCKED_SCRAPERS.map((userAgent) => ({
        userAgent,
        disallow: "/",
      })),
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}
