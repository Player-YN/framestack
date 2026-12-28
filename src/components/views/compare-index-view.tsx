import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Faq1 } from "@/components/blocks/faq-1";
import { ComparePicker } from "@/components/compare-picker";
import { Crumbs } from "@/components/crumbs";
import { ToolLogoPad } from "@/components/hotlink-image";
import { JobEntry } from "@/components/job-entry";
import { localePrefix, localizePath } from "@/i18n/config";
import { formatTemplate, getDictionary, getLocalizedHub } from "@/i18n/get-dictionary";
import {
  compareIndexEntries,
  compareIndexSections,
  comparePairs,
  compareSlug,
  getTool,
  hostOf,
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
    <div className="mx-auto flex min-w-0 max-w-[1440px] flex-col gap-8 px-3.5 py-9 sm:px-6 lg:px-8">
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

      <header className="flex max-w-2xl flex-col gap-2.5">
        <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#FF3D1F]">
          {dict.compare.eyebrow}
        </p>
        <h1 className="font-display text-4xl font-extrabold tracking-[-0.035em] text-[#0F1115]">
          {dict.compare.title}
        </h1>
        <p className="text-[15px] leading-relaxed text-[#4A4F5A]">{dict.compare.subtitle}</p>
      </header>

      {market ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#FF3D1F]/22 bg-[#FDF8EC] p-4 text-sm">
          <div className="space-y-0.5">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#FF3D1F]">
              {market.nativeName} · {market.ui.choose}
            </p>
            <p className="font-display text-base font-bold text-[#0F1115]">{market.compare.heading}</p>
          </div>
          <Link href={marketComparePath(market.locale)} className="btn-secondary shrink-0 rounded-full px-4 py-1.5 text-xs">
            <span>{market.compare.slug.replace(/-vs-/g, " vs ")}</span>
            <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden />
          </Link>
        </div>
      ) : null}

      <JobEntry locale={locale} title={dict.compare.title} desc={dict.compare.subtitle} />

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
          <div className="flex items-baseline justify-between gap-2 border-b border-[rgba(15,17,21,0.08)] pb-2">
            <h2 className="font-display text-xl font-bold text-[#0F1115]">
              <Link href={`${p}/category/${hub.slug}`} className="hover:text-[#FF3D1F]">
                {getLocalizedHub(hub, locale).title}
              </Link>
            </h2>
            <span className="font-mono text-xs tabular-nums text-[#6B717E]">
              {formatTemplate(dict.compare.pairsCount, { count: pairs.length })}
            </span>
          </div>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {pairs.map((pair) => {
              const ta = getTool(pair.a);
              const tb = getTool(pair.b);
              const receipts = (ta ? score(ta) : 0) + (tb ? score(tb) : 0);
              const slug = compareSlug(pair.a, pair.b);
              return (
                <li key={slug}>
                  <Link
                    href={`${p}/compare/${slug}`}
                    className="group flex h-full items-center justify-between gap-3 rounded-2xl border border-[rgba(15,17,21,0.08)] bg-white px-4 py-3.5 shadow-[0_8px_22px_-16px_rgba(15,17,21,0.1)] transition-[border-color,transform] hover:-translate-y-0.5 hover:border-[#FF3D1F]/50"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex shrink-0 -space-x-2">
                        {ta ? <ToolLogoPad host={hostOf(ta.url)} name={ta.name} size={32} /> : null}
                        {tb ? (
                          <ToolLogoPad
                            host={hostOf(tb.url)}
                            name={tb.name}
                            size={32}
                            className="ring-2 ring-white"
                          />
                        ) : null}
                      </div>
                      <div className="min-w-0">
                        <span className="block truncate font-display text-[14.5px] font-bold text-[#0F1115] group-hover:text-[#FF3D1F]">
                          {ta?.name} vs {tb?.name}
                        </span>
                        <span className="block font-mono text-[11px] tabular-nums text-[#6B717E]">
                          {formatTemplate(dict.tool.receiptsCount, { count: receipts })}
                          {isIndexedPair(slug) ? "" : " · preview"}
                        </span>
                      </div>
                    </div>
                    <ArrowRight className="size-4 shrink-0 text-[#6B717E] transition-transform group-hover:translate-x-0.5 group-hover:text-[#FF3D1F] rtl:rotate-180" aria-hidden />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      {rest.length ? (
        <section className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-2 border-b border-[rgba(15,17,21,0.08)] pb-2">
            <h2 className="font-display text-xl font-bold text-[#0F1115]">{dict.compare.otherPairs}</h2>
            <span className="font-mono text-xs tabular-nums text-[#6B717E]">
              {formatTemplate(dict.compare.pairsCount, { count: rest.length })}
            </span>
          </div>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((pair) => {
              const ta = getTool(pair.a);
              const tb = getTool(pair.b);
              const slug = compareSlug(pair.a, pair.b);
              return (
                <li key={slug}>
                  <Link
                    href={`${p}/compare/${slug}`}
                    className="group flex h-full items-center justify-between gap-3 rounded-2xl border border-[rgba(15,17,21,0.08)] bg-white px-4 py-3.5 text-sm shadow-[0_8px_22px_-16px_rgba(15,17,21,0.1)] transition-colors hover:border-[#FF3D1F]/50"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex shrink-0 -space-x-2">
                        {ta ? <ToolLogoPad host={hostOf(ta.url)} name={ta.name} size={22} /> : null}
                        {tb ? (
                          <ToolLogoPad
                            host={hostOf(tb.url)}
                            name={tb.name}
                            size={22}
                            className="ring-2 ring-white"
                          />
                        ) : null}
                      </div>
                      <span className="truncate font-display font-bold text-[#0F1115] group-hover:text-[#FF3D1F]">
                        {ta?.name} vs {tb?.name}
                      </span>
                    </div>
                    <ArrowRight className="size-3.5 shrink-0 text-[#6B717E] group-hover:text-[#FF3D1F] rtl:rotate-180" aria-hidden />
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
