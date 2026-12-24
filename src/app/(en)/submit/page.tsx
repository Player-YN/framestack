import Link from "next/link";
import { Faq1 } from "@/components/blocks/faq-1";
import { Hero20 } from "@/components/blocks/hero-20";
import { Crumbs } from "@/components/crumbs";
import { SubmitForm } from "@/components/submit-form";
import { hubs } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";
import { submitPageFaq } from "@/lib/page-faq";
import { resolveAllPaymentLinks } from "@/lib/stripe";
import { JsonLd, breadcrumbSchema, faqSchema } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "Submit a listing",
  description:
    "Submit an AI agent video editing tool to FrameStack for free, or go live in <5 min with permanent dofollow, bilingual card, and AI GEO citation ($49).",
  path: "/submit",
  locale: "en",
  alt: { en: "/submit", zh: "/zh/submit" },
});

export default function SubmitPage() {
  const faq = submitPageFaq("en");
  const paymentLinks = resolveAllPaymentLinks();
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
        eyebrow={"Free listing · or <5 min automated launch"}
        title="Submit a listing"
        description={<>List an AI agent video editing tool for free, or launch live in &lt;5 min with permanent dofollow and an Ad-Free profile. Every attribute is checked against your official pages before it appears as verified.</>}
        metrics={[
          { value: "Free / $49", label: "Listing fee" },
          { value: "Vendor pages", label: "Verified against" },
          { value: hubs.length, label: "Hubs" },
        ]}
      />
      <aside aria-label="Review criteria and queue options" className="panel flex flex-col gap-3 rounded-2xl p-5 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            Editorial Eligibility · Free ($0) vs. Launch Pack ($49) vs. Launch Surge ($299)
          </p>
          <Link href="/terms#review-policy" className="font-mono text-xs text-primary underline underline-offset-4">
            Full Listing &amp; Review Policy →
          </Link>
        </div>
        <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
          <li>
            <strong className="text-foreground">3-Point Quality Bar:</strong> (1) Verifiable agent/programmatic interface (<code>MCP</code>, <code>API</code>, <code>CLI</code>, <code>SDK</code>, <code>Skill</code>, or <code>NLE plugin</code>) or dedicated video editor with documented edit ops &amp; exports; (2) login-free public docs AND pricing page (or OSS repo license) supporting &ge; 3 evidence checks; (3) working non-404 demo/media links. Thin closed web wrappers and broken links are rejected.
          </li>
          <li>
            <strong className="text-foreground">Free Queue ($0 · 2–3 Weeks):</strong> Reviewed in monthly/bi-weekly batches (no SLA), publishing a basic English card with <code>rel=&quot;nofollow ugc&quot;</code>. Adding our optional{" "}
            <Link href="/badge" className="text-primary underline">Listed on FrameStack badge</Link> moves eligible free submissions to the weekly review queue.
          </li>
          <li>
            <strong className="text-foreground">Launch &amp; GEO Pack ($49) or Launch Surge ($299):</strong> Select directly in the form below for &lt;5 min automated publish, permanent <code>dofollow</code> link, Ad-Free profile forever, bilingual EN+ZH card, and priority <code>llms.txt</code> / <code>framestack-mcp</code> sync (100% refund if ineligible).
          </li>
        </ul>
      </aside>
      <SubmitForm
        categories={hubs.map(({ slug, title }) => ({ slug, name: title }))}
        paymentLinks={paymentLinks}
      />
      <Faq1 id="faq" title="FAQ" items={faq} />
    </div>
  );
}
