import Link from "next/link";
import { BadgeBuilder } from "@/components/badge-builder";
import { Hero20 } from "@/components/blocks/hero-20";
import { Crumbs } from "@/components/crumbs";
import { tools } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";
import { JsonLd, breadcrumbSchema } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "Listed on FrameStack & Live Evidence Badges",
  description:
    "Embed a live dynamic evidence SVG badge (with real-time receipt count and MCP/API surfaces) or a static Listed on FrameStack badge linking to your verified tool profile.",
  path: "/badge",
  alt: { en: "/badge", zh: "/zh/badge" },
});

export default function BadgePage() {
  const options = tools
    .toSorted((a, b) => a.name.localeCompare(b.name))
    .map((t) => ({ slug: t.slug, name: t.name }));

  return (
    <div className="mx-auto flex max-w-content flex-col gap-10 px-4 py-10">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Directory", path: "/" },
          { name: "Badge", path: "/badge" },
        ])}
      />
      <Crumbs items={[{ name: "Directory", href: "/" }, { name: "Badge" }]} />

      <Hero20
        eyebrow="Vendor assets · Live & static SVG badges"
        title="FrameStack verified badges"
        description={
          <p>
            Verified in the FrameStack directory? Embed a live dynamic evidence badge (auto-updating receipt count and top control surfaces via <code className="font-mono text-xs">/api/badge/&lt;slug&gt;</code>) or a classic static badge on your documentation, GitHub README, or launch page. A backlink is appreciated and never required for listing.
          </p>
        }
        actions={
          <>
            <Link href="/submit" className="btn-secondary rounded-full px-5 text-sm">
              Submit a tool for free
            </Link>
            <Link href="/sponsor" className="btn-primary rounded-full px-5 text-sm">
              Explore sponsor slots
            </Link>
          </>
        }
      />

      <BadgeBuilder tools={options} locale="en" />
    </div>
  );
}
