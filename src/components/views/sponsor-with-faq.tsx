import { Faq1 } from "@/components/blocks/faq-1";
import { SponsorView } from "@/components/views/sponsor-view";
import { sponsorPageFaq } from "@/lib/page-faq";
import { testStripe } from "@/lib/stripe";
import { faqSchema, JsonLd } from "@/lib/structured-data";
import type { Locale } from "@/lib/types";

/** Shared by /sponsor and /zh/sponsor. FAQ stays on the server; the slot cards stay in the client view. */
export function SponsorWithFaq({ locale, success }: { locale: Locale; success?: boolean }) {
  const zh = locale === "zh";
  const stripeConfigured = Boolean(testStripe());
  const faq = sponsorPageFaq(locale, stripeConfigured);
  return (
    <SponsorView
      locale={locale}
      success={success}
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
