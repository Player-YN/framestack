import { Faq1 } from "@/components/blocks/faq-1";
import { PricingView } from "@/components/views/pricing-view";
import { getDictionary } from "@/i18n/get-dictionary";
import { getTool, tools } from "@/lib/catalog";
import { pricingPageFaq } from "@/lib/page-faq";
import { plans } from "@/lib/plans";
import { stripePaymentLink } from "@/lib/stripe";
import { faqSchema, JsonLd } from "@/lib/structured-data";
import type { Locale } from "@/lib/types";

/** Shared by /pricing and /zh/pricing. FAQ & schema preview stay server-computed. */
export function PricingWithFaq({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const paymentLinks = Object.fromEntries(
    plans.map((plan) => [plan.id, stripePaymentLink(plan.paymentLinkEnv)]),
  );
  const sampleTool = getTool("kling-o1") ?? tools[0];
  const sampleJson = JSON.stringify(
    {
      slug: sampleTool.slug,
      name: sampleTool.name,
      url: sampleTool.url,
      verified_at: sampleTool.verified_at,
      categories: sampleTool.categories,
      controlSurface: sampleTool.controlSurface,
      autonomy: sampleTool.autonomy,
      exports: sampleTool.exports,
      hosting: sampleTool.hosting,
      pricingModel: sampleTool.pricingModel,
      freeTier: sampleTool.freeTier,
      evidence: Object.fromEntries(Object.entries(sampleTool.evidence ?? {}).slice(0, 2)),
    },
    null,
    2,
  );
  const evidenceTotal = tools.reduce((sum, t) => sum + Object.keys(t.evidence ?? {}).length, 0);
  const stripeConfigured = Object.values(paymentLinks).some(Boolean);
  const faq = pricingPageFaq(locale, stripeConfigured);
  return (
    <PricingView
      locale={locale}
      toolCount={tools.length}
      evidenceCount={evidenceTotal}
      sampleJson={sampleJson}
      paymentLinks={paymentLinks}
      heroCopy={{
        eyebrow: dict.data.eyebrow,
        title: dict.data.title,
        subtitle: dict.data.subtitle,
        usdBillingNote: dict.data.usdBillingNote,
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
