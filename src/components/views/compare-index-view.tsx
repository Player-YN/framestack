import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Faq1 } from "@/components/blocks/faq-1";
import { ComparePicker } from "@/components/compare-picker";
import { Crumbs } from "@/components/crumbs";
import { JobEntry } from "@/components/job-entry";
import { localePrefix, localizePath } from "@/i18n/config";
import { formatTemplate, getDictionary, getLocalizedHub } from "@/i18n/get-dictionary";
import {
  compareIndexEntries,
  compareIndexSections,
  comparePairs,
  compareSlug,
  getTool,
  isIndexedPair,
  score,
  toCompact,
  tools,
} from "@/lib/catalog";
import { getMarket, isMarketLocale, marketComparePath } from "@/lib/markets";
import { compareIndexPageFaq } from "@/lib/page-faq";
import { breadcrumbSchema, faqSchema, itemListSchema, JsonLd } from "@/lib/structured-data";
import type { Locale } from "@/lib/types";

export function CompareIndexView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const p = localePrefix(locale);
  const homePath = localizePath("/", locale);
  const { sections, rest } = compareIndexSections();
  const faq = compareIndexPageFaq(locale);
  const market = isMarketLocale(locale) ? getMarket(locale) : null;

  return (
    <div className="mx-auto flex min-w-0 max-w-content flex-col gap-8 px-4 py-10">
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: dict.ui.directory, path: homePath },
            { name: dict.ui.compare, path: `${p}/compare` },
          ]),
          itemListSchema(
            `${dict.compare.metaTitle} · FrameStack`,
            `${p}/compare`,
            compareIndexEntries().map((e) => ({ name: e.name, path: `${p}${e.path}` })),
          ),
          faqSchema(faq),
        ]}
      />
      <Crumbs items={[{ name: dict.ui.directory, href: homePath }, { name: dict.ui.compare }]} />
      <header className="flex max-w-2xl flex-col gap-3">
        <h1 className="font-heading text-4xl font-semibold">{dict.compare.title}</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">{dict.compare.subtitle}</p>
      </header>

      {market ? (
        <div className="panel flex flex-wrap items-center justify-between gap-3 rounded-2xl border-primary/35 p-4 text-sm">
          <div className="space-y-0.5">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
              {market.nativeName} · {market.ui.choose}
            </p>
            <p className="font-heading text-base font-semibold text-foreground">{market.compare.heading}</p>
          </div>
          <Link href={marketComparePath(market.locale)} className="btn-secondary shrink-0 rounded-full px-4 py-1.5 text-xs">
            {market.compare.slug.replace(/-vs-/g, " vs ")}
            <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden />
          </Link>
        </div>
      ) : null}

      <JobEntry
        locale={locale}
        title={dict.compare.title}
        desc={dict.compare.subtitle}
      />
      <ComparePicker
        tools={tools.map((t) => {
          const c = toCompact(t, locale);
          return {
            slug: c.slug,
            name: c.name,
            host: c.host,
            url: c.url,
            controlSurface: c.controlSurface,
            autonomy: c.autonomy,
            exports: c.exports,
            freeTier: c.freeTier,
            openSource: c.openSource,
            license: c.license,
            ev: c.ev,
          };
        })}
        locale={locale}
        pairSlugs={comparePairs.map((pair) => compareSlug(pair.a, pair.b))}
      />
      {sections.map(({ hub, pairs }) => (
        <section key={hub.slug} className="flex min-w-0 flex-col gap-3">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-heading text-xl font-semibold">
              <Link href={`${p}/category/${hub.slug}`} className="hover:text-primary">
                {getLocalizedHub(hub, locale).title}
              </Link>
            </h2>
            <span className="font-mono text-xs text-muted-foreground">
              {formatTemplate(dict.compare.pairsCount, { count: pairs.length })}
            </span>
          </div>
          <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {pairs.map((pair) => {
              const ta = getTool(pair.a);
              const tb = getTool(pair.b);
              const receipts = (ta ? score(ta) : 0) + (tb ? score(tb) : 0);
              const slug = compareSlug(pair.a, pair.b);
              return (
                <li key={slug}>
                  <Link
                    href={`${p}/compare/${slug}`}
                    className="panel flex h-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm transition-colors hover:border-primary/70"
                  >
                    <div className="flex flex-col gap-0.5">
                      <span className="font-heading font-semibold text-foreground">
                        {ta?.name} vs {tb?.name}
                      </span>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {formatTemplate(dict.tool.receiptsCount, { count: receipts })}
                        {isIndexedPair(slug) ? "" : " · preview"}
                      </span>
                    </div>
                    <ArrowRight className="size-3.5 shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {rest.length ? (
        <section className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-heading text-xl font-semibold">{dict.compare.otherPairs}</h2>
            <span className="font-mono text-xs text-muted-foreground">
              {formatTemplate(dict.compare.pairsCount, { count: rest.length })}
            </span>
          </div>
          <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((pair) => {
              const ta = getTool(pair.a);
              const tb = getTool(pair.b);
              const slug = compareSlug(pair.a, pair.b);
              return (
                <li key={slug}>
                  <Link
                    href={`${p}/compare/${slug}`}
                    className="panel flex h-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm transition-colors hover:border-primary/70"
                  >
                    <span className="font-heading font-semibold text-foreground">
                      {ta?.name} vs {tb?.name}
                    </span>
                    <ArrowRight className="size-3.5 shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
      <Faq1 id="faq" title={dict.home.faqTitle} items={faq} />
    </div>
  );
}
