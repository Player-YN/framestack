import { Faq1 } from "@/components/blocks/faq-1";
import { SponsorView } from "@/components/views/sponsor-view";
import { sponsorPageFaq } from "@/lib/page-faq";
import { sponsorPlans, verificationPlans } from "@/lib/plans";
import { slotAvailability } from "@/lib/sponsors";
import { stripePaymentLink } from "@/lib/stripe";
import { faqSchema, JsonLd } from "@/lib/structured-data";
import type { Locale } from "@/lib/types";

/** Shared by /sponsor and /zh/sponsor. FAQ, live availability, and Stripe Payment Links resolved on server. */
export function SponsorWithFaq({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const paymentLinks = Object.fromEntries(
    [...sponsorPlans, ...verificationPlans].map((plan) => [plan.id, stripePaymentLink(plan.paymentLinkEnv)]),
  );
  const availability = {
    category: slotAvailability("category"),
    homepage: slotAvailability("homepage"),
    takeover: slotAvailability("takeover"),
  };
  const stripeConfigured = Object.values(paymentLinks).some(Boolean);
  const faq = sponsorPageFaq(locale, stripeConfigured);
  return (
    <SponsorView
      locale={locale}
      paymentLinks={paymentLinks}
      availability={availability}
      faq={
        <>
          <JsonLd data={faqSchema(faq)} />
          <Faq1 id="faq" title={zh ? "常见问题" : "FAQ"} items={faq} />
        </>
      }
    />
  );
}
