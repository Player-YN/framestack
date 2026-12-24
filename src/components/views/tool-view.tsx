import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import { AdSenseUnit } from "@/components/adsense-unit";
import { AttrBadge, fieldKind, KindDot, Legend, NotVerified } from "@/components/attr-badge";
import { Faq1 } from "@/components/blocks/faq-1";
import { Hero20 } from "@/components/blocks/hero-20";
import { Crumbs } from "@/components/crumbs";
import { DemoMedia } from "@/components/demo-media";
import { MarketToolEditorialSection } from "@/components/market/market-view";
import { PromoCodePill } from "@/components/promo-code-pill";
import { SectionHeader } from "@/components/section-header";
import { SponsorCard } from "@/components/sponsor-card";
import { ToolCard } from "@/components/tool-card";
import { ToolOfficialResources } from "@/components/tool-official-resources";
import { localePrefix, localizePath } from "@/i18n/config";
import { formatTemplate, getDictionary, getLocalizedHub, getToolTranslation } from "@/i18n/get-dictionary";
import { outboundLink } from "@/lib/affiliates";
import { alternativesFor, compareSlug, getHub, getTool, hasEvidence, hostOf, relatedPairs, score, summaryFor, toCompact } from "@/lib/catalog";
import { fl, vl } from "@/lib/labels";
import { getMarketTool, isMarketLocale } from "@/lib/markets";
import { attributeEvidence, toolAttributeGroups, toolFreeTierValue, toolOpenSourceText, toolPageFaq } from "@/lib/page-faq";
import { activeAlternativesSponsor, isSponsoredToolSlug } from "@/lib/sponsors";
import { breadcrumbSchema, faqSchema, JsonLd, softwareSchema } from "@/lib/structured-data";
import type { Locale, Tool } from "@/lib/types";

