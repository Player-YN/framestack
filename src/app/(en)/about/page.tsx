import Link from "next/link";
import { ArrowRight, CheckCircle2, FileSearch, Layers, Scale, ShieldCheck } from "lucide-react";
import { Hero20 } from "@/components/blocks/hero-20";
import { Crumbs } from "@/components/crumbs";
import { siteConfig } from "@/config/site";
import { hubs, tools } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";
import { JsonLd, breadcrumbSchema } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "About, editorial standards & benchmark methodology",
  description:
    "How FrameStack (operated by ExGrowth LLC) audits AI agent video editing tools: official-page verification criteria for MCP servers, editing APIs, NLE exports, pricing transparency, and editorial independence.",
  path: "/about",
  alt: { en: "/about", zh: "/zh/about" },
});

export default function AboutPage() {
  const { operator } = siteConfig;
  const evidence = tools.reduce((n, t) => n + Object.keys(t.evidence ?? {}).length, 0);
  const mcpCount = tools.filter((t) => t.controlSurface.includes("mcp")).length;
  const apiCount = tools.filter((t) => t.controlSurface.includes("api")).length;

  const rubric = [
    {
      icon: FileSearch,
      title: "1. Control Surface & MCP Verification",
      detail:
        "We inspect each vendor's homepage, API documentation, and official GitHub README to verify whether an agent can drive the tool via MCP server, REST API, SDK, CLI, NLE plugin, or chat interface. Support-chat widgets and unofficial third-party wrappers are removed manually.",
    },
    {
      icon: Layers,
      title: "2. Output & NLE Export Fidelity",
      detail:
        "Video teams need to know whether edits are locked inside rendered MP4 files or can round-trip into Adobe Premiere Pro, DaVinci Resolve, or Final Cut Pro. Premiere XML, FCPXML, EDL, and direct NLE export badges require explicit official-page confirmation.",
    },
    {
      icon: CheckCircle2,
      title: "3. Rendering, Autonomy & Architecture Scan",
      detail:
        "We document autonomy level (copilot vs. agentic vs. autopilot), supported edit operations, input formats, and hosting model (cloud, local, hybrid). Fields drawn from the official-page scan that have not been individually quote-verified are explicitly labeled as official-page scan.",
    },
    {
      icon: Scale,
      title: "4. Pricing & Free-Tier Transparency",
      detail:
        "Free tiers and API pricing rates are marked verified only when written in readable text on the vendor's official pricing or docs page. When pricing is rendered dynamically by JavaScript, gated behind sales calls, or omitted, FrameStack displays Not verified rather than guessing.",
    },
  ];

  return (
    <article className="mx-auto flex max-w-content flex-col gap-12 px-4 py-10">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Directory", path: "/" },
          { name: "About", path: "/about" },
        ])}
      />
      <Crumbs items={[{ name: "Directory", href: "/" }, { name: "About & methodology" }]} />

      <Hero20
        eyebrow={`Editorial standard · Last full audit ${siteConfig.verifiedOn}`}
        title="About FrameStack & benchmark methodology"
        description={
          <p>
            FrameStack is an independent technical directory of AI agent video editing tools: chat editors, MCP servers for Premiere and Resolve, programmatic video APIs, coding-agent skills, and automated rough-cut pipelines. Every verified attribute links to a verbatim sentence on the vendor&apos;s own page — unconfirmed fields stay blank.
          </p>
        }
        actions={
          <>
            <Link href="/tools" className="btn-primary rounded-full">
              Browse verified directory
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link href="/submit" className="btn-secondary rounded-full">
              Submit or update a tool
            </Link>
          </>
        }
        metrics={[
          { value: tools.length, label: "Tools audited" },
          { value: evidence, label: "Vendor-page receipts" },
          { value: `${mcpCount} / ${apiCount}`, label: "MCP / API verified" },
          { value: hubs.length, label: "Workflow hubs" },
        ]}
      />

      <section id="methodology" aria-labelledby="methodology-heading" className="flex scroll-mt-24 flex-col gap-6">
        <div className="max-w-3xl space-y-2">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-primary">Audit rubric</p>
          <h2 id="methodology-heading" className="h2">How attributes are verified</h2>
          <p className="text-base leading-relaxed text-muted-foreground">
            On 4 November 2026 we audited each listed tool&apos;s official homepage, pricing page, documentation, and official README. Subsequent additions and vendor corrections follow the same evidence-first rubric.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {rubric.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="panel flex flex-col gap-3 rounded-2xl p-6">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-border/70 bg-surface-2 text-primary">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <h3 className="font-heading text-lg font-semibold text-foreground">{item.title}</h3>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">{item.detail}</p>
              </div>
            );
          })}
        </div>

        <div className="panel grid gap-4 rounded-2xl p-6 md:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <span className="chip chip-control w-fit">
              <span className="tick">✓</span> Checked per value
            </span>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Control surface, export formats, autonomy, free tier, and API pricing carry a ✓ only when an archived sentence from the vendor&apos;s own page confirms that exact value.
            </p>
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="chip chip-ops w-fit">Official-page scan</span>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Edit operations, input formats, hosting, and pricing model come from the same official-page scan but are not individually quote-checked; each tool page labels them clearly.
            </p>
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="chip chip-unverified w-fit">Not verified</span>
            <p className="text-sm leading-relaxed text-muted-foreground">
              &ldquo;Not verified&rdquo; means we could not confirm the claim on an official page — it is not a negative verdict. &ldquo;Agent features since&rdquo; uses official release notes or initial GitHub repo dates.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="firewall-heading" className="grid gap-6 lg:grid-cols-2">
        <div className="panel flex flex-col gap-3 rounded-2xl p-6">
          <div className="flex items-center gap-2 text-info-verified">
            <ShieldCheck className="size-5" aria-hidden />
            <h2 id="firewall-heading" className="font-heading text-2xl font-semibold text-foreground">
              Editorial independence &amp; commercial firewall
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            FrameStack is sustained through transparent commercial slots (<Link href="/sponsor">homepage sponsorships</Link>), <Link href="/pricing">Agent MCP/API data access plans</Link>, and enterprise video pipeline advisory. Our editorial firewall is absolute:
          </p>
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
            <li>Submitting a tool to the directory is free and reviewed against official pages in queue order.</li>
            <li>Sponsorship never alters tool attributes, verification checkmarks, organic ranking, comparison tables, or MCP/API output.</li>
            <li>Sponsored placements are explicitly labeled <strong className="text-foreground">Sponsored</strong>, carry <code className="font-mono text-xs">rel=&quot;sponsored noopener&quot;</code>, never exceed 30% of the first screen, and Trending #1 is never for sale.</li>
          </ul>
        </div>

        <div className="panel flex flex-col gap-3 rounded-2xl p-6">
          <h2 className="font-heading text-2xl font-semibold text-foreground">Media handling &amp; corrections</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Demo videos are official YouTube uploads embedded with a click-to-load player. Preview images are linked directly from the vendor&apos;s own servers with source attribution; FrameStack does not rehost vendor media.
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            If your team shipped an MCP server, published API pricing, or spotted an outdated attribute, send the exact official URL via the{" "}
            <Link href="/submit">submission form</Link> or email{" "}
            <a href={`mailto:${operator.email}`}>{operator.email}</a>. Every correction is verified against the linked vendor page before updating.
          </p>
          <div className="mt-auto flex flex-wrap gap-2 pt-2">
            <Link href="/sponsor" className="btn-secondary rounded-full px-4 text-sm">
              Sponsorship rules &amp; slots
            </Link>
            <Link href="/contact" className="btn-secondary rounded-full px-4 text-sm">
              Contact &amp; corrections
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="operator-heading" className="grid gap-6 border-t border-border/60 pt-8 md:grid-cols-2">
        <div className="flex flex-col gap-2 text-sm text-muted-foreground">
          <h2 id="operator-heading" className="font-heading text-2xl font-semibold text-foreground">Operator</h2>
          <p>
            FrameStack is operated by{" "}
            <a className="text-primary underline" href={operator.url} target="_blank" rel="noopener noreferrer">
              {operator.legalName}
            </a>{" "}
            ({operator.jurisdiction}).
          </p>
          <p>Principal office: {operator.address.formatted}.</p>
          <p>
            Direct contact:{" "}
            <a className="text-primary underline" href={`mailto:${operator.email}`}>
              {operator.email}
            </a>
          </p>
        </div>

        <div className="flex flex-col gap-2 text-sm text-muted-foreground">
          <h2 className="font-heading text-2xl font-semibold text-foreground">Open-source foundation</h2>
          <p>
            The application started from the MIT-licensed{" "}
            <a className="text-primary underline" href="https://github.com/rohanpatriot/nextjs-directory-boilerplate" target="_blank" rel="noopener noreferrer">
              nextjs-directory-boilerplate
            </a>{" "}
            (copyright 2024 huntsyea): Next.js, TypeScript, Tailwind CSS, and shadcn/ui.
          </p>
        </div>
      </section>
    </article>
  );
}
