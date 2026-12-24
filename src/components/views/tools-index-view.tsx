import Link from "next/link";
import { Crumbs } from "@/components/crumbs";
import { DirectoryBrowser } from "@/components/directory-browser";
import { Faq1 } from "@/components/blocks/faq-1";
import { siteConfig } from "@/config/site";
import { localePrefix, localizePath } from "@/i18n/config";
import { formatTemplate, getDictionary, getLocalizedHub } from "@/i18n/get-dictionary";
import { facets, hubs, tools, toCompact, toolsInHub } from "@/lib/catalog";
import { toolsIndexPageFaq } from "@/lib/page-faq";
import { activeFeaturedSponsors } from "@/lib/sponsors";
import { breadcrumbSchema, faqSchema, itemListSchema, JsonLd } from "@/lib/structured-data";
import type { Locale } from "@/lib/types";

/** /tools and /[locale]/tools: static page, client-side URL filters, plus a crawlable A–Z index. */
export function ToolsIndexView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const p = localePrefix(locale);
  const homePath = localizePath("/", locale);
  const basePath = `${p}/tools`;
  const sorted = tools.toSorted((a, b) => a.name.localeCompare(b.name));
  const items = tools.map((t) => toCompact(t, locale));
  const mcp = tools.filter((t) => t.controlSurface.includes("mcp")).length;
  const api = tools.filter((t) => t.controlSurface.includes("api")).length;
  const free = tools.filter((t) => t.freeTier === true).length;
  const faq = toolsIndexPageFaq(locale);
  const sidebarSponsor = activeFeaturedSponsors()[0] ?? null;

  return (
    <div className="mx-auto flex min-w-0 max-w-content flex-col gap-6 px-4 py-6">
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: dict.ui.directory, path: homePath },
            { name: dict.nav.tools, path: basePath },
          ]),
          itemListSchema(
            dict.toolsIndex.metaTitle,
            basePath,
            sorted.map((t) => ({ name: t.name, path: `${p}/tools/${t.slug}` })),
          ),
          faqSchema(faq),
        ]}
      />
      <Crumbs items={[{ name: dict.ui.directory, href: homePath }, { name: dict.nav.tools }]} />

      <header className="flex flex-col gap-4 rounded-2xl border border-border/60 bg-surface-1 px-5 py-5 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-3xl space-y-1.5">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-primary">
              {formatTemplate(dict.tool.checkedOn, { date: siteConfig.verifiedOn })}
            </p>
            <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
              {dict.toolsIndex.title}
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              {formatTemplate(dict.toolsIndex.subtitle, { count: tools.length })}
            </p>
          </div>
          <dl className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border/50 pt-3 font-mono text-xs sm:border-t-0 sm:pt-0">
            <div><dd className="text-lg font-semibold text-foreground tabular-nums">{tools.length}</dd><dt className="text-muted-foreground">{dict.toolsIndex.toolsListed}</dt></div>
            <div><dd className="text-lg font-semibold text-info-control tabular-nums">{mcp}</dd><dt className="text-muted-foreground">{dict.toolsIndex.mcpServers}</dt></div>
            <div><dd className="text-lg font-semibold text-info-autonomy tabular-nums">{api}</dd><dt className="text-muted-foreground">{dict.toolsIndex.editingApis}</dt></div>
            <div><dd className="text-lg font-semibold text-info-price tabular-nums">{free}</dd><dt className="text-muted-foreground">{dict.toolsIndex.freeTierConfirmed}</dt></div>
          </dl>
        </div>

        <nav aria-label={dict.toolsIndex.startFromJob} className="flex flex-col gap-2 border-t border-border/50 pt-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              {dict.toolsIndex.startFromJob}
            </span>
            <span className="text-xs text-muted-foreground">{dict.toolsIndex.startFromJobDesc}</span>
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {hubs.map((h) => (
              <Link
                key={h.slug}
                href={`${p}/category/${h.slug}`}
                className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-background/50 px-3 text-xs font-medium text-foreground/85 transition-colors hover:border-primary/60 hover:text-foreground"
              >
                <span>{getLocalizedHub(h, locale).title}</span>
                <span className="font-mono text-[11px] text-muted-foreground">{toolsInHub(h.slug).length}</span>
              </Link>
            ))}
          </div>
        </nav>
      </header>

      <section id="directory" aria-labelledby="directory-title" className="flex scroll-mt-24 flex-col gap-4">
        <h2 id="directory-title" className="sr-only">{dict.ui.filters}</h2>
        <DirectoryBrowser items={items} facets={facets} basePath={basePath} locale={locale} sidebarSponsor={sidebarSponsor} />
      </section>
      <section aria-labelledby="az-title" className="flex flex-col gap-3 border-t border-border/60 pt-8">
        <h2 id="az-title" className="font-heading text-xl font-semibold">{dict.toolsIndex.azTitle}</h2>
        <ul className="columns-2 gap-6 text-base sm:columns-3 lg:columns-4">
          {sorted.map((t) => (
            <li key={t.slug} className="break-inside-avoid py-1">
              <Link href={`${p}/tools/${t.slug}`} className="text-muted-foreground hover:text-primary">
                {t.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <Faq1 id="faq" title={dict.home.faqTitle} items={faq} />
    </div>
  );
}
