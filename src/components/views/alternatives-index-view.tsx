import Link from "next/link";
import { Faq1 } from "@/components/blocks/faq-1";
import { Crumbs } from "@/components/crumbs";
import { localePrefix, localizePath } from "@/i18n/config";
import { formatTemplate, getDictionary } from "@/i18n/get-dictionary";
import { clampWords, summaryFor, tools } from "@/lib/catalog";
import { alternativesIndexPageFaq } from "@/lib/page-faq";
import { breadcrumbSchema, faqSchema, itemListSchema, JsonLd } from "@/lib/structured-data";
import type { Locale } from "@/lib/types";

export function AlternativesIndexView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const p = localePrefix(locale);
  const homePath = localizePath("/", locale);
  const sorted = tools.toSorted((a, b) => a.name.localeCompare(b.name));
  const faq = alternativesIndexPageFaq(locale);

  return (
    <div className="mx-auto flex max-w-content flex-col gap-6 px-gutter py-10">
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: dict.ui.directory, path: homePath },
            { name: dict.ui.alternatives, path: `${p}/alternatives` },
          ]),
          itemListSchema(
            dict.alternatives.metaTitle,
            `${p}/alternatives`,
            sorted.map((t) => ({ name: formatTemplate(dict.compare.alternativesLink, { name: t.name }), path: `${p}/alternatives/${t.slug}` })),
          ),
          faqSchema(faq),
        ]}
      />
      <Crumbs items={[{ name: dict.ui.directory, href: homePath }, { name: dict.ui.alternatives }]} />
      <h1 className="font-heading text-4xl font-semibold">{dict.alternatives.title}</h1>
      <p className="max-w-2xl text-sm text-muted-foreground">{dict.alternatives.subtitle}</p>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {sorted.map((t) => (
          <li key={t.slug}>
            <Link
              href={`${p}/alternatives/${t.slug}`}
              className="flex h-full flex-col gap-2 rounded-md border border-border bg-card px-4 py-3 transition-colors hover:border-primary"
            >
              <span className="font-heading text-lg font-semibold leading-tight">
                {formatTemplate(dict.compare.alternativesLink, { name: t.name })}
              </span>
              <span className="line-clamp-2 text-sm text-muted-foreground">{clampWords(summaryFor(t, locale), 140)}</span>
            </Link>
          </li>
        ))}
      </ul>
      <Faq1 id="faq" title={dict.home.faqTitle} items={faq} />
    </div>
  );
}
