import Link from "next/link";
import { Faq1 } from "@/components/blocks/faq-1";
import { Crumbs } from "@/components/crumbs";
import { SubmitForm } from "@/components/submit-form";
import { localePrefix, localizePath } from "@/i18n/config";
import { getDictionary, getLocalizedHub } from "@/i18n/get-dictionary";
import { hubs } from "@/lib/catalog";
import { isZhLocale } from "@/lib/offer-matrix";
import { submitPageFaq } from "@/lib/page-faq";
import { resolveAllPaymentLinks } from "@/lib/stripe";
import { JsonLd, breadcrumbSchema, faqSchema } from "@/lib/structured-data";
import type { Locale } from "@/lib/types";

export function SubmitView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const zh = isZhLocale(locale);
  const p = localePrefix(locale);
  const homePath = localizePath("/", locale);
  const faq = submitPageFaq(locale);
  const paymentLinks = resolveAllPaymentLinks();
  // Strip any trailing arrow so we never render duplicate "→ →"
  const cleanPolicyLabel = dict.submit.policyLink.replace(/\s*[→↗]+\s*$/g, "").trim();

  return (
    <div className="mx-auto flex w-full max-w-[1180px] min-w-0 flex-col gap-7 overflow-x-clip px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: dict.ui.directory, path: homePath },
            { name: dict.submit.title, path: `${p}/submit` },
          ]),
          faqSchema(faq),
        ]}
      />
      <Crumbs items={[{ name: dict.ui.directory, href: homePath }, { name: dict.submit.title }]} />

      {/* Clean Compact Header — Zero Prose Wall */}
      <header className="flex flex-col gap-3">
        <div className="flex flex-col items-start gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <span className="inline-flex items-center rounded-full border border-[rgba(185,122,0,0.28)] bg-[#FDF8EC] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#8F5E00]">
            {dict.submit.eyebrow}
          </span>
          <Link
            href={`${p}/terms#review-policy`}
            className="inline-flex flex-wrap items-center gap-1 font-mono text-[12px] font-semibold text-[#4A4F5A] transition-colors hover:text-[#0F1115]"
          >
            <span className="whitespace-nowrap">{zh ? "3 项准入标准 · " : "3-point quality bar · "}</span>
            <span className="whitespace-nowrap">
              <span className="underline underline-offset-4">{cleanPolicyLabel}</span>{" "}
              <span aria-hidden>→</span>
            </span>
          </Link>
        </div>
        <h1 className="font-display text-[32px] font-bold leading-[1.06] tracking-[-0.035em] text-[#0F1115] sm:text-[42px]">
          {dict.submit.title}
        </h1>
        <p className="max-w-2xl text-[15.5px] leading-relaxed text-[#4A4F5A]">
          {zh
            ? "仅需 3 个字段即可发布。右侧实时对比 $0 / $9 / $49 权益变化与卡片预览。"
            : "Only 3 quick fields to launch. Watch exact benefits & your live card update side by side."}
        </p>
      </header>

      <SubmitForm
        categories={hubs.map((h) => ({ slug: h.slug, name: getLocalizedHub(h, locale).title }))}
        locale={locale}
        paymentLinks={paymentLinks}
        studio
      />

      <Faq1 id="faq" title={dict.home.faqTitle} items={faq} />
    </div>
  );
}
