import { Suspense } from "react";
import { LuxuryCheckoutStudio } from "@/components/checkout/luxury-checkout-studio";
import { getLocalizedHub } from "@/i18n/get-dictionary";
import { hubs } from "@/lib/catalog";
import { slotAvailability } from "@/lib/sponsors";
import { resolveAllPaymentLinks } from "@/lib/stripe";
import type { Locale } from "@/lib/types";

/** Server wrapper shared by `/checkout` and `/[locale]/checkout`. */
export function CheckoutStudioView({ locale }: { locale: Locale }) {
  const paymentLinks = resolveAllPaymentLinks();
  const featuredAvailability = slotAvailability("featured");
  const hubOptions = hubs.map((h) => ({
    slug: h.slug,
    label: getLocalizedHub(h, locale).title,
  }));
  const openHubCount = hubs.filter((h) => slotAvailability("category", h.slug).available).length;

  return (
    <Suspense
      fallback={
        <div className="fs-paper-grid fixed inset-0 z-50 grid place-items-center bg-[#F5F3EE] p-6 font-mono text-sm text-[#4A4F5A]">
          Loading FrameStack Launch Desk…
        </div>
      }
    >
      <LuxuryCheckoutStudio
        locale={locale}
        hubs={hubOptions}
        paymentLinks={paymentLinks}
        featuredAvailability={featuredAvailability}
        openHubCount={openHubCount}
      />
    </Suspense>
  );
}
