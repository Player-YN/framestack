import { PricingWithFaq } from "@/components/views/pricing-with-faq";
import { pageMetadata } from "@/lib/metadata";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  title: "Agent MCP/API pricing", description: "Browse free. Agent MCP/API access: $29 monthly, $290 annual or $599 lifetime.", path: "/pricing", locale: "en",
  alt: { en: "/pricing", zh: "/zh/pricing" },
});
export default function PricingPage() {
  return <PricingWithFaq locale="en" />;
}
