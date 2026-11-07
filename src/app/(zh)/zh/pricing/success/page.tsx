import { PricingSuccessView } from "@/components/views/pricing-success-view";
import { pageMetadata } from "@/lib/metadata";

export const dynamic = "force-dynamic";
export const metadata = pageMetadata({ title: "结账状态", description: "测试结账状态", path: "/zh/pricing/success", locale: "zh", noIndex: true });
export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const params = await searchParams;
  return <PricingSuccessView locale="zh" sessionId={typeof params.session_id === "string" ? params.session_id : undefined} />;
}
