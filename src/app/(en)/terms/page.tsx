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
      <p>Last updated 8 December 2026.</p>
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
        Vendor listings and human directory browsing are free. Agent MCP/API plans are a separate product offered by {operator.legalName}: $29 monthly, $290 annually, or $599 for lifetime access. Checkout currently operates in Stripe Test Mode. Trial key issuance, API metering, and key delivery remain to be implemented.
      </p>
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
