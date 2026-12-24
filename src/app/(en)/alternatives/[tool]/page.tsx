import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { notFound } from "next/navigation";
import { AdSenseUnit } from "@/components/adsense-unit";
import { AttrBadge, NotVerified } from "@/components/attr-badge";
import { Faq1 } from "@/components/blocks/faq-1";
import { Crumbs } from "@/components/crumbs";
import { SponsorCard } from "@/components/sponsor-card";
import { ToolCard } from "@/components/tool-card";
import { isAffiliateTool, outboundLink } from "@/lib/affiliates";
import { alternativesFor, compareSlug, getTool, hasEvidence, hostOf, relatedPairs, summaryFor, toCompact, tools } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";
import { alternativesPageFaq } from "@/lib/page-faq";
import { activeAlternativesSponsor } from "@/lib/sponsors";
import { breadcrumbSchema, faqSchema, itemListSchema, JsonLd } from "@/lib/structured-data";

export const dynamicParams = false;

export function generateStaticParams() {
  return tools.map((t) => ({ tool: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ tool: string }> }) {
  const { tool: slug } = await params;
  const tool = getTool(slug);
  if (!tool) return {};
  return pageMetadata({
    title: `${tool.name} alternatives for AI video editing`,
    description: `Tools similar to ${tool.name}, ranked by shared hub and control surface (MCP, API, CLI, plugin). Attributes checked against official pages.`,
    path: `/alternatives/${slug}`,
  });
}

export default async function AlternativesPage({ params }: { params: Promise<{ tool: string }> }) {
  const { tool: slug } = await params;
  const tool = getTool(slug);
  if (!tool) notFound();
  const alts = alternativesFor(tool, 12);
  const cards = alts.map((entry) => toCompact(entry, "en"));
  const pairs = relatedPairs(tool);
  const relatedLabels = [
    tool.name,
    ...pairs.map((pair) => {
      const other = getTool(pair.a === slug ? pair.b : pair.a);
      return `${tool.name} vs ${other?.name}`;
    }),
  ];
  const faq = alternativesPageFaq({ name: tool.name, alternatives: cards, relatedLabels });
  const siteOut = outboundLink(tool, "site", "alt_baseline");
  const pricingOut = tool.pricingUrl ? outboundLink(tool, "pricing", "alt_baseline") : null;
  const primaryHub = tool.categories[0];
  const altSponsor = activeAlternativesSponsor(primaryHub, tool.slug) ?? null;
  const suppressAds = Boolean(altSponsor || isAffiliateTool(tool.slug) || tool.paidTier || tool.adFree);
  return (
    <div className="mx-auto flex max-w-content flex-col gap-6 px-4 py-8">
      <JsonLd
        data={[
          breadcrumbSchema([{ name: "Directory", path: "/" }, { name: tool.name, path: `/tools/${slug}` }, { name: "Alternatives", path: `/alternatives/${slug}` }]),
          itemListSchema(`${tool.name} alternatives`, `/alternatives/${slug}`, alts.map((t) => ({ name: t.name, path: `/tools/${t.slug}` }))),
          faqSchema(faq),
        ]}
      />
      <Crumbs items={[{ name: "Directory", href: "/" }, { name: tool.name, href: `/tools/${slug}` }, { name: "Alternatives" }]} />
      <header className="flex max-w-3xl flex-col gap-2">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-primary">Verified alternatives</p>
        <h1 className="font-heading text-4xl font-semibold sm:text-5xl">{tool.name} alternatives</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">Ranked by shared hub, then shared control surface. {alts.length} tools.</p>
      </header>

      <section aria-label={`${tool.name} baseline profile`} className="panel flex flex-col justify-between gap-5 rounded-2xl p-6 lg:flex-row lg:items-center">
        <div className="flex max-w-2xl flex-col gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-primary">Baseline tool</span>
            <span className="font-mono text-xs text-muted-foreground">· {hostOf(tool.url)} · Verified {tool.verified_at}</span>
          </div>
          <p className="text-sm leading-relaxed text-foreground/90">{summaryFor(tool, "en")}</p>
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {tool.controlSurface.length ? (
              tool.controlSurface.map((v) => (
                <AttrBadge key={v} value={v} locale="en" kind="control" evidence={hasEvidence(tool, "controlSurface", v)} />
              ))
            ) : (
              <NotVerified locale="en" />
            )}
            {tool.freeTier === true ? (
              <AttrBadge value="Free tier" raw locale="en" kind="price" evidence={hasEvidence(tool, "freeTier")} />
            ) : null}
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-start gap-2 lg:items-end">
          <div className="flex flex-wrap items-center gap-2">
            <a href={siteOut.href} target="_blank" rel={siteOut.rel} className="btn-primary rounded-full px-4 py-2 text-sm">
              Visit {tool.name}
              <ExternalLink className="size-3.5" aria-hidden />
            </a>
            {pricingOut ? (
              <a href={pricingOut.href} target="_blank" rel={pricingOut.rel} className="btn-secondary rounded-full px-4 py-2 text-sm">
                Pricing ↗
              </a>
            ) : null}
            <Link href={`/tools/${slug}`} className="inline-flex min-h-9 items-center gap-1 px-2 text-sm font-medium text-primary underline-offset-4 hover:underline">
              Full evidence profile
              <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </div>
          {siteOut.isAffiliate ? (
            <p className="font-mono text-[11px] text-muted-foreground">
              Partner link · Rankings &amp; evidence stay independent.
              {siteOut.promoCode ? (
                <>
                  {" "}· Partner code:{" "}
                  <code className="select-all font-semibold text-primary">{siteOut.promoCode}</code>
                </>
              ) : null}
            </p>
          ) : null}
        </div>
      </section>

      {/* A1: Top Sponsored Alternative */}
      <SponsorCard
        variant="banner"
        sponsor={altSponsor}
        locale="en"
        slotLabel={`alternatives:${primaryHub ?? "global"}`}
        houseCta={{
          badge: "Top Sponsored Alternative · Open",
          priceTag: "$89 / 30d",
          title: `Feature your ${tool.name} alternative at the top of this page`,
          body: "Category Sponsors appear across matching /alternatives and /compare pages for 30 days (one-time pass, zero auto-renew).",
          ctaLabel: "Sponsor this category ($89)",
          href: "/sponsor#category-sponsor",
        }}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((t) => (
          <ToolCard key={t.slug} tool={t} />
        ))}
      </div>

      <nav aria-label="Related pages" className="flex flex-col gap-3">
        <h2 className="h2">Related pages</h2>
        <div className="flex flex-wrap gap-2">
          <Link href={`/tools/${slug}`} className="btn-secondary rounded-full text-sm">{tool.name}</Link>
          {pairs.map((pair) => {
            const other = getTool(pair.a === slug ? pair.b : pair.a);
            return (
              <Link key={compareSlug(pair.a, pair.b)} href={`/compare/${compareSlug(pair.a, pair.b)}`} className="btn-secondary rounded-full text-sm">
                {tool.name} vs {other?.name}
              </Link>
            );
          })}
        </div>
      </nav>
      <section className="panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 text-sm">
        <div className="max-w-xl space-y-1">
          <p className="font-heading text-base font-semibold text-foreground">
            Building a {tool.name} alternative for AI video workflows?
          </p>
          <p className="text-muted-foreground">
            Submit your tool for free evidence-based verification or inquire about capped, clearly labeled homepage sponsor slots.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/submit" className="btn-secondary rounded-full px-4 py-2 text-sm">Submit a listing</Link>
          <Link href="/sponsor" className="btn-primary rounded-full px-4 py-2 text-sm">See sponsor slots</Link>
        </div>
      </section>
      {/* A2: Conditional lower-fold AdSense unit */}
      <AdSenseUnit slotKey="alternatives" suppressed={suppressAds} locale="en" />

      <Faq1 id="faq" title="FAQ" description="Answers repeat the alternatives, card values, and related links already listed on this page." items={faq} />
    </div>
  );
}
