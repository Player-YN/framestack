import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Faq1 } from "@/components/blocks/faq-1";
import { Crumbs } from "@/components/crumbs";
import { ToolLogoPad } from "@/components/hotlink-image";
import { localePrefix, localizePath } from "@/i18n/config";
import { formatTemplate, getDictionary } from "@/i18n/get-dictionary";
import { clampWords, hostOf, summaryFor, tools } from "@/lib/catalog";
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
    <div className="mx-auto flex max-w-[1440px] flex-col gap-7 px-3.5 py-9 sm:px-6 lg:px-8">
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: dict.ui.directory, path: homePath },
            { name: dict.ui.alternatives, path: `${p}/alternatives` },
          ]),
          itemListSchema(
            dict.alternatives.metaTitle,
            `${p}/alternatives`,
            sorted.map((t) => ({
              name: formatTemplate(dict.compare.alternativesLink, { name: t.name }),
              path: `${p}/alternatives/${t.slug}`,
            })),
          ),
          faqSchema(faq),
        ]}
      />
      <Crumbs items={[{ name: dict.ui.directory, href: homePath }, { name: dict.ui.alternatives }]} />

      <header className="flex max-w-2xl flex-col gap-2.5">
        <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#FF3D1F]">
          {dict.alternatives.eyebrow}
        </p>
        <h1 className="font-display text-4xl font-extrabold tracking-[-0.035em] text-[#0F1115]">
          {dict.alternatives.title}
        </h1>
        <p className="text-[15px] leading-relaxed text-[#4A4F5A]">{dict.alternatives.subtitle}</p>
      </header>

      <ul className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {sorted.map((t) => (
          <li key={t.slug}>
            <Link
              href={`${p}/alternatives/${t.slug}`}
              className="group flex h-full flex-col justify-between gap-2.5 rounded-2xl border border-[rgba(15,17,21,0.08)] bg-white p-4 shadow-[0_8px_22px_-16px_rgba(15,17,21,0.1)] transition-[border-color,transform,box-shadow] hover:-translate-y-0.5 hover:border-[#FF3D1F]/50 hover:shadow-[0_16px_34px_-18px_rgba(15,17,21,0.16)]"
            >
              <div className="flex items-start gap-3">
                <ToolLogoPad host={hostOf(t.url)} name={t.name} size={36} />
                <div className="min-w-0 flex-1">
                  <span className="block font-display text-[15.5px] font-bold leading-snug text-[#0F1115] group-hover:text-[#FF3D1F]">
                    {formatTemplate(dict.compare.alternativesLink, { name: t.name })}
                  </span>
                  <span className="mt-1 line-clamp-2 block text-[13px] leading-relaxed text-[#4A4F5A]">
                    {clampWords(summaryFor(t, locale), 120)}
                  </span>
                </div>
              </div>
              <span className="mt-auto inline-flex items-center gap-1 self-end font-mono text-[11px] font-semibold text-[#6B717E] group-hover:text-[#FF3D1F]">
                <span>{locale === "zh" ? "查看替代" : "See options"}</span>
                <ArrowRight className="size-3 rtl:rotate-180" aria-hidden />
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <Faq1 id="faq" title={dict.home.faqTitle} items={faq} />
    </div>
  );
}
