"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check, Database, Sparkles, X, Zap } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { DUR_MICRO, SPRING_TACTILE } from "@/lib/motion-tokens";
import {
  OFFER_BENEFITS,
  PLAN_ENTITLEMENTS,
  buildCheckoutHref,
  computeTierDelta,
  formatOfferPrice,
  type OfferTierKey,
} from "@/lib/offer-matrix";
import type { SlotAvailabilityInfo } from "@/lib/sponsors";
import { cn } from "@/lib/utils";

export type PricingGoalTab = "launch" | "sponsor" | "bundle";

const GOALS: ReadonlyArray<{ id: PricingGoalTab; label: string; labelZh: string }> = [
  { id: "launch", label: "Launch Listing", labelZh: "极速上线与 GEO" },
  { id: "sponsor", label: "Ongoing Sponsorship", labelZh: "原生赞助席位" },
  { id: "bundle", label: "Bundles & Data", labelZh: "全案包与数据集" },
] as const;

/**
 * True SaaS-grade 3-column Pricing Grid with Goal Switcher:
 * - Card 1 (Launch tab): Embedded $9 <-> $29 live toggle with animated `+ UNLOCKED` badges!
 * - Card 2 (Center Flagship): $49 Launch & GEO Pack (MOST POPULAR, bold 14px-15px dark ink!)
 * - Card 3: $199 / 30d Featured TV Banner + Pin (live capped 2/2 inventory!)
 * Every CTA links directly to `/checkout?plan=<id>` forwarding any live preview inputs.
 */
