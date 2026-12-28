import { Faq1 } from "@/components/blocks/faq-1";
import { SponsorView } from "@/components/views/sponsor-view";
import { getDictionary, getLocalizedHub } from "@/i18n/get-dictionary";
import { hubs, tools } from "@/lib/catalog";
import { sponsorPageFaq } from "@/lib/page-faq";
import { slotAvailability } from "@/lib/sponsors";
import { resolveAllPaymentLinks } from "@/lib/stripe";
import { faqSchema, JsonLd } from "@/lib/structured-data";
import type { Locale } from "@/lib/types";

/** Shared by /sponsor and /[locale]/sponsor. FAQ, live availability, and Stripe Payment Links resolved on server. */
export function SponsorWithFaq({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const paymentLinks = resolveAllPaymentLinks();
  const availability = {
    featured: slotAvailability("featured"),
    ribbon: slotAvailability("ribbon"),
    category: slotAvailability("category"),
  };
  const hubOptions = hubs.map((h) => ({
    slug: h.slug,
    label: getLocalizedHub(h, locale).title,
  }));
  const hubSlots = hubs.map((h) => {
    const info = slotAvailability("category", h.slug);
    return {
      slug: h.slug,
      label: getLocalizedHub(h, locale).title,
      available: info.available,
      nextOpen: info.nextOpen,
    };
  });
  const stripeConfigured = Object.values(paymentLinks).some(Boolean);
  const faq = sponsorPageFaq(locale, stripeConfigured);
  return (
    <SponsorView
      locale={locale}
      toolCount={tools.length}
      hubs={hubOptions}
      hubSlots={hubSlots}
      paymentLinks={paymentLinks}
      availability={availability}
      heroCopy={{
        eyebrow: dict.sponsor.eyebrow,
        title: dict.sponsor.title,
        subtitle: dict.sponsor.subtitle,
        usdBillingNote: dict.sponsor.usdBillingNote,
      }}
      faq={
        <>
          <JsonLd data={faqSchema(faq)} />
          <Faq1 id="faq" title={dict.sponsor.faqTitle} items={faq} />
        </>
      }
    />
  );
}
