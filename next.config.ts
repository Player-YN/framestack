import type { NextConfig } from "next";
import redirectList from "./src/data/redirects.json";

const nextConfig: NextConfig = {
  pageExtensions: ["js", "jsx", "ts", "tsx"],
  images: { unoptimized: true },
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
    const caseFixes = [
      { source: "/zh-hant", destination: "/zh-Hant", statusCode: 301 as const },
      { source: "/zh-hant/:path*", destination: "/zh-Hant/:path*", statusCode: 301 as const },
    ];
    const retiredPricing = [
      { source: "/pricing", destination: "/sponsor", statusCode: 301 as const },
      { source: "/pricing/:path*", destination: "/sponsor", statusCode: 301 as const },
      { source: "/zh/pricing", destination: "/zh/sponsor", statusCode: 301 as const },
      { source: "/zh/pricing/:path*", destination: "/zh/sponsor", statusCode: 301 as const },
      { source: "/zh-Hant/tools/opuscut", destination: "/tools/opus-clip", statusCode: 301 as const },
    ];
    return (redirectList as Array<{ source: string; destination: string; statusCode: 301 }>)
      .map((r) => ({
        source: r.source,
        destination: r.destination,
        statusCode: r.statusCode,
      }))
      .concat(zhTools, caseFixes, retiredPricing);
  },
};

export default nextConfig;
