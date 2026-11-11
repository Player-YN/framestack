import { Faq1 } from "@/components/blocks/faq-1";
import { PricingView } from "@/components/views/pricing-view";
import { pricingPageFaq } from "@/lib/page-faq";
import { testStripe } from "@/lib/stripe";
import { faqSchema, JsonLd } from "@/lib/structured-data";
import type { Locale } from "@/lib/types";

/** Shared by /pricing and /zh/pricing. FAQ stays on the server; the plan cards stay in the client view. */
export function PricingWithFaq({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const stripeConfigured = Boolean(testStripe());
  const faq = pricingPageFaq(locale, stripeConfigured);
  return (
    <PricingView
      locale={locale}
      stripeConfigured={stripeConfigured}
      faq={
        <>
          <JsonLd data={faqSchema(faq)} />
          <Faq1 id="faq" title={zh ? "常见问题" : "FAQ"} items={faq} />
        </>
      }
    />
  );
}
