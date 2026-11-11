import { Faq1 } from "@/components/blocks/faq-1";
import { Hero20 } from "@/components/blocks/hero-20";
import { Crumbs } from "@/components/crumbs";
import { SubmitForm } from "@/components/submit-form";
import { hubs } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";
import { submitPageFaq } from "@/lib/page-faq";
import { JsonLd, breadcrumbSchema, faqSchema } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "Submit a listing",
  description:
    "Submit an AI agent video editing tool to FrameStack for free. Every attribute is checked against official sources.",
  path: "/submit",
  locale: "en",
  alt: { en: "/submit", zh: "/zh/submit" },
});

export default function SubmitPage() {
  const faq = submitPageFaq("en");
  return (
    <div className="mx-auto flex max-w-reading flex-col gap-8 px-gutter py-10">
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Directory", path: "/" },
            { name: "Submit a listing", path: "/submit" },
          ]),
          faqSchema(faq),
        ]}
      />
      <Crumbs items={[{ name: "Directory", href: "/" }, { name: "Submit a listing" }]} />
      <Hero20
        eyebrow={"Free listing"}
        title="Submit a listing"
        description={<>List an AI agent video editing tool for free. Every attribute is checked against your official pages before it appears as verified.</>}
        metrics={[{ value: "Free", label: "Listing fee" }, { value: "Vendor pages", label: "Verified against" }, { value: hubs.length, label: "Hubs" }]}
      />
      <SubmitForm categories={hubs.map(({ slug, title }) => ({ slug, name: title }))} />
      <Faq1 id="faq" title="FAQ" items={faq} />
    </div>
  );
}
