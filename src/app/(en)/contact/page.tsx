import Link from "next/link";
import { ArrowRight, Briefcase, Code2, FileCheck2, Megaphone } from "lucide-react";
import { Hero20 } from "@/components/blocks/hero-20";
import { CopyButton } from "@/components/copy-button";
import { Crumbs } from "@/components/crumbs";
import { siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/metadata";
import { JsonLd, breadcrumbSchema } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "Contact, sponsorships & enterprise advisory",
  description:
    "Reach FrameStack and its operator ExGrowth LLC for listing corrections, vendor sponsorships, Verified Express setup, or enterprise video pipeline advisory.",
  path: "/contact",
  alt: { en: "/contact", zh: "/zh/contact" },
});

function mailtoHref(email: string, subject: string, bodyLines: string[]) {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join("\n"))}`;
}

export default function ContactPage() {
  const { operator } = siteConfig;

  const tracks = [
    {
      icon: Megaphone,
      title: "Vendor sponsorships & launch slots",
      description:
        "Homepage Featured cards, Trending #2/#3 placements, newsletter mentions, or category sponsorship calendars.",
      primary: {
        href: mailtoHref(operator.email, "FrameStack Sponsorship Inquiry", [
          "Site: FrameStack",
          "Target placement (Featured / Trending #2 / Trending #3 / Bundle / Custom):",
          "Product name & URL:",
          "Preferred start window:",
        ]),
        label: "Email sponsorship desk",
      },
      secondary: { href: "/sponsor", label: "View slots & rules" },
    },
    {
      icon: FileCheck2,
      title: "Tool listings & attribute corrections",
      description:
        "Submit a new AI video tool for free review, or send an official documentation URL to verify a newly launched MCP server, API, or free tier.",
      primary: {
        href: "/submit",
        label: "Open submission form",
        internal: true,
      },
      secondary: {
        href: mailtoHref(operator.email, "FrameStack Listing Correction", [
          "Tool name / FrameStack URL:",
          "Attribute to update:",
          "Official vendor page URL confirming the value:",
        ]),
        label: "Email a correction",
      },
    },
    {
      icon: Code2,
      title: "Verified Express & official setup (48h)",
      description:
        "Expedited 48-business-hour documentation review, MCP/CLI evidence verification, and official vendor setup formatting. Organic rankings are never sold.",
      primary: {
        href: "/sponsor#express",
        label: "View Verified Express",
        internal: true,
      },
      secondary: {
        href: mailtoHref(operator.email, "FrameStack Verified Express Inquiry", [
          "Site: FrameStack",
          "Product name & URL:",
          "Official docs / pricing / MCP / CLI URLs to verify:",
        ]),
        label: "Ask before booking",
      },
    },
    {
      icon: Briefcase,
      title: "Enterprise video pipeline & MCP advisory",
      description:
        "Independent stack evaluation for engineering and media teams selecting video APIs or designing Premiere, Resolve, and FFmpeg MCP workflows.",
      primary: {
        href: mailtoHref(operator.email, "FrameStack Enterprise Video Pipeline & MCP Advisory", [
          "Company / Team:",
          "Current editing or rendering workflow:",
          "Target stack (MCP / Cloud Render API / NLE automation):",
          "Timeline & key questions:",
        ]),
        label: "Inquire about advisory",
      },
      secondary: { href: "/about#methodology", label: "Read our rubric" },
    },
  ];

  return (
    <article className="mx-auto flex max-w-content flex-col gap-10 px-4 py-10">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Directory", path: "/" },
          { name: "Contact", path: "/contact" },
        ])}
      />
      <Crumbs items={[{ name: "Directory", href: "/" }, { name: "Contact" }]} />

      <Hero20
        eyebrow={`Direct desk · ${operator.legalName}`}
        title="Contact FrameStack"
        description={
          <div className="flex flex-col gap-4">
            <p>
              Choose the right channel below for vendor sponsorships, evidence corrections, Verified Express setup, or enterprise video pipeline advisory. Every message goes directly to the FrameStack team at{" "}
              <a className="text-primary underline" href={`mailto:${operator.email}`}>
                {operator.email}
              </a>
              .
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <a href={`mailto:${operator.email}`} className="btn-primary rounded-full px-5 text-sm">
                Email {operator.email}
                <ArrowRight className="size-4" aria-hidden />
              </a>
              <CopyButton text={operator.email} label="Copy email" copiedLabel="Email copied" className="rounded-full" />
            </div>
          </div>
        }
      />

      <section aria-label="Inquiry tracks" className="grid gap-4 md:grid-cols-2">
        {tracks.map((track) => {
          const Icon = track.icon;
          return (
            <div key={track.title} className="panel flex flex-col justify-between gap-4 rounded-2xl p-6">
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-border/70 bg-surface-2 text-primary">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <h2 className="font-heading text-xl font-semibold text-foreground">{track.title}</h2>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">{track.description}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 border-t border-border/50 pt-4">
                {track.primary.internal ? (
                  <Link href={track.primary.href} className="btn-primary rounded-full px-4 py-2 text-sm">
                    {track.primary.label}
                    <ArrowRight className="size-3.5" aria-hidden />
                  </Link>
                ) : (
                  <a href={track.primary.href} className="btn-primary rounded-full px-4 py-2 text-sm">
                    {track.primary.label}
                    <ArrowRight className="size-3.5" aria-hidden />
                  </a>
                )}
                {track.secondary.href.startsWith("mailto:") ? (
                  <a href={track.secondary.href} className="btn-secondary rounded-full px-4 py-2 text-sm">
                    {track.secondary.label}
                  </a>
                ) : (
                  <Link href={track.secondary.href} className="btn-secondary rounded-full px-4 py-2 text-sm">
                    {track.secondary.label}
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </section>

      <section aria-labelledby="operator-contact-heading" className="rounded-2xl border border-border/70 bg-surface-1 p-6 text-sm text-muted-foreground">
        <h2 id="operator-contact-heading" className="font-heading text-lg font-semibold text-foreground">
          Operated by {operator.legalName}
        </h2>
        <p className="mt-1">{operator.jurisdiction}</p>
        <p className="mt-1">Principal Office: {operator.address.formatted}</p>
        <p className="mt-1">
          Company website:{" "}
          <a className="text-primary underline" href={operator.url} target="_blank" rel="noopener noreferrer">
            {operator.url}
          </a>
        </p>
      </section>
    </article>
  );
}
