import { PricingWithFaq } from "@/components/views/pricing-with-faq";
import { pageMetadata } from "@/lib/metadata";

export const revalidate = 86400;

export const metadata = pageMetadata({
  title: "Pro Catalog Dataset & Local MCP Pack",
  description:
    "Browse the FrameStack directory free. Buy the verified Pro Catalog Dataset (JSON/CSV) & Local framestack-mcp Pack ($49 one-time) or Team Annual Drops ($129/yr, no auto-renew).",
  path: "/pricing",
  locale: "en",
  alt: { en: "/pricing", zh: "/zh/pricing" },
});

export default function PricingPage() {
  return <PricingWithFaq locale="en" />;
}
