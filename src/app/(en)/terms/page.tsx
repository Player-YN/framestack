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
      <p>Last updated 12 December 2026.</p>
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
        Vendor submissions and human directory browsing are free. Separate commercial products offered by {operator.legalName} include the Fast-Track &amp; Rich SEO/GEO Profile ($49 one-time, zero auto-renewal) and the Featured Sponsor Slot ($149 for 30 days, max 2 site-wide, zero auto-renewal). Some outbound links to software vendors may include affiliate tracking links, which are disclosed and never influence organic rankings or verified attributes.
      </p>
      <h2 id="review-policy" className="mt-4 scroll-mt-24 font-heading text-2xl font-semibold">
        Listing &amp; Editorial Review Policy
      </h2>
      <ul className="list-disc space-y-1.5 pl-5">
        <li>
          <strong>3-Point Eligibility &amp; Rejection Criteria:</strong> Submitted products must (1) expose a verifiable agent/programmatic interface (<code>MCP</code>, <code>API</code>, <code>CLI</code>, <code>SDK</code>, <code>Agent Skill</code>, or <code>NLE plugin</code>) or be a dedicated video editor with publicly documented edit operations and export formats; (2) provide login-free public docs AND a live pricing page (or open-source license) supporting at least 3 primary-source evidence checks; and (3) link only live, non-404 URLs. Closed generic web wrappers without interfaces or pricing pages, dead URLs, deceptive clones, and off-topic sites are rejected regardless of payment status.
        </li>
        <li>
          <strong>Free Listing Queue:</strong> Free submissions submitted on <code>/submit</code> enter bi-weekly/monthly editorial review batches (2–3 weeks, no guaranteed SLA). Approved free listings receive a standard English card with a <code>rel=&quot;nofollow ugc&quot;</code> external link. Displaying our optional{" "}
          <a className="text-primary underline" href="/badge">Listed on FrameStack badge</a> moves eligible free submissions into the weekly review queue without guaranteeing approval.
        </li>
        <li>
          <strong>Editorial Firewall on Paid Plans:</strong> Purchasing the Fast-Track &amp; Rich SEO/GEO Profile ($49) delivers a 48-business-hour audit SLA, permanent <code>dofollow</code> link (<code>rel=&quot;noopener&quot;</code>), bilingual EN+ZH card, demo/MCP setup formatting, and priority sync into <code>framestack-mcp</code> &amp; open datasets. Purchasing a Featured Sponsor Slot ($149 / 30 days) adds a labeled Sponsored card across Homepage, 1 Category Hub, and relevant alternatives pages (<code>rel=&quot;sponsored noopener&quot;</code>). Neither purchase buys approval of ineligible tools, fabricated checkmarks, or higher organic rank.
        </li>
        <li>
          <strong>Corrections &amp; Delisting:</strong> Vendors or copyright holders may request factual updates, evidence corrections, or removal anytime by emailing{" "}
          <a className="text-primary underline" href={`mailto:${operator.email}`}>{operator.email}</a> with public source links.
        </li>
      </ul>
      <h2 className="mt-2 font-heading text-2xl font-semibold">Billing, Refunds &amp; Cancellations</h2>
      <p>
        All paid products are one-time purchases with no automatic renewal. Payments are processed by Stripe and include a downloadable receipt.
      </p>
      <ul className="list-disc space-y-1.5 pl-5">
        <li>
          <strong>Featured Sponsor Slot ($149 / 30d):</strong> 100% refund if submitted creative or tool fails eligibility review before launch; pro-rated refund for any calendar days a paid placement is not displayed.
        </li>
        <li>
          <strong>Fast-Track &amp; Rich SEO/GEO Profile ($49):</strong> 100% refund if the submitted tool does not meet eligibility criteria or if our editorial team does not publish the review within 48 business hours of receiving public documentation URLs.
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
          <strong>Pre-Sales Verification:</strong> Before purchasing, buyers may inspect real slot availability and placement previews on <code>/sponsor</code>, review criteria above, and our verification rubric on <code>/about</code>. Pre-sales inquiries sent to{" "}
          <a className="text-primary underline" href={`mailto:${operator.email}`}>{operator.email}</a> are answered within 24 business hours.
        </li>
        <li>
          <strong>After-Sales Fulfillment &amp; SLA:</strong> Automated Stripe receipts and confirmation emails from <code>{operator.email}</code> dispatch upon payment completion. Fast-Track profiles publish within 48 business hours (plus 1 free spec update within 12 months); Sponsor placements are scheduled and confirmed with the buyer prior to publication.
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
