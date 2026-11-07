import type { NextConfig } from "next";
import redirectList from "./src/data/redirects.json";

const nextConfig: NextConfig = {
  pageExtensions: ["js", "jsx", "ts", "tsx"],
  images: { unoptimized: true },
  async redirects() {
    return (redirectList as Array<{ source: string; destination: string; statusCode: 301 }>).map((r) => ({
      source: r.source,
      destination: r.destination,
      statusCode: r.statusCode,
    }));
  },
};

export default nextConfig;
