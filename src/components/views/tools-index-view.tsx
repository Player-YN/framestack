import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Faq1 } from "@/components/blocks/faq-1";
import { Crumbs } from "@/components/crumbs";
import { DirectoryBrowser } from "@/components/directory-browser";
import { siteConfig } from "@/config/site";
import { localePrefix, localizePath } from "@/i18n/config";
import { formatTemplate, getDictionary, getLocalizedHub } from "@/i18n/get-dictionary";
import { facets, hubs, toCompact, tools, toolsInHub } from "@/lib/catalog";
import { toolsIndexPageFaq } from "@/lib/page-faq";
import { activeFeaturedSponsors } from "@/lib/sponsors";
import { breadcrumbSchema, faqSchema, itemListSchema, JsonLd } from "@/lib/structured-data";
import type { Locale } from "@/lib/types";

/** /tools and /[locale]/tools: bright daylight gallery directory with crawlable SEO pagination & A–Z index. */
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
    <div className="mx-auto flex min-w-0 max-w-[1440px] flex-col gap-6 px-3.5 py-6 sm:px-6 lg:px-8">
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

      <header className="flex flex-col gap-4 rounded-3xl border border-[rgba(15,17,21,0.08)] bg-white px-5 py-5 shadow-[0_12px_32px_-18px_rgba(15,17,21,0.1)] sm:px-7 sm:py-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-3xl space-y-1.5">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#FF3D1F]">
              {formatTemplate(dict.tool.checkedOn, { date: siteConfig.verifiedOn })}
            </p>
            <h1 className="font-display text-3xl font-extrabold tracking-[-0.035em] text-[#0F1115] sm:text-4xl">
              {dict.toolsIndex.title}
            </h1>
            <p className="text-[14.5px] leading-relaxed text-[#4A4F5A] sm:text-[15.5px]">
              {formatTemplate(dict.toolsIndex.subtitle, { count: tools.length })}
            </p>
          </div>
          <dl className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[rgba(15,17,21,0.08)] pt-3 font-mono text-xs sm:border-t-0 sm:pt-0">
            <div>
              <dd className="text-xl font-bold tabular-nums text-[#0F1115]">{tools.length}</dd>
              <dt className="text-[#6B717E]">{dict.toolsIndex.toolsListed}</dt>
            </div>
            <div>
              <dd className="text-xl font-bold tabular-nums text-[#1E4DFF]">{mcp}</dd>
              <dt className="text-[#6B717E]">{dict.toolsIndex.mcpServers}</dt>
            </div>
            <div>
              <dd className="text-xl font-bold tabular-nums text-[#0C6E63]">{api}</dd>
              <dt className="text-[#6B717E]">{dict.toolsIndex.editingApis}</dt>
            </div>
            <div>
              <dd className="text-xl font-bold tabular-nums text-[#0F8B5F]">{free}</dd>
              <dt className="text-[#6B717E]">{dict.toolsIndex.freeTierConfirmed}</dt>
            </div>
          </dl>
        </div>

        <nav
          aria-label={dict.toolsIndex.startFromJob}
          className="flex flex-col gap-2.5 border-t border-[rgba(15,17,21,0.08)] pt-3.5"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B717E]">
              {dict.toolsIndex.startFromJob}
            </span>
            <span className="text-xs text-[#6B717E]">{dict.toolsIndex.startFromJobDesc}</span>
          </div>
          <div className="fs-no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5 pe-10 [mask-image:linear-gradient(to_right,black_calc(100%-40px),transparent)] rtl:[mask-image:linear-gradient(to_left,black_calc(100%-40px),transparent)]">
            {hubs.map((h) => (
              <Link
                key={h.slug}
                href={`${p}/category/${h.slug}`}
                className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-[rgba(15,17,21,0.1)] bg-[#F8F6F1] px-3 text-xs font-semibold text-[#0F1115] transition-colors hover:border-[#0F1115] hover:bg-white"
              >
                <span>{getLocalizedHub(h, locale).title}</span>
                <span className="font-mono text-[10.5px] tabular-nums text-[#6B717E]">
                  {toolsInHub(h.slug).length}
                </span>
              </Link>
            ))}
          </div>
        </nav>
      </header>

      <section id="directory" aria-labelledby="directory-title" className="flex scroll-mt-24 flex-col gap-4">
        <h2 id="directory-title" className="sr-only">
          {dict.ui.filters}
        </h2>
        <DirectoryBrowser
          items={items}
          facets={facets}
          basePath={basePath}
          locale={locale}
          sidebarSponsor={sidebarSponsor}
        />
      </section>

      {/* Crawlable pagination pointer for search engines */}
      {tools.length > 24 ? (
        <nav aria-label="Pagination" className="flex items-center justify-center gap-3 pt-1">
          <a
            href={`${basePath}?page=2#directory`}
            rel="next"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[rgba(15,17,21,0.12)] bg-white px-4 font-mono text-xs font-semibold text-[#0F1115] transition-colors hover:border-[#0F1115] hover:bg-[#F8F6F1]"
          >
            <span>{locale === "zh" ? "下一页（第 2 页）" : "Page 2"}</span>
            <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden />
          </a>
        </nav>
      ) : null}

      <section aria-labelledby="az-title" className="flex flex-col gap-4 border-t border-[rgba(15,17,21,0.08)] pt-8">
        <h2 id="az-title" className="font-display text-xl font-bold tracking-[-0.02em] text-[#0F1115]">
          {dict.toolsIndex.azTitle}
        </h2>
        <ul className="columns-2 gap-6 text-[14.5px] sm:columns-3 lg:columns-4">
          {sorted.map((t) => (
            <li key={t.slug} className="break-inside-avoid py-1">
              <Link
                href={`${p}/tools/${t.slug}`}
                className="text-[#4A4F5A] transition-colors hover:text-[#FF3D1F]"
              >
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