export function ToolView({ tool, locale }: { tool: Tool; locale: Locale }) {
  const dict = getDictionary(locale);
  const zh = locale === "zh";
  const p = localePrefix(locale);
  const homePath = localizePath("/", locale);
  const hub = getHub(tool.categories[0]);
  const summary = summaryFor(tool, locale);
  const toolOverlay = getToolTranslation(tool.slug, locale);
  const groups = toolAttributeGroups(tool);
  const evKey = (field: string, v: string) => attributeEvidence(tool, field, v, hasEvidence);
  const hubsShown = tool.categories.flatMap((c) => {
    const h = getHub(c);
    return h ? [{ slug: c, label: getLocalizedHub(h, locale).title }] : [];
  });
  const pairs = relatedPairs(tool);
  const compareLabels = pairs.map((pair) => {
    const other = getTool(pair.a === tool.slug ? pair.b : pair.a);
    return `${tool.name} vs ${other?.name}`;
  });
  const cards = alternativesFor(tool).slice(0, 3).map((entry) => toCompact(entry, locale));
  const faq = toolPageFaq({ tool, locale, evidence: hasEvidence, hubLabels: hubsShown.map((h) => h.label), compareLabels, cards });
  const siteOut = outboundLink(tool, "site", "tool_hero");
  const pricingOut = tool.pricingUrl ? outboundLink(tool, "pricing", "tool_hero") : null;
  const isPaid = Boolean(tool.paidTier || tool.adFree);
  const isSponsored = isSponsoredToolSlug(tool.slug);
  const suppressAds = isPaid || isSponsored || siteOut.isAffiliate;
  const sponsoredAlt = !isPaid && !isSponsored ? activeAlternativesSponsor(hub?.slug, tool.slug) ?? null : null;
  const showClaimBar = !isPaid && !isSponsored && (Boolean(tool.freeNofollow) || !siteOut.isAffiliate);
  const claimHref = `${p}/sponsor?tool=${encodeURIComponent(tool.slug)}#launch-packs`;
  const hasMarketGuide = isMarketLocale(locale) && Boolean(getMarketTool(locale, tool.slug));

  return (
    <article className="mx-auto flex max-w-content flex-col gap-12 px-4 py-8">
      <JsonLd
        data={[
          softwareSchema(tool, summary),
          breadcrumbSchema([
            { name: dict.ui.directory, path: homePath },
            ...(hub ? [{ name: getLocalizedHub(hub, locale).title, path: `${p}/category/${hub.slug}` }] : []),
            { name: tool.name, path: `${p}/tools/${tool.slug}` },
          ]),
          faqSchema(faq),
        ]}
      />
      <Crumbs
        items={[
          { name: dict.ui.directory, href: homePath },
          ...(hub ? [{ name: getLocalizedHub(hub, locale).title, href: `${p}/category/${hub.slug}` }] : []),
          { name: tool.name },
        ]}
      />

      {showClaimBar ? (
        <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-primary/35 bg-surface-1/90 px-4 py-2.5 text-xs sm:px-5">
          <p className="flex items-center gap-2 text-foreground/90">
            <Sparkles className="size-3.5 shrink-0 text-primary" aria-hidden />
            <span>{formatTemplate(dict.tool.claimBar, { name: tool.name })}</span>
          </p>
          <Link
            href={claimHref}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-primary/50 bg-primary/12 px-3 py-1 font-mono text-[11px] font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            {dict.tool.claimCta}
            <ArrowRight className="size-3 rtl:rotate-180" aria-hidden />
          </Link>
        </div>
      ) : null}

      <Hero20
        eyebrow={hostOf(tool.url)}
        title={tool.name}
        description={
          <div className="flex flex-col gap-4">
            <p className="text-base leading-relaxed text-foreground/85 sm:text-lg">{summary}</p>
            {toolOverlay?.localizedNote && !hasMarketGuide ? (
              <p className="rounded-xl border border-primary/30 bg-surface-1/80 px-3.5 py-2.5 text-sm leading-relaxed text-muted-foreground">
                {toolOverlay.localizedNote}
              </p>
            ) : null}
            <div className="flex flex-wrap gap-1">
              {hubsShown.map((h) => (
                <Link key={h.slug} href={`${p}/category/${h.slug}`} className="chip chip-cat hover:border-zinc-500">
                  {h.label}
                </Link>
              ))}
            </div>
          </div>
        }
        actions={
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap gap-3">
              <a href={siteOut.href} target="_blank" rel={siteOut.rel} className="btn-primary rounded-full">
                {dict.tool.officialSite} ↗
              </a>
              {pricingOut ? (
                <a href={pricingOut.href} target="_blank" rel={pricingOut.rel} className="btn-secondary rounded-full">
                  {dict.tool.pricingPage} ↗
                </a>
              ) : null}
              {siteOut.promoCode ? (
                <PromoCodePill code={siteOut.promoCode} slug={tool.slug} locale={locale} />
              ) : null}
            </div>
            <p className="font-mono text-[11px] text-muted-foreground">
              {siteOut.isAffiliate ? (
                <>
                  {dict.tool.affiliateNote} (
                  <Link href={`${p}/about#methodology`} className="underline">
                    {dict.ui.about}
                  </Link>
                  )
                </>
              ) : (
                formatTemplate(dict.tool.independentNote, { date: tool.verified_at })
              )}
            </p>
          </div>
        }
        aside={
          tool.demo ? (
            <DemoMedia demo={tool.demo} name={tool.name} locale={locale} />
          ) : (
            <div className="grid aspect-video place-items-center rounded-2xl border border-dashed border-border text-sm text-muted-foreground">
              {dict.tool.noDemo}
            </div>
          )
        }
        metrics={[
          {
            label: fl("freeTier", locale),
            value: tool.freeTier === true ? <AttrBadge value={toolFreeTierValue(locale)} raw locale={locale} kind="price" evidence={hasEvidence(tool, "freeTier")} /> : <NotVerified locale={locale} />,
          },
          { label: fl("openSource", locale), value: <span className="font-mono text-base">{toolOpenSourceText(tool, locale)}</span> },
          {
            label: fl("agent_features_since", locale),
            value: tool.agent_features_since ? (
              <span dir="ltr" className="font-mono text-base [unicode-bidi:isolate]" title={tool.agent_features_source ?? undefined}>
                {tool.agent_features_since}
              </span>
            ) : (
              <NotVerified locale={locale} />
            ),
          },
          { label: fl("verified_at", locale), value: <span dir="ltr" className="font-mono text-base [unicode-bidi:isolate]">{tool.verified_at}</span> },
        ]}
      />

      <section
        aria-label={dict.tool.verifiedReceipts}
        className="panel grid gap-4 rounded-2xl border border-info-verified/25 bg-surface-1/85 p-5 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="flex flex-col gap-1.5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-info-verified">
            {dict.tool.verifiedReceipts}
          </span>
          <div className="flex items-center gap-2 font-heading text-lg font-semibold text-foreground">
            <ShieldCheck className="size-5 shrink-0 text-info-verified" aria-hidden />
            <span>{formatTemplate(dict.tool.receiptsCount, { count: score(tool) })}</span>
          </div>
          <span className="font-mono text-xs text-muted-foreground">
            {formatTemplate(dict.tool.checkedOn, { date: tool.verified_at })}
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            {fl("controlSurface", locale)}
          </span>
          <div className="flex flex-wrap gap-1">
            {tool.controlSurface.length ? (
              tool.controlSurface.map((v) => (
                <AttrBadge key={v} value={v} locale={locale} kind="control" evidence={evKey("controlSurface", v)} />
              ))
            ) : (
              <NotVerified locale={locale} />
            )}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            {fl("exports", locale)}
          </span>
          <div className="flex flex-wrap gap-1">
            {tool.exports.length ? (
              tool.exports.slice(0, 4).map((v) => (
                <AttrBadge key={v} value={v} locale={locale} kind="export" evidence={evKey("exports", v)} />
              ))
            ) : (
              <NotVerified locale={locale} />
            )}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            {fl("autonomy", locale)}
          </span>
          <div className="flex flex-wrap gap-1">
            {tool.autonomy ? (
              <AttrBadge value={tool.autonomy} locale={locale} kind="autonomy" evidence={evKey("autonomy", tool.autonomy)} />
            ) : (
              <NotVerified locale={locale} />
            )}
          </div>
        </div>
      </section>

      {hasMarketGuide && isMarketLocale(locale) ? (
        <MarketToolEditorialSection locale={locale} slug={tool.slug} />
      ) : null}

      <ToolOfficialResources tool={tool} locale={locale} />

      <section className="flex flex-col gap-4">
        <SectionHeader
          title={dict.tool.attributesTitle}
          desc={dict.tool.attributesDesc}
        />
        <Legend locale={locale} />
        <div className="grid gap-4 md:grid-cols-2">
          {groups.map((group) => {
            const evidences = group.rows.flatMap((row) =>
              row.verified ? row.values.flatMap((v) => (evKey(row.field, v) ? [{ field: row.field, v, ev: evKey(row.field, v)! }] : [])) : [],
            );
            const anyVerified = group.rows.some((r) => r.verified);
            return (
              <div key={group.title} className="panel flex flex-col gap-4 p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="h3">{zh ? group.titleZh : group.title}</h3>
                  <span className={anyVerified ? "font-mono text-[10px] text-info-verified" : "font-mono text-[10px] text-muted-foreground"}>
                    {anyVerified ? dict.tool.checkedPerValue : dict.tool.officialScan}
                  </span>
                </div>
                {group.rows.map((row) => (
                  <div key={row.field} className="flex flex-col gap-1.5">
                    <p className="meta flex items-center gap-1.5">
                      <KindDot kind={fieldKind[row.field] ?? "ops"} />
                      {fl(row.field, locale)}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {row.values.length ? (
                        row.values.map((v) => (
                          <AttrBadge key={v} value={v} locale={locale} kind={fieldKind[row.field] ?? "ops"} evidence={row.verified ? evKey(row.field, v) : undefined} />
                        ))
                      ) : (
                        <NotVerified locale={locale} />
                      )}
                    </div>
                  </div>
                ))}
                {evidences.length ? (
                  <details className="receipt">
                    <summary className="cursor-pointer text-xs font-medium">
                      {formatTemplate(dict.tool.showEvidence, { count: evidences.length })}
                    </summary>
                    <ul className="mt-2 flex flex-col gap-2">
                      {evidences.map((e) => (
                        <li key={`${e.field}-${e.v}`} className="text-xs leading-relaxed text-[#5e5348]">
                          <span className="font-mono text-[#241c14]">{vl(e.v, locale)}</span>{" "}
                          <span dir="ltr" lang="en" className="[unicode-bidi:isolate]">
                            “…{e.ev}…”
                          </span>
                        </li>
                      ))}
                    </ul>
                  </details>
                ) : null}
              </div>
            );
          })}
        </div>
        <p className="text-xs text-muted-foreground">
          {dict.tool.evidenceFootnote}
          {tool.note ? ` ${tool.note}` : ""}
        </p>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border/70 bg-surface-1/75 px-5 py-4 text-sm">
          <div className="space-y-0.5">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary">
              {formatTemplate(dict.tool.representTitle, { name: tool.name })}
            </p>
            <p className="text-muted-foreground">{dict.tool.representDesc}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
            <Link href={`${p}/submit`} className="rounded-full border border-border bg-surface-2 px-3.5 py-2 text-foreground transition-colors hover:border-primary/70">
              {dict.tool.suggestFix}
            </Link>
            <Link href={`${p}/badge?tool=${encodeURIComponent(tool.slug)}`} className="rounded-full border border-border bg-surface-2 px-3.5 py-2 text-foreground transition-colors hover:border-primary/70">
              {dict.tool.embedBadge}
            </Link>
            <Link href={claimHref} className="rounded-full bg-primary px-3.5 py-2 font-semibold text-primary-foreground transition-transform hover:-translate-y-px">
              {dict.tool.upgradeCta}
            </Link>
          </div>
        </div>
      </section>

      {sponsoredAlt ? (
        <SponsorCard
          variant="inline"
          sponsor={sponsoredAlt}
          locale={locale}
          slotLabel={`tool-alt:${hub?.slug ?? "global"}`}
        />
      ) : null}

      <AdSenseUnit slotKey="tool" suppressed={suppressAds} locale={locale} />

      {pairs.length ? (
        <section className="flex flex-col gap-3">
          <SectionHeader title={dict.tool.compareSection} />
          <div className="flex flex-wrap gap-2">
            {pairs.map((pair, index) => (
              <Link
                key={compareSlug(pair.a, pair.b)}
                href={`${p}/compare/${compareSlug(pair.a, pair.b)}`}
                className="btn-secondary rounded-full text-sm"
              >
                {compareLabels[index]}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {cards.length ? (
        <section className="flex flex-col gap-3">
          <div className="flex items-end justify-between">
            <SectionHeader title={formatTemplate(dict.tool.alternativesTitle, { name: tool.name })} />
            <Link href={`${p}/alternatives/${tool.slug}`} className="font-mono text-xs text-primary">
              {dict.tool.allAlternatives}
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {cards.map((t) => (
              <ToolCard key={t.slug} tool={t} locale={locale} />
            ))}
          </div>
        </section>
      ) : null}

      <Faq1
        id="faq"
        title={dict.home.faqTitle}
        description={dict.tool.faqDesc}
        items={faq}
      />
    </article>
  );
}
