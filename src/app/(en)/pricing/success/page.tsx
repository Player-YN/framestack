import { PricingSuccessView } from "@/components/views/pricing-success-view";
import { pageMetadata } from "@/lib/metadata";

export const dynamic = "force-dynamic";
export const metadata = pageMetadata({ title: "Checkout status", description: "Test checkout status", path: "/pricing/success", locale: "en", noIndex: true });
export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const params = await searchParams;
  return <PricingSuccessView locale="en" sessionId={typeof params.session_id === "string" ? params.session_id : undefined} />;
}
