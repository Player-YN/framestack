import type { NextConfig } from "next";
import redirectList from "./src/data/redirects.json";
import { LOCALIZED_LOCALES } from "./src/i18n/config";

const LOCALE_PATTERN = LOCALIZED_LOCALES.join("|");

const nextConfig: NextConfig = {
  pageExtensions: ["js", "jsx", "ts", "tsx"],
  images: { unoptimized: true },
  async headers() {
    return [
      {
        source: "/search/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
  async rewrites() {
    return [{ source: "/sitemap.xml", destination: "/sitemap-index.xml" }];
  },
  async redirects() {
    const entries = redirectList as Array<{ source: string; destination: string; statusCode: 301 }>;
    // Mirror retired /tools/* redirects under /zh/tools/* so legacy Chinese URLs redirect cleanly instead of 404.
    const zhTools = entries
      .filter((r) => r.source.startsWith("/tools/"))
      .map((r) => ({
        source: `/zh${r.source}`,
        destination: r.destination === "/" ? "/zh" : r.destination.startsWith("/category/") ? `/zh${r.destination}` : r.destination,
        statusCode: 301 as const,
      }));
    const retiredPricing = [
      { source: "/pricing", destination: "/sponsor", statusCode: 301 as const },
      { source: "/pricing/:path*", destination: "/sponsor", statusCode: 301 as const },
      { source: `/:locale(${LOCALE_PATTERN})/pricing`, destination: "/:locale/sponsor", statusCode: 301 as const },
      { source: `/:locale(${LOCALE_PATTERN})/pricing/:path*`, destination: "/:locale/sponsor", statusCode: 301 as const },
      { source: "/zh-Hant/tools/opuscut", destination: "/tools/opus-clip", statusCode: 301 as const },
    ];
    return (redirectList as Array<{ source: string; destination: string; statusCode: 301 }>)
      .map((r) => ({
        source: r.source,
        destination: r.destination,
        statusCode: r.statusCode,
      }))
      .concat(zhTools, retiredPricing);
  },
};

export default nextConfig;
