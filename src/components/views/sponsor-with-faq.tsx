import { Faq1 } from "@/components/blocks/faq-1";
import { SponsorView } from "@/components/views/sponsor-view";
import { hubs, tools } from "@/lib/catalog";
import { sponsorPageFaq } from "@/lib/page-faq";
import { slotAvailability } from "@/lib/sponsors";
import { resolveAllPaymentLinks } from "@/lib/stripe";
import { faqSchema, JsonLd } from "@/lib/structured-data";
import type { Locale } from "@/lib/types";

/** Shared by /sponsor and /zh/sponsor. FAQ, live availability, and Stripe Payment Links resolved on server. */
export function SponsorWithFaq({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const paymentLinks = resolveAllPaymentLinks();
  const availability = {
    featured: slotAvailability("featured"),
    ribbon: slotAvailability("ribbon"),
    category: slotAvailability("category"),
  };
  const hubOptions = hubs.map((h) => ({
    slug: h.slug,
    label: zh ? h.titleZh : h.title,
  }));
  const stripeConfigured = Object.values(paymentLinks).some(Boolean);
  const faq = sponsorPageFaq(locale, stripeConfigured);
  return (
    <SponsorView
      locale={locale}
      toolCount={tools.length}
      hubs={hubOptions}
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
