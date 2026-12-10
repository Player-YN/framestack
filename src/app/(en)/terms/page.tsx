import { Crumbs } from "@/components/crumbs";
import { siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/metadata";
import { JsonLd, breadcrumbSchema } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "Terms of Service",
  description: "Terms of Service for using the FrameStack directory, operated by ExGrowth LLC. Prices are snapshots, not quotes.",
  path: "/terms",
  alt: { en: "/terms", zh: "/zh/terms" },
});

export default function TermsPage() {
  const { operator } = siteConfig;
  return (
    <article className="mx-auto flex max-w-reading flex-col gap-4 px-gutter py-10">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Directory", path: "/" },
          { name: "Terms", path: "/terms" },
        ])}
      />
      <Crumbs items={[{ name: "Directory", href: "/" }, { name: "Terms" }]} />
      <h1 className="font-heading text-5xl">Terms of Service</h1>
      <p>Last updated 9 December 2026.</p>
      <p>
        FrameStack (framestack.tools) is a reference directory operated by{" "}
        <strong>{operator.legalName}</strong> ({operator.jurisdiction}), with its principal office at{" "}
        {operator.address.formatted} (
        <a className="underline" href={operator.url} target="_blank" rel="noopener noreferrer">
          exgrowth.tech
        </a>
        ). By accessing or using FrameStack, you agree to these Terms of Service.
      </p>
      <p>
        Names, star counts, licenses, and prices are snapshots from public pages on the date shown on each listing.
        A vendor can change a rate the same day. Do not treat a figure here as a
        quote, an invoice, or an offer from {operator.legalName}, the vendor, or Runway.
      </p>
      <p>
        Per-second rates that are filled in were read from Runway&apos;s developer
        pricing guide unless the listing says otherwise. They can be a resale
        rate. Credit minimums, reference images, input video, and tax are extra
        when the note says so, and the calculator does not add them.
      </p>
      <p>
        Listings are not endorsements. Community MCP servers are not the vendor
        of the desktop app they drive. Open-source licenses apply to those
        projects, not to FrameStack&apos;s summaries. Check the upstream license
        before you ship.
      </p>
      <p>
        Vendor submissions and human directory browsing are free. Separate commercial products offered by {operator.legalName} include one-time Pro Catalog Dataset &amp; Local MCP downloads ($49 one-time or $129 annual pass without auto-renewal), Verified Express expedited review and setup formatting ($149 one-time or $299 annual maintenance pass without auto-renewal), and fixed 30-day native sponsor placements ($179–$799 one-time, never auto-renewing). Some outbound links to software vendors may include affiliate tracking links, which are disclosed and never influence organic rankings or verified attributes.
      </p>
      <h2 className="mt-2 font-heading text-2xl font-semibold">Billing, Refunds &amp; Cancellations</h2>
      <p>
        All paid products are one-time purchases with no automatic renewal. Payments are processed by Stripe and include a downloadable receipt.
      </p>
      <ul className="list-disc space-y-1.5 pl-5">
        <li>
          <strong>Sponsor placements:</strong> 100% refund if submitted creative is rejected before launch; pro-rated refund for any calendar days a paid placement is not displayed.
        </li>
        <li>
          <strong>Verified Express:</strong> 100% refund if our editorial team does not complete the expedited review within 48 business hours of receiving your official documentation URLs. Verified Express expedites review and official setup formatting only — attributes still require public official-page evidence and rankings are never sold.
        </li>
        <li>
          <strong>Pro Dataset &amp; Local MCP:</strong> 7-day full refund if the delivered JSON/CSV/MCP files do not match the documented schema shown on the pricing page.
        </li>
      </ul>
      <p>
        To request a refund or invoice adjustment, email{" "}
        <a className="text-primary underline" href={`mailto:${operator.email}`}>
          {operator.email}
        </a>{" "}
        with your Stripe receipt number.
      </p>
      <h2 className="mt-2 font-heading text-2xl font-semibold">Pre-Sales &amp; After-Sales Support Policy</h2>
      <ul className="list-disc space-y-1.5 pl-5">
        <li>
          <strong>Pre-Sales Verification:</strong> Before purchasing, buyers may inspect the live JSON schema preview on <code>/pricing</code>, real slot availability on <code>/sponsor</code>, and public methodology on <code>/about</code>. Pre-sales technical or scheduling inquiries sent to{" "}
          <a className="text-primary underline" href={`mailto:${operator.email}`}>{operator.email}</a> are answered within 24 business hours.
        </li>
        <li>
          <strong>After-Sales Fulfillment &amp; SLA:</strong> Automated Stripe receipts and confirmation emails from <code>{operator.email}</code> dispatch upon payment completion. Pro Dataset &amp; Local MCP packages deliver within 15 minutes (manual backup within 24 hours); Verified Express reviews finish within 48 business hours; Sponsor placements are scheduled and confirmed with the buyer prior to publication.
        </li>
        <li>
          <strong>Disputes &amp; Refund Processing:</strong> Every purchase is strictly one-time with zero automatic renewals. Eligible refund requests emailed to <code>{operator.email}</code> with a Stripe receipt ID are reviewed and issued back to the original payment method within 3 business days.
        </li>
      </ul>
      <p>
        The directory is provided &quot;as-is&quot; and &quot;as-available&quot;, without warranty of completeness, accuracy, or fitness for a particular purpose. To
        correct a listing, use the submit page and include the public page that
        shows the right figure.
      </p>
      <h2 className="mt-2 font-heading text-2xl font-semibold">Governing Law</h2>
      <p>
        These Terms of Service and any dispute arising out of or related to FrameStack are governed by and construed in accordance with the laws of the {operator.governingLaw}, without regard to its conflict of law principles.
      </p>
      <h2 className="mt-2 font-heading text-2xl font-semibold">Operator Contact</h2>
      <p>
        Questions regarding these Terms may be directed to {operator.legalName} at{" "}
        <a className="text-primary underline" href={`mailto:${operator.email}`}>
          {operator.email}
        </a>{" "}
        or {operator.address.formatted}.
      </p>
    </article>
  );
}
