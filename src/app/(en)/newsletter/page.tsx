import Link from "next/link";
import { Cpu, FileCheck2, GitCompareArrows } from "lucide-react";
import { Hero20 } from "@/components/blocks/hero-20";
import { Crumbs } from "@/components/crumbs";
import { NewsletterForm } from "@/components/newsletter-form";
import { pageMetadata } from "@/lib/metadata";
import { JsonLd, breadcrumbSchema } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "FrameStack Dispatch — Newsletter",
  description:
    "Join the FrameStack Dispatch waitlist for verified AI video MCP server releases, editing API pricing changes, and side-by-side workflow teardowns. Mail is not sent yet.",
  path: "/newsletter",
  alt: { en: "/newsletter", zh: "/zh/newsletter" },
});

export default function NewsletterPage() {
  const pillars = [
    {
      icon: Cpu,
      title: "New MCP servers & agent skills",
      body: "Newly verified MCP bridges for Premiere Pro, DaVinci Resolve, CapCut, FFmpeg, and cloud editing APIs as vendors publish official docs.",
    },
    {
      icon: FileCheck2,
      title: "Pricing & capability diffs",
      body: "Verified changes to free tiers, API rate cards, and NLE timeline exports (XML/FCPXML/EDL) — strictly linked to vendor receipts.",
    },
    {
      icon: GitCompareArrows,
      title: "Stack teardowns & comparisons",
      body: "Concise architecture notes comparing programmatic frameworks, render APIs, and chat editors without paid editorial bias.",
    },
  ];

  return (
    <div className="mx-auto flex max-w-content flex-col gap-10 px-4 py-10">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Directory", path: "/" },
          { name: "Newsletter", path: "/newsletter" },
        ])}
      />
      <Crumbs items={[{ name: "Directory", href: "/" }, { name: "Newsletter" }]} />

      <Hero20
        eyebrow="FrameStack Dispatch · Pre-launch waitlist"
        title="The rack list for AI video builders"
        description={
          <p>
            Verified MCP releases, editing API pricing shifts, and coding-agent video skills worth installing. Mail is coming soon: the form stores your address on the early list and does not send messages yet.
          </p>
        }
        aside={
          <div className="rounded-2xl border border-border/70 bg-background/60 p-5">
            <p className="mb-3 font-mono text-xs uppercase tracking-[0.14em] text-primary">Reserve your spot</p>
            <NewsletterForm />
          </div>
        }
      />

      <section aria-label="What each issue will cover" className="grid gap-4 md:grid-cols-3">
        {pillars.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <div key={pillar.title} className="panel flex flex-col gap-2.5 rounded-2xl p-5">
              <span className="grid size-8 place-items-center rounded-lg border border-border/70 bg-surface-2 text-primary">
                <Icon className="size-4" aria-hidden />
              </span>
              <h2 className="font-heading text-lg font-semibold text-foreground">{pillar.title}</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">{pillar.body}</p>
            </div>
          );
        })}
      </section>

      <p className="text-sm text-muted-foreground">
        Interested in sponsoring an upcoming Dispatch issue? See our{" "}
        <Link href="/sponsor" className="text-primary underline">
          sponsorship policy and slots
        </Link>
        .
      </p>
    </div>
  );
}
