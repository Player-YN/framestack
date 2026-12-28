import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckoutStudioView } from "@/components/views/checkout-studio-view";
import { LOCALIZED_LOCALES, isLocalizedLocale } from "@/i18n/config";
import { pageMetadata } from "@/lib/metadata";

export const dynamicParams = false;
export const revalidate = false;

export function generateStaticParams() {
  return LOCALIZED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocalizedLocale(locale)) return {};
  return {
    ...pageMetadata({
      title: "FrameStack Launch Desk — Checkout",
      description:
        "Full-screen distraction-free FrameStack checkout powered by Stripe (ExGrowth LLC). One-time payments, zero auto-renew, <5 min automated delivery SLA.",
      path: `/${locale}/checkout`,
      locale,
      noIndex: true,
    }),
    robots: { index: false, follow: false },
  };
}

export default async function LocalizedCheckoutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocalizedLocale(locale)) notFound();
  return <CheckoutStudioView locale={locale} />;
}
