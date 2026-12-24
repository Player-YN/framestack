import { notFound } from "next/navigation";
import { PricingSuccessView } from "@/components/views/pricing-success-view";
import { isLocalizedLocale } from "@/i18n/config";
import { pageMetadata } from "@/lib/metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocalizedLocale(locale)) return {};
  return pageMetadata({
    title: "Checkout status",
    description: "Order checkout status",
    path: `/${locale}/pricing/success`,
    locale,
    noIndex: true,
  });
}

export default async function LocalizedPricingSuccessPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { locale } = await params;
  if (!isLocalizedLocale(locale)) notFound();
  const sp = await searchParams;
  return <PricingSuccessView locale={locale} sessionId={typeof sp.session_id === "string" ? sp.session_id : undefined} />;
}
