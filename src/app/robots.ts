import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

const FACET_PARAMS = ["control", "autonomy", "ops", "export", "hosting", "pricing", "free", "oss", "q", "page", "view", "catalog"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Faceted/filter combinations are client views of the same static pages; keep crawlers on
      // canonical URLs. Plain category, tool, compare and alternatives paths stay crawlable.
      disallow: ["/go/", "/api/", ...FACET_PARAMS.flatMap((k) => [`/*?${k}=`, `/*&${k}=`])],
    },
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}
