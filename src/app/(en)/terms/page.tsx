import { Crumbs } from "@/components/crumbs";
import { pageMetadata } from "@/lib/metadata";
import { JsonLd, breadcrumbSchema } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "Terms",
  description: "Terms for using the FrameStack directory. Prices are snapshots, not quotes.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <article className="mx-auto flex max-w-reading flex-col gap-4 px-gutter py-10">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Directory", path: "/" },
          { name: "Terms", path: "/terms" },
        ])}
      />
      <Crumbs items={[{ name: "Directory", href: "/" }, { name: "Terms" }]} />
      <h1 className="font-heading text-5xl">Terms</h1>
      <p>Last updated 3 November 2026.</p>
      <p>
        FrameStack is a reference directory. Names, star counts, licenses, and
        prices are snapshots from public pages on the date shown on each listing.
        A vendor can change a rate the same day. Do not treat a figure here as a
        quote, an invoice, or an offer from the vendor or from Runway.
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
        Vendor listings and human directory browsing are free. Agent MCP/API plans are a separate product: $29 monthly, $290 annually, or $599 for lifetime access. Checkout currently operates in Stripe Test Mode. Trial key issuance, API metering, and key delivery remain to be implemented.
      </p>
      <p>
        The directory is provided as-is, without warranty of completeness. To
        correct a listing, use the submit page and include the public page that
        shows the right figure.
      </p>
    </article>
  );
}
