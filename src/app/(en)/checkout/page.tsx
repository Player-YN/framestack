import type { Metadata } from "next";
import { CheckoutStudioView } from "@/components/views/checkout-studio-view";
import { pageMetadata } from "@/lib/metadata";

export const revalidate = false;

export const metadata: Metadata = {
  ...pageMetadata({
    title: "FrameStack Launch Desk — Checkout",
    description:
      "Full-screen distraction-free FrameStack checkout powered by Stripe (ExGrowth LLC). One-time payments, zero auto-renew, <5 min automated delivery SLA.",
    path: "/checkout",
    locale: "en",
    noIndex: true,
  }),
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return <CheckoutStudioView locale="en" />;
}
