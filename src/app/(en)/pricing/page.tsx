import { PricingView } from "@/components/views/pricing-view";
import { pageMetadata } from "@/lib/metadata";
import { testStripe } from "@/lib/stripe";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  title: "Agent MCP/API pricing", description: "Browse free. Agent MCP/API access: $29 monthly, $290 annual or $599 lifetime.", path: "/pricing", locale: "en",
  alt: { en: "/pricing", zh: "/zh/pricing" },
});
export default function PricingPage() {
  return <PricingView locale="en" stripeConfigured={Boolean(testStripe())} />;
}
