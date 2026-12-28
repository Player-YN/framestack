import { PricingWithFaq } from "@/components/views/pricing-with-faq";
import { buildHreflangMap } from "@/lib/i18n-indexation";
import { pageMetadata } from "@/lib/metadata";

export const revalidate = 86400;

export const metadata = pageMetadata({
  title: "Pro Catalog Dataset & Local MCP Pack",
  description:
    "Browse the FrameStack directory free. Buy the verified Pro Catalog Dataset (JSON/CSV) & Local framestack-mcp Pack ($49 one-time) or Team Annual Drops ($129/yr, no auto-renew).",
  path: "/data",
  locale: "en",
  languages: buildHreflangMap("en", "data"),
});

export default function DataPage() {
  return <PricingWithFaq locale="en" />;
}