export function SaasPricingGrid({
  prefix,
  zh = false,
  featuredAvailability,
  toolName,
  websiteUrl,
  claimToolSlug,
}: {
  prefix: string;
  zh?: boolean;
  featuredAvailability: SlotAvailabilityInfo;
  toolName?: string;
  websiteUrl?: string;
  claimToolSlug?: string;
}) {
  const reduced = useReducedMotion();
  const tabId = useId();
  const [goal, setGoal] = useState<PricingGoalTab>("launch");
  const [entryTier, setEntryTier] = useState<"instant-skip" | "express-dofollow">("express-dofollow");
  const [entryToggled, setEntryToggled] = useState(false);
  const openFeatured = Math.max(0, featuredAvailability.capacity - featuredAvailability.bookedCount);

  useEffect(() => {
    function syncFromHash() {
      const hash = window.location.hash.replace(/^#/, "");
      if (hash === "category-sponsor" || hash === "quarterly-pass") setGoal("sponsor");
      else if (hash === "bundles" || hash === "agency-5-pack") setGoal("bundle");
      else if (hash === "launch-packs" || hash === "fast-track" || hash === "featured") setGoal("launch");
    }
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  const entryDelta = computeTierDelta(
    entryTier,
    entryToggled ? (entryTier === "express-dofollow" ? "instant-skip" : "express-dofollow") : null,
  );
  const entryUnlockedSet = new Set(entryDelta.unlocked);

  function checkoutUrl(plan: OfferTierKey, oto = false) {
    return buildCheckoutHref(prefix, {
      plan,
      oto,
      tool: claimToolSlug || undefined,
      name: toolName || undefined,
      url: websiteUrl || undefined,
    });
  }

  return (
    <section id="launch-packs" className="min-w-0 max-w-full scroll-mt-24 overflow-x-clip">
      <div id="fast-track" className="sr-only scroll-mt-24" aria-hidden />
      {goal !== "sponsor" ? (
        <>
          <div id="category-sponsor" className="sr-only scroll-mt-24" aria-hidden />
          <div id="quarterly-pass" className="sr-only scroll-mt-24" aria-hidden />
        </>
      ) : null}
      {goal !== "bundle" ? (
        <>
          <div id="bundles" className="sr-only scroll-mt-24" aria-hidden />
          <div id="agency-5-pack" className="sr-only scroll-mt-24" aria-hidden />
        </>
      ) : null}

      {/* Goal Switcher */}
      <div className="mb-5 flex min-w-0 flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label={zh ? "选择购买目标" : "Choose pricing goal"}
          className="flex max-w-full flex-wrap items-center gap-0.5 rounded-2xl border border-[#0F1115]/10 bg-white p-1 shadow-[0_2px_10px_-6px_rgba(15,17,21,0.14)] sm:inline-flex sm:flex-nowrap sm:rounded-full"
        >
          {GOALS.map((g) => {
            const active = goal === g.id;
            return (
              <button
                key={g.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setGoal(g.id)}
                className={cn(
                  "relative h-9 cursor-pointer whitespace-nowrap rounded-full px-3 text-[12.5px] font-semibold transition-colors sm:h-10 sm:px-5 sm:text-[13.5px]",
                  active ? "text-white" : "text-[#4A4F5A] hover:text-[#0F1115]",
                )}
              >
                {active ? (
                  <motion.span
                    layoutId={`fs-goal-pill-${tabId}`}
                    transition={reduced ? { duration: 0 } : SPRING_TACTILE}
                    aria-hidden
                    className="absolute inset-0 rounded-full bg-[#0F1115] shadow-[0_4px_12px_-4px_rgba(15,17,21,0.45)]"
                  />
                ) : null}
                <span className="relative z-10">{zh ? g.labelZh : g.label}</span>
              </button>
            );
          })}
        </div>

        <Link
          href={`${prefix}/data`}
          className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#0F1115]/12 bg-white px-4 font-mono text-[12px] font-semibold text-[#0F1115] transition-colors hover:border-[#0F1115]"
        >
          <Database className="size-3.5 text-[#FF3D1F]" aria-hidden />
          {zh ? "开发者数据集 ($49/$129) →" : "Dev Dataset ($49/$129) →"}
        </Link>
      </div>

      {/* 3-Column Pricing Stage */}
      <AnimatePresence mode="wait" initial={false}>
        {goal === "launch" ? (
          <motion.div
            key="launch"
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: DUR_MICRO }}
            className="grid gap-5 lg:grid-cols-3 lg:items-stretch"
          >
            {/* Card 1: Embedded $9 <-> $29 toggle */}
            <article
              data-plan={entryTier}
              className="flex min-w-0 flex-col justify-between gap-4 overflow-hidden rounded-3xl border border-[#0F1115]/10 bg-white p-5 shadow-[0_12px_32px_-20px_rgba(15,17,21,0.14)]"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#4A4F5A]">
                    {zh ? "入门极速发布" : "Starter Launch"}
                  </span>
                  <div
                    role="group"
                    aria-label={zh ? "切换 $9 或 $29" : "Toggle $9 or $29"}
                    className="inline-flex rounded-full border border-[#0F1115]/12 bg-[#F5F3EE] p-0.5"
                  >
                    {(
                      [
                        { id: "instant-skip", label: "$9" },
                        { id: "express-dofollow", label: "$29" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={entryTier === opt.id}
                        onClick={() => {
                          if (entryTier !== opt.id) {
                            setEntryTier(opt.id);
                            setEntryToggled(true);
                          }
                        }}
                        className={cn(
                          "cursor-pointer rounded-full px-3 py-1 font-mono text-[12px] font-bold transition-colors",
                          entryTier === opt.id
                            ? "bg-[#0F1115] text-white"
                            : "text-[#4A4F5A] hover:text-[#0F1115]",
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h2 className="font-display text-[22px] font-bold tracking-tight text-[#0F1115]">
                    {zh
                      ? PLAN_ENTITLEMENTS[entryTier].nameZh
                      : PLAN_ENTITLEMENTS[entryTier].name}
                  </h2>
                  <p className="mt-1.5 text-[14px] leading-snug text-[#4A4F5A]">
                    {zh
                      ? PLAN_ENTITLEMENTS[entryTier].headlineZh
                      : PLAN_ENTITLEMENTS[entryTier].headline}
                  </p>
                </div>

                <div className="flex flex-wrap items-baseline gap-2 border-b border-[#0F1115]/[0.08] pb-3">
                  <span className="font-display text-[44px] font-bold leading-none tracking-tight text-[#0F1115] tabular-nums">
                    {formatOfferPrice(
                      claimToolSlug && entryTier === "express-dofollow"
                        ? 1900
                        : PLAN_ENTITLEMENTS[entryTier].priceCents,
                    )}
                  </span>
                  {claimToolSlug && entryTier === "express-dofollow" ? (
                    <span className="font-mono text-[15px] text-[#6B717E] line-through">$29</span>
                  ) : null}
                  <span className="font-mono text-[12px] font-medium text-[#6B717E]">
                    {zh ? "一次性买断" : "one-time"}
                  </span>
                </div>

                {/* Loud 14px benefit checklist with animated + UNLOCKED pills */}
                <ul className="space-y-2.5">
                  {(["auto-publish", "dofollow-link", "ad-free", "no-rival-ads", "geo-sync"] as const).map(
                    (id) => {
                      const benefit = OFFER_BENEFITS.find((b) => b.id === id)!;
                      const included = PLAN_ENTITLEMENTS[entryTier].perks[id].status === "included";
                      const justUnlocked = entryUnlockedSet.has(id);
                      return (
                        <li key={id} className="flex items-start gap-2.5">
                          <span
                            aria-hidden
                            className={cn(
                              "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full",
                              included ? "bg-[#0F8B5F] text-white" : "bg-[#F3F1EC] text-[#9A9FA9]",
                            )}
                          >
                            {included ? <Check className="size-3.5 stroke-[2.75]" /> : <X className="size-3 stroke-[2.25]" />}
                          </span>
                          <span
                            className={cn(
                              "text-[14px] leading-snug",
                              included ? "font-semibold text-[#0F1115]" : "text-[#6B717E] line-through decoration-[#0F1115]/20",
                            )}
                          >
                            {zh ? benefit.labelZh : benefit.label}
                            {justUnlocked ? (
                              <span className="ms-1.5 inline-flex items-center rounded-full bg-[#E9F6F0] px-2 py-0.5 align-middle font-mono text-[10px] font-bold uppercase tracking-wider text-[#0F8B5F] ring-1 ring-[#0F8B5F]/25">
                                + UNLOCKED
                              </span>
                            ) : null}
                          </span>
                        </li>
                      );
                    },
                  )}
                </ul>
              </div>

              <div className="space-y-2 pt-2">
                <Link
                  href={checkoutUrl(entryTier, Boolean(claimToolSlug && entryTier === "express-dofollow"))}
                  className="fs-magnetic-btn h-12 w-full border border-[#0F1115] bg-white px-5 text-[14px] font-bold text-[#0F1115] hover:bg-[#0F1115] hover:text-white"
                >
                  {zh
                    ? `选择 ${entryTier === "instant-skip" ? "$9 插队上线" : claimToolSlug ? "$19 认领零广告" : "$29 永久零广告"}`
                    : `Continue with ${entryTier === "instant-skip" ? "$9 Instant" : claimToolSlug ? "$19 Claim" : "$29 Ad-Free"}`}
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
                <p className="text-center font-mono text-[11px] text-[#6B717E]">
                  {zh ? "<5 分钟交付 · 绝不自动续费" : "<5 min delivery · Zero auto-renew"}
                </p>
              </div>
            </article>

            {/* Card 2 (Center Flagship): $49 Launch & GEO Pack */}
            <article
              data-plan="launch-geo-pack"
              data-featured="true"
              className="relative flex min-w-0 flex-col justify-between gap-4 overflow-hidden rounded-3xl border-2 border-[#FF3D1F] bg-[linear-gradient(180deg,#FDF8EC_0%,#FFFFFF_48%)] p-5 shadow-[0_22px_50px_-24px_rgba(255,61,31,0.32)] lg:-my-1.5 lg:p-6"
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FF3D1F] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-white">
                    <Sparkles className="size-3" aria-hidden />
                    {zh ? "最受欢迎 · 8/10 权益" : "MOST POPULAR · 8/10 PERKS"}
                  </span>
                  <span className="rounded-full border border-[#0F8B5F]/30 bg-[#E9F6F0] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#0F8B5F]">
                    {zh ? "<5 分钟交付" : "<5 min SLA"}
                  </span>
                </div>

                <div>
                  <h2 className="font-display text-[24px] font-bold tracking-tight text-[#0F1115]">
                    {zh ? PLAN_ENTITLEMENTS["launch-geo-pack"].nameZh : PLAN_ENTITLEMENTS["launch-geo-pack"].name}
                  </h2>
                  <p className="mt-1.5 text-[14.5px] leading-snug text-[#4A4F5A]">
                    {zh ? PLAN_ENTITLEMENTS["launch-geo-pack"].headlineZh : PLAN_ENTITLEMENTS["launch-geo-pack"].headline}
                  </p>
                </div>

                <div className="flex flex-wrap items-baseline gap-2.5 border-b border-[rgba(185,122,0,0.22)] pb-3">
                  <span className="font-display text-[48px] font-bold leading-none tracking-tight text-[#0F1115] tabular-nums">
                    $49
                  </span>
                  <span className="font-mono text-[18px] text-[#6B717E] line-through">$79</span>
                  <span className="font-mono text-[12px] font-semibold text-[#8F5E00]">
                    {zh ? "一次性买断" : "one-time"}
                  </span>
                </div>

                <ul className="space-y-1.5">
                  {(
                    [
                      "auto-publish",
                      "dofollow-link",
                      "ad-free",
                      "no-rival-ads",
                      "multilingual",
                      "rich-media",
                      "geo-sync",
                      "compare-inclusion",
                    ] as const
                  ).map((id) => {
                    const benefit = OFFER_BENEFITS.find((b) => b.id === id)!;
                    return (
                      <li key={id} className="flex items-start gap-2.5">
                        <span
                          aria-hidden
                          className="mt-0.5 grid size-4.5 shrink-0 place-items-center rounded-full bg-[#0F8B5F] text-white shadow-[0_2px_6px_-2px_rgba(15,139,95,0.5)]"
                        >
                          <Check className="size-3 stroke-[2.75]" />
                        </span>
                        <span className="text-[13.5px] font-semibold leading-tight text-[#0F1115]">
                          {zh ? benefit.labelZh : benefit.label}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="space-y-1.5 pt-1">
                <Link
                  href={checkoutUrl("launch-geo-pack")}
                  className="fs-magnetic-btn h-11 w-full bg-[#FF3D1F] px-6 text-[14.5px] font-bold text-white shadow-[0_12px_28px_-10px_rgba(255,61,31,0.65)] hover:bg-[#DF2B10]"
                >
                  <Zap className="size-4 fill-current" aria-hidden />
                  {zh ? "立即开通 Launch & GEO — $49" : "Get Launch & GEO — $49"}
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
                <p className="text-center font-mono text-[11px] font-medium text-[#4A4F5A]">
                  {zh ? "含全部 5 项附赠权益 · 不符准入 100% 退款" : "All 5 bonuses included · 100% eligibility refund"}
                </p>
              </div>
            </article>

            {/* Card 3: $199 / 30d Featured TV Banner */}
            <article
              id="featured"
              data-plan="featured-sponsor-30d"
              className="flex min-w-0 scroll-mt-24 flex-col justify-between gap-4 overflow-hidden rounded-3xl border border-[rgba(185,122,0,0.34)] bg-white p-5 shadow-[0_12px_32px_-20px_rgba(185,122,0,0.22)]"
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#B97A00]">
                    {zh ? "全站霸屏赞助" : "Sitewide Spotlight"}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0F8B5F]/30 bg-[#E9F6F0] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#0F8B5F]">
                    <span className="size-1.5 rounded-full bg-[#0F8B5F]" aria-hidden />
                    {zh
                      ? `${openFeatured}/${featuredAvailability.capacity} 席空闲`
                      : `${openFeatured}/${featuredAvailability.capacity} Open`}
                  </span>
                </div>

                <div>
                  <h2 className="font-display text-[22px] font-bold tracking-tight text-[#0F1115]">
                    {zh ? PLAN_ENTITLEMENTS["featured-sponsor-30d"].nameZh : PLAN_ENTITLEMENTS["featured-sponsor-30d"].name}
                  </h2>
                  <p className="mt-1.5 text-[14px] leading-snug text-[#4A4F5A]">
                    {zh ? PLAN_ENTITLEMENTS["featured-sponsor-30d"].headlineZh : PLAN_ENTITLEMENTS["featured-sponsor-30d"].headline}
                  </p>
                </div>

                <div className="flex flex-wrap items-baseline gap-2 border-b border-[#0F1115]/[0.08] pb-3">
                  <span className="font-display text-[44px] font-bold leading-none tracking-tight text-[#0F1115] tabular-nums">
                    $199
                  </span>
                  <span className="font-mono text-[12px] font-medium text-[#6B717E]">
                    {zh ? "/ 30 天一次性" : "/ 30d once"}
                  </span>
                </div>

                <ul className="space-y-3">
                  {(
                    ["hero-banner", "waterfall-pin", "no-rival-ads", "ad-free", "compare-inclusion"] as const
                  ).map((id) => {
                    const benefit = OFFER_BENEFITS.find((b) => b.id === id)!;
                    return (
                      <li key={id} className="flex items-start gap-2.5">
                        <span
                          aria-hidden
                          className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#0F8B5F] text-white"
                        >
                          <Check className="size-3.5 stroke-[2.75]" />
                        </span>
                        <span className="text-[14px] font-semibold leading-snug text-[#0F1115]">
                          {zh ? benefit.labelZh : benefit.label}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="space-y-2 pt-2">
                <Link
                  href={checkoutUrl("featured-sponsor-30d")}
                  className="fs-magnetic-btn h-12 w-full bg-[#0F1115] px-5 text-[14px] font-bold text-white hover:bg-[#232730]"
                >
                  {zh ? "锁定全站精选 — $199" : "Reserve Featured TV — $199"}
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
                <p className="text-center font-mono text-[11px] text-[#6B717E]">
                  {zh ? "严格限 2 席 · 不自动续费" : "Capped at 2 sitewide · No renewal"}
                </p>
              </div>
            </article>
          </motion.div>
        ) : goal === "sponsor" ? (
          <motion.div
            key="sponsor"
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: DUR_MICRO }}
            className="grid gap-5 lg:grid-cols-3"
          >
            {(
              [
                { key: "category-sponsor-30d", anchorId: "category-sponsor" },
                { key: "featured-sponsor-30d", anchorId: "featured" },
                { key: "quarterly-pass", anchorId: "quarterly-pass" },
              ] as const
            ).map(({ key, anchorId }) => {
              const spec = PLAN_ENTITLEMENTS[key];
              const isFeatured = key === "featured-sponsor-30d";
              return (
                <article
                  key={key}
                  id={anchorId}
                  className={cn(
                    "flex min-w-0 scroll-mt-24 flex-col justify-between gap-5 rounded-3xl border bg-white p-6",
                    isFeatured
                      ? "border-2 border-[#B97A00] bg-[linear-gradient(180deg,#FDF8EC_0%,#FFFFFF_45%)] shadow-[0_18px_40px_-22px_rgba(185,122,0,0.35)]"
                      : "border-[#0F1115]/10 shadow-[0_12px_32px_-20px_rgba(15,17,21,0.12)]",
                  )}
                >
                  <div className="space-y-4">
                    <span className="inline-flex rounded-full bg-[#FDF8EC] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#8F5E00] ring-1 ring-[rgba(185,122,0,0.28)]">
                      {zh ? spec.badgeZh : spec.badge}
                    </span>
                    <div>
                      <h2 className="font-display text-[22px] font-bold text-[#0F1115]">
                        {zh ? spec.nameZh : spec.name}
                      </h2>
                      <p className="mt-1.5 text-[14px] text-[#4A4F5A]">
                        {zh ? spec.headlineZh : spec.headline}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-baseline gap-2 border-b border-[#0F1115]/[0.08] pb-3">
                      <span className="font-display text-[44px] font-bold leading-none text-[#0F1115] tabular-nums">
                        {formatOfferPrice(spec.priceCents)}
                      </span>
                      <span className="font-mono text-[12px] text-[#6B717E]">
                        {zh ? spec.intervalLabelZh : spec.intervalLabel}
                      </span>
                    </div>
                    {spec.mathAnchor ? (
                      <p className="rounded-xl bg-[#E9F6F0] px-3 py-2 text-[12.5px] font-semibold text-[#0F8B5F]">
                        {zh ? spec.mathAnchorZh : spec.mathAnchor}
                      </p>
                    ) : null}
                    <ul className="space-y-2.5">
                      {OFFER_BENEFITS.filter((b) => spec.perks[b.id].status === "included").map((b) => (
                        <li key={b.id} className="flex items-start gap-2.5">
                          <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#0F8B5F] text-white">
                            <Check className="size-3.5 stroke-[2.75]" aria-hidden />
                          </span>
                          <span className="text-[14px] font-semibold text-[#0F1115]">
                            {zh ? b.labelZh : b.label}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Link
                    href={checkoutUrl(key)}
                    className={cn(
                      "fs-magnetic-btn h-12 w-full px-5 text-[14px] font-bold",
                      isFeatured
                        ? "bg-[#FF3D1F] text-white hover:bg-[#DF2B10]"
                        : "bg-[#0F1115] text-white hover:bg-[#232730]",
                    )}
                  >
                    {zh ? `前往结账 — ${formatOfferPrice(spec.priceCents)}` : `Reserve — ${formatOfferPrice(spec.priceCents)}`}
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </article>
              );
            })}
          </motion.div>
        ) : (
          <motion.div
            key="bundle"
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: DUR_MICRO }}
            className="grid gap-5 lg:grid-cols-3"
          >
            {/* $299 Launch Surge */}
            <article
              id="bundles"
              className="flex min-w-0 scroll-mt-24 flex-col justify-between gap-5 rounded-3xl border-2 border-[#0F1115] bg-[linear-gradient(180deg,#FDF8EC_0%,#FFFFFF_45%)] p-6 shadow-[0_18px_42px_-24px_rgba(15,17,21,0.28)]"
            >
              <div className="space-y-4">
                <span className="inline-flex rounded-full bg-[#0F1115] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                  {zh ? "10/10 全量解锁" : "ALL 10/10 PERKS"}
                </span>
                <div>
                  <h2 className="font-display text-[22px] font-bold text-[#0F1115]">
                    {zh ? PLAN_ENTITLEMENTS["launch-surge-bundle"].nameZh : PLAN_ENTITLEMENTS["launch-surge-bundle"].name}
                  </h2>
                  <p className="mt-1.5 text-[14px] text-[#4A4F5A]">
                    {zh ? PLAN_ENTITLEMENTS["launch-surge-bundle"].headlineZh : PLAN_ENTITLEMENTS["launch-surge-bundle"].headline}
                  </p>
                </div>
                <div className="flex flex-wrap items-baseline gap-2 border-b border-[#0F1115]/[0.08] pb-3">
                  <span className="font-display text-[44px] font-bold leading-none text-[#0F1115] tabular-nums">$299</span>
                  <span className="font-mono text-[16px] text-[#6B717E] line-through">$337</span>
                  <span className="font-mono text-[12px] text-[#0F8B5F]">{zh ? "实省 $38 + 7 天顶栏" : "Save $38 + 7d Ribbon"}</span>
                </div>
                <ul className="space-y-2.5 text-[14px] font-semibold text-[#0F1115]">
                  {[
                    zh ? "完整 Launch & GEO 包（$49）" : "Full Launch & GEO Pack ($49)",
                    zh ? "30 天全站精选轮播（$199）" : "30d Featured TV Hero ($199)",
                    zh ? "30 天分类独占横幅（$89）" : "30d Category Hub Sponsor ($89)",
                    zh ? "加赠 7 天全站顶部公告栏" : "Bonus 7d Global Top Ribbon",
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-2.5">
                      <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#0F8B5F] text-white">
                        <Check className="size-3.5 stroke-[2.75]" aria-hidden />
                      </span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href={checkoutUrl("launch-surge-bundle")}
                className="fs-magnetic-btn h-12 w-full bg-[#FF3D1F] px-5 text-[14px] font-bold text-white hover:bg-[#DF2B10]"
              >
                {zh ? "启动新品爆发全案 — $299" : "Get Launch Surge — $299"}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </article>

            {/* $179 Agency 5-Pack */}
            <article
              id="agency-5-pack"
              className="flex min-w-0 scroll-mt-24 flex-col justify-between gap-5 rounded-3xl border border-[#0F1115]/10 bg-white p-6 shadow-[0_12px_32px_-20px_rgba(15,17,21,0.12)]"
            >
              <div className="space-y-4">
                <span className="inline-flex rounded-full bg-[#EEF2FF] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#1E4DFF]">
                  {zh ? "折合 $35.80 / 款" : "$35.80 / TOOL"}
                </span>
                <div>
                  <h2 className="font-display text-[22px] font-bold text-[#0F1115]">
                    {zh ? PLAN_ENTITLEMENTS["agency-5-pack"].nameZh : PLAN_ENTITLEMENTS["agency-5-pack"].name}
                  </h2>
                  <p className="mt-1.5 text-[14px] text-[#4A4F5A]">
                    {zh ? PLAN_ENTITLEMENTS["agency-5-pack"].headlineZh : PLAN_ENTITLEMENTS["agency-5-pack"].headline}
                  </p>
                </div>
                <div className="flex flex-wrap items-baseline gap-2 border-b border-[#0F1115]/[0.08] pb-3">
                  <span className="font-display text-[44px] font-bold leading-none text-[#0F1115] tabular-nums">$179</span>
                  <span className="font-mono text-[16px] text-[#6B717E] line-through">$245</span>
                  <span className="font-mono text-[12px] text-[#0F8B5F]">{zh ? "实省 $66" : "Save $66"}</span>
                </div>
                <ul className="space-y-2.5 text-[14px] font-semibold text-[#0F1115]">
                  {[
                    zh ? "5 个完整 Launch & GEO 额度" : "5× full Launch & GEO credits",
                    zh ? "可转让给客户或旗下多款产品" : "Transferable across client tools",
                    zh ? "永不过期 · 不符标准不扣额度" : "Never expire · ineligible free",
                    zh ? "单张 Stripe PDF 发票便于报销" : "Single Stripe PDF invoice",
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-2.5">
                      <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#0F8B5F] text-white">
                        <Check className="size-3.5 stroke-[2.75]" aria-hidden />
                      </span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href={checkoutUrl("agency-5-pack")}
                className="fs-magnetic-btn h-12 w-full bg-[#0F1115] px-5 text-[14px] font-bold text-white hover:bg-[#232730]"
              >
                {zh ? "购买工作室 5 席包 — $179" : "Get Agency 5-Pack — $179"}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </article>

            {/* /data Developer Dataset Card */}
            <article className="flex min-w-0 flex-col justify-between gap-5 rounded-3xl border border-[#0F1115]/10 bg-[#F8F6F1] p-6">
              <div className="space-y-4">
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#0F1115] ring-1 ring-[#0F1115]/12">
                  <Database className="size-3 text-[#FF3D1F]" aria-hidden />
                  {zh ? "研发团队数据集" : "FOR DEVELOPERS"}
                </span>
                <div>
                  <h2 className="font-display text-[22px] font-bold text-[#0F1115]">
                    {zh ? "Pro 数据集与本地 MCP" : "Pro Dataset & Local MCP"}
                  </h2>
                  <p className="mt-1.5 text-[14px] text-[#4A4F5A]">
                    {zh
                      ? "含 225 款核验工具 JSON/CSV 与本地 stdio framestack-mcp 服务。"
                      : "Full 225-tool verified JSON/CSV with vendor receipts + local framestack-mcp stdio pack."}
                  </p>
                </div>
                <div className="flex flex-wrap items-baseline gap-2 border-b border-[#0F1115]/[0.08] pb-3">
                  <span className="font-display text-[44px] font-bold leading-none text-[#0F1115] tabular-nums">$49</span>
                  <span className="font-mono text-[12px] text-[#6B717E]">{zh ? "或 $129/年快照" : "or $129/yr drops"}</span>
                </div>
                <ul className="space-y-2.5 text-[14px] font-semibold text-[#0F1115]">
                  {[
                    zh ? "标准化 tools.json 与 CSV" : "Normalized tools.json & CSV",
                    zh ? "直连 Claude Code / Cursor / Codex" : "Claude Code / Cursor / Codex ready",
                    zh ? "零 API 限流 · 无自动续费" : "Zero rate limits · One-time",
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-2.5">
                      <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#0F8B5F] text-white">
                        <Check className="size-3.5 stroke-[2.75]" aria-hidden />
                      </span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href={`${prefix}/data`}
                className="fs-magnetic-btn h-12 w-full border border-[#0F1115] bg-white px-5 text-[14px] font-bold text-[#0F1115] hover:bg-[#0F1115] hover:text-white"
              >
                {zh ? "前往 /data 查看 Schema" : "Explore /data Schema"}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </article>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
