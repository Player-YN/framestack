import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

const FACET_PARAMS = [
  "q",
  "ops",
  "control",
  "export",
  "autonomy",
  "hosting",
  "pricing",
  "free",
  "oss",
  "page",
  "view",
  "catalog",
] as const;

const DISALLOW_PATHS: string[] = [
  "/api/",
  "/go/",
  "/dashboard",
  "/dashboard/",
  "/fulfill",
  "/fulfill/",
  ...FACET_PARAMS.map((k) => `/*?*${k}=`),
];

/** Explicit allowlists for search engines, AdSense, and AI search citation bots. */
const ALLOWED_SEARCH_AND_AI_BOTS = [
  "Googlebot",
  "Mediapartners-Google",
  "OAI-SearchBot",
  "Claude-SearchBot",
  "PerplexityBot",
] as const;

/** Aggressive scraper & bulk-SEO bots blocked from burning Edge/ISR quota. */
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
] as const;

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      ...ALLOWED_SEARCH_AND_AI_BOTS.map((userAgent) => ({
        userAgent,
        allow: "/",
        disallow: DISALLOW_PATHS,
      })),
      {
        userAgent: "*",
        allow: "/",
        // Keep crawlers on canonical static pages; block serverless routes, redirects,
        // founder dashboard, checkout fulfillment, and query-param facet permutations.
        disallow: DISALLOW_PATHS,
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
