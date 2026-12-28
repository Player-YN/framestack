import { Check, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { Fragment } from "react";
import {
  DIFF_MATRIX_TIERS,
  OFFER_BANDS,
  OFFER_BENEFITS,
  PLAN_ENTITLEMENTS,
  buildCheckoutHref,
  formatOfferPrice,
} from "@/lib/offer-matrix";
import { cn } from "@/lib/utils";

/**
 * Crystal-clear side-by-side SaaS feature comparison matrix:
 * Free $0 | $9 | $29 | $49 ★ | $199/30d | $299 Surge
 * Loud 14px dark ink labels (#0F1115), vivid emerald checkmarks, crisp muted X marks,
 * and champagne-ivory highlighted flagship column.
 */
export function TierDiffTable({
  prefix,
  zh = false,
  toolName,
  websiteUrl,
  className,
}: {
  prefix: string;
  zh?: boolean;
  toolName?: string;
  websiteUrl?: string;
  className?: string;
}) {
  return (
    <section
      id="compare-tiers"
      aria-labelledby="tier-diff-heading"
      className={cn(
        "w-full min-w-0 max-w-full overflow-hidden rounded-3xl border border-[#0F1115]/10 bg-white shadow-[0_14px_38px_-22px_rgba(15,17,21,0.14)]",
        className,
      )}
    >
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#0F1115]/[0.08] bg-[#F8F6F1] px-5 py-5 sm:px-7">
        <div className="space-y-1">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#B97A00]">
            {zh ? "全量权益逐项对比" : "Side-by-Side Benefit Matrix"}
          </p>
          <h2 id="tier-diff-heading" className="font-display text-2xl font-bold tracking-tight text-[#0F1115]">
            {zh ? "每一分钱多解锁了什么，一眼看清" : "See exactly what every dollar unlocks"}
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0F8B5F]/25 bg-[#E9F6F0] px-3 py-1 font-mono text-[11px] font-semibold text-[#0F8B5F]">
          <Check className="size-3.5 stroke-[2.5]" aria-hidden />
          {zh ? "一次性买断 · 无自动续费" : "One-time pricing · Zero auto-renew"}
        </span>
      </div>

      <div className="fs-scrollbar w-full min-w-0 max-w-full overflow-x-auto">
        <table className="w-full min-w-[820px] border-collapse text-start">
          <thead>
            <tr className="border-b border-[#0F1115]/[0.08]">
              <th className="sticky start-0 z-10 w-[290px] bg-white px-5 py-4 text-start text-[13px] font-bold uppercase tracking-[0.06em] text-[#4A4F5A] sm:px-6">
                {zh ? "权益项目" : "Deliverable"}
              </th>
              {DIFF_MATRIX_TIERS.map((tierKey) => {
                const spec = PLAN_ENTITLEMENTS[tierKey];
                const isFlagship = tierKey === "launch-geo-pack";
                const isSurge = tierKey === "launch-surge-bundle";
                return (
                  <th
                    key={tierKey}
                    scope="col"
                    className={cn(
                      "px-3 py-4 text-center align-bottom",
                      isFlagship && "border-x border-[rgba(185,122,0,0.28)] bg-[#FDF8EC]",
                    )}
                  >
                    <div className="flex flex-col items-center gap-1">
                      {isFlagship ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FF3D1F] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
                          <Sparkles className="size-2.5" aria-hidden />
                          {zh ? "推荐" : "POPULAR"}
                        </span>
                      ) : isSurge ? (
                        <span className="rounded-full bg-[#0F1115] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
                          10/10
                        </span>
                      ) : (
                        <span className="h-[19px]" aria-hidden />
                      )}
                      <span className="font-display text-[19px] font-bold leading-none text-[#0F1115] tabular-nums">
                        {formatOfferPrice(spec.priceCents)}
                        {tierKey === "featured-sponsor-30d" ? (
                          <span className="font-mono text-[11px] font-medium text-[#6B717E]">/30d</span>
                        ) : null}
                      </span>
                      <span className="whitespace-nowrap text-[12px] font-semibold text-[#4A4F5A]">
                        {tierKey === "free"
                          ? zh
                            ? "免费排队"
                            : "Free"
                          : tierKey === "instant-skip"
                            ? zh
                              ? "插队上线"
                              : "Instant"
                            : tierKey === "express-dofollow"
                              ? zh
                                ? "零广告"
                                : "Ad-Free"
                              : tierKey === "launch-geo-pack"
                                ? zh
                                  ? "Launch & GEO"
                                  : "Launch & GEO"
                                : tierKey === "featured-sponsor-30d"
                                  ? zh
                                    ? "精选轮播"
                                    : "Featured TV"
                                  : zh
                                    ? "爆发全案"
                                    : "Surge"}
                      </span>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {OFFER_BANDS.map((band) => {
              const rows = OFFER_BENEFITS.filter((b) => b.band === band.id);
              return (
                <Fragment key={band.id}>
                  <tr className="border-y border-[#0F1115]/[0.06] bg-[#F8F6F1]">
                    <td
                      colSpan={DIFF_MATRIX_TIERS.length + 1}
                      className="px-5 py-2.5 font-mono text-[11.5px] font-bold uppercase tracking-[0.08em] text-[#4A4F5A] sm:px-6"
                    >
                      {zh ? band.labelZh : band.label}
                    </td>
                  </tr>
                  {rows.map((benefit) => (
                    <tr
                      key={benefit.id}
                      className="border-b border-[#0F1115]/[0.06] transition-colors hover:bg-[#FAF8F4]"
                    >
                      <th
                        scope="row"
                        className="sticky start-0 z-10 bg-white px-5 py-3.5 text-start font-normal sm:px-6"
                      >
                        <p className="text-[14px] font-semibold leading-snug text-[#0F1115]">
                          {zh ? benefit.labelZh : benefit.label}
                        </p>
                      </th>
                      {DIFF_MATRIX_TIERS.map((tierKey) => {
                        const cell = PLAN_ENTITLEMENTS[tierKey].perks[benefit.id];
                        const isFlagship = tierKey === "launch-geo-pack";
                        return (
                          <td
                            key={tierKey}
                            className={cn(
                              "px-2 py-3.5 text-center align-middle",
                              isFlagship && "border-x border-[rgba(185,122,0,0.22)] bg-[#FDF8EC]/70",
                            )}
                          >
                            {cell.status === "included" ? (
                              <span className="inline-flex size-7 items-center justify-center rounded-full bg-[#0F8B5F] text-white shadow-[0_2px_6px_-2px_rgba(15,139,95,0.5)]">
                                <Check className="size-4 stroke-[2.75]" aria-label={zh ? "包含" : "Included"} />
                              </span>
                            ) : (
                              <span className="inline-flex size-7 items-center justify-center rounded-full bg-[#F3F1EC] text-[#9A9FA9]">
                                <X className="size-3.5 stroke-[2.25]" aria-label={zh ? "不包含" : "Not included"} />
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </Fragment>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="bg-[#FAF8F4]">
              <td className="sticky start-0 z-10 bg-[#FAF8F4] px-5 py-4 text-[13px] font-semibold text-[#4A4F5A] sm:px-6">
                {zh ? "立即选择方案" : "Choose your plan"}
              </td>
              {DIFF_MATRIX_TIERS.map((tierKey) => {
                const isFlagship = tierKey === "launch-geo-pack";
                const href =
                  tierKey === "free"
                    ? `${prefix}/submit`
                    : buildCheckoutHref(prefix, {
                        plan: tierKey,
                        name: toolName,
                        url: websiteUrl,
                      });
                return (
                  <td
                    key={tierKey}
                    className={cn(
                      "px-2.5 py-4 text-center",
                      isFlagship && "border-x border-[rgba(185,122,0,0.28)] bg-[#FDF8EC]",
                    )}
                  >
                    <Link
                      href={href}
                      className={cn(
                        "inline-flex h-9 w-full items-center justify-center whitespace-nowrap rounded-full px-3 text-[12.5px] font-semibold transition-all",
                        isFlagship
                          ? "bg-[#FF3D1F] text-white shadow-[0_6px_16px_-6px_rgba(255,61,31,0.55)] hover:bg-[#DF2B10]"
                          : tierKey === "launch-surge-bundle"
                            ? "bg-[#0F1115] text-white hover:bg-[#232730]"
                            : "border border-[#0F1115]/18 bg-white text-[#0F1115] hover:border-[#0F1115]",
                      )}
                    >
                      {tierKey === "free"
                        ? zh
                          ? "免费提交"
                          : "Start Free"
                        : zh
                          ? "去结账 →"
                          : "Select →"}
                    </Link>
                  </td>
                );
              })}
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
