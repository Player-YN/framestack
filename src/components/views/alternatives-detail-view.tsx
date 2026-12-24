import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { AdSenseUnit } from "@/components/adsense-unit";
import { AttrBadge, NotVerified } from "@/components/attr-badge";
import { Faq1 } from "@/components/blocks/faq-1";
import { Crumbs } from "@/components/crumbs";
import { SponsorCard } from "@/components/sponsor-card";
import { ToolCard } from "@/components/tool-card";
import { localePrefix, localizePath } from "@/i18n/config";
import { formatTemplate, getDictionary } from "@/i18n/get-dictionary";
import { isAffiliateTool, outboundLink } from "@/lib/affiliates";
import { alternativesFor, compareSlug, getTool, hasEvidence, hostOf, relatedPairs, summaryFor, toCompact } from "@/lib/catalog";
import { alternativesPageFaq } from "@/lib/page-faq";
import { activeAlternativesSponsor } from "@/lib/sponsors";
import { breadcrumbSchema, faqSchema, itemListSchema, JsonLd } from "@/lib/structured-data";
import type { Locale, Tool } from "@/lib/types";

export function AlternativesDetailView({ tool, locale }: { tool: Tool; locale: Locale }) {
  const dict = getDictionary(locale);
  const p = localePrefix(locale);
  const homePath = localizePath("/", locale);
  const slug = tool.slug;
  const alts = alternativesFor(tool, 12);
  const cards = alts.map((entry) => toCompact(entry, locale));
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
          breadcrumbSchema([
            { name: dict.ui.directory, path: homePath },
            { name: tool.name, path: `${p}/tools/${slug}` },
            { name: dict.ui.alternatives, path: `${p}/alternatives/${slug}` },
          ]),
          itemListSchema(
            formatTemplate(dict.compare.alternativesLink, { name: tool.name }),
            `${p}/alternatives/${slug}`,
            alts.map((t) => ({ name: t.name, path: `${p}/tools/${t.slug}` })),
          ),
          faqSchema(faq),
        ]}
      />
      <Crumbs
        items={[
          { name: dict.ui.directory, href: homePath },
          { name: tool.name, href: `${p}/tools/${slug}` },
          { name: dict.ui.alternatives },
        ]}
      />
      <header className="flex max-w-3xl flex-col gap-2">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-primary">{dict.alternatives.eyebrow}</p>
        <h1 className="font-heading text-4xl font-semibold sm:text-5xl">
          {formatTemplate(dict.compare.alternativesLink, { name: tool.name })}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          {formatTemplate(dict.alternatives.rankedBy, { count: alts.length })}
        </p>
      </header>

      <section aria-label={tool.name} className="panel flex flex-col justify-between gap-5 rounded-2xl p-6 lg:flex-row lg:items-center">
        <div className="flex max-w-2xl flex-col gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-primary">{dict.alternatives.baselineTool}</span>
            <span dir="ltr" className="font-mono text-xs text-muted-foreground [unicode-bidi:isolate]">
              · {hostOf(tool.url)} · {tool.verified_at}
            </span>
          </div>
          <p className="text-sm leading-relaxed text-foreground/90">{summaryFor(tool, locale)}</p>
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {tool.controlSurface.length ? (
              tool.controlSurface.map((v) => (
                <AttrBadge key={v} value={v} locale={locale} kind="control" evidence={hasEvidence(tool, "controlSurface", v)} />
              ))
            ) : (
              <NotVerified locale={locale} />
            )}
            {tool.freeTier === true ? (
              <AttrBadge value={dict.tool.freeTier} raw locale={locale} kind="price" evidence={hasEvidence(tool, "freeTier")} />
            ) : null}
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-start gap-2 lg:items-end">
          <div className="flex flex-wrap items-center gap-2">
            <a href={siteOut.href} target="_blank" rel={siteOut.rel} className="btn-primary rounded-full px-4 py-2 text-sm">
              {formatTemplate(dict.compare.visitTool, { name: tool.name })}
              <ExternalLink className="size-3.5" aria-hidden />
            </a>
            {pricingOut ? (
              <a href={pricingOut.href} target="_blank" rel={pricingOut.rel} className="btn-secondary rounded-full px-4 py-2 text-sm">
                {dict.compare.pricingLink} ↗
              </a>
            ) : null}
            <Link href={`${p}/tools/${slug}`} className="inline-flex min-h-9 items-center gap-1 px-2 text-sm font-medium text-primary underline-offset-4 hover:underline">
              {dict.compare.fullProfile}
              <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden />
            </Link>
          </div>
          {siteOut.isAffiliate ? (
            <p className="font-mono text-[11px] text-muted-foreground">
              {dict.tool.affiliateNote}
              {siteOut.promoCode ? (
                <>
                  {" "}·{" "}
                  <code dir="ltr" className="select-all font-semibold text-primary [unicode-bidi:isolate]">{siteOut.promoCode}</code>
                </>
              ) : null}
            </p>
          ) : null}
        </div>
      </section>

      <SponsorCard
        variant="banner"
        sponsor={altSponsor}
        locale={locale}
        slotLabel={`alternatives:${primaryHub ?? "global"}`}
        houseCta={{
          badge: dict.hub.sponsorBadge,
          priceTag: "$89 / 30d",
          title: formatTemplate(dict.alternatives.sponsorTitle, { name: tool.name }),
          body: dict.alternatives.sponsorBody,
          ctaLabel: dict.hub.sponsorCta,
          href: `${p}/sponsor#category-sponsor`,
        }}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((t) => (
          <ToolCard key={t.slug} tool={t} locale={locale} />
        ))}
      </div>

      <nav aria-label={dict.alternatives.relatedPages} className="flex flex-col gap-3">
        <h2 className="h2">{dict.alternatives.relatedPages}</h2>
        <div className="flex flex-wrap gap-2">
          <Link href={`${p}/tools/${slug}`} className="btn-secondary rounded-full text-sm">{tool.name}</Link>
          {pairs.map((pair) => {
            const other = getTool(pair.a === slug ? pair.b : pair.a);
            return (
              <Link key={compareSlug(pair.a, pair.b)} href={`${p}/compare/${compareSlug(pair.a, pair.b)}`} className="btn-secondary rounded-full text-sm">
                {tool.name} vs {other?.name}
              </Link>
            );
          })}
        </div>
      </nav>
      <section className="panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 text-sm">
        <div className="max-w-xl space-y-1">
          <p className="font-heading text-base font-semibold text-foreground">
            {formatTemplate(dict.alternatives.buildingAlt, { name: tool.name })}
          </p>
          <p className="text-muted-foreground">{dict.alternatives.buildingAltDesc}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`${p}/submit`} className="btn-secondary rounded-full px-4 py-2 text-sm">{dict.hub.submitFree}</Link>
          <Link href={`${p}/sponsor`} className="btn-primary rounded-full px-4 py-2 text-sm">{dict.hub.seeSponsorSlots}</Link>
        </div>
      </section>
      <AdSenseUnit slotKey="alternatives" suppressed={suppressAds} locale={locale} />

      <Faq1 id="faq" title={dict.home.faqTitle} description={dict.tool.faqDesc} items={faq} />
    </div>
  );
}
