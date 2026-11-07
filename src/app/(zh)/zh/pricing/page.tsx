import { PricingView } from "@/components/views/pricing-view";
import { pageMetadata } from "@/lib/metadata";
import { testStripe } from "@/lib/stripe";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  title: "Agent MCP/API 方案", description: "目录免费浏览；Agent MCP/API 月付 $29、年付 $290、终身 $599。", path: "/zh/pricing", locale: "zh",
  alt: { en: "/pricing", zh: "/zh/pricing" },
});
export default function PricingPage() {
  return <PricingView locale="zh" stripeConfigured={Boolean(testStripe())} />;
}
