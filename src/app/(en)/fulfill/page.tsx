import { Suspense } from "react";
import { Hero20 } from "@/components/blocks/hero-20";
import { Crumbs } from "@/components/crumbs";
import { FulfillForm } from "@/components/fulfill-form";
import { hubs } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Complete Order Fulfillment",
  description: "Submit your verified tool URL and metadata to trigger FrameStack automated cloud publishing.",
  path: "/fulfill",
  locale: "en",
  noIndex: true,
});

export default function FulfillPage() {
  const categories = hubs.map(({ slug, title }) => ({ slug, name: title }));
  return (
    <div className="mx-auto flex max-w-reading flex-col gap-8 px-gutter py-10">
      <Crumbs items={[{ name: "Directory", href: "/" }, { name: "Order Fulfillment" }]} />
      <Hero20
        eyebrow="Cloud Auto-Fulfillment"
        title="Complete your listing details"
        description="Your Stripe payment is confirmed. Provide your official URLs below to launch automated evidence verification, bilingual profile generation, and live deployment in under 5 minutes."
        metrics={[
          { value: "<5 min", label: "Typical publish time" },
          { value: "Dofollow", label: "Permanent link" },
          { value: "100%", label: "Refund if ineligible" },
        ]}
      />
      <Suspense fallback={<div className="panel rounded-2xl p-6 text-sm text-muted-foreground">Loading fulfillment form…</div>}>
        <FulfillForm categories={categories} />
      </Suspense>
    </div>
  );
}
