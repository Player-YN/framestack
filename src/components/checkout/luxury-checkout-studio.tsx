"use client";

import { track } from "@vercel/analytics";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Database,
  ExternalLink,
  Gift,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { CopyButton } from "@/components/copy-button";
import { ToolLogoPad } from "@/components/hotlink-image";
import { LivePlacementPreviewer } from "@/components/sponsor/live-placement-previewer";
import { SlaSealStrip } from "@/components/sponsor/sla-seal-strip";
import { localePrefix } from "@/i18n/config";
import { startPreparedCheckout, type CheckoutFlowResult } from "@/lib/checkout-client";
import { DUR_MICRO, SPRING_TACTILE } from "@/lib/motion-tokens";
import {
  CHECKOUT_EXTRA_TIERS,
  CHECKOUT_PRIMARY_TIERS,
  OFFER_BENEFITS,
  OFFER_BONUSES,
  PLAN_ENTITLEMENTS,
  REAL_PROOF_METRICS,
  computeTierDelta,
  countIncludedPerks,
  extractCleanHost,
  formatOfferPrice,
  isZhLocale,
  normalizeOfferTierKey,
  type OfferTierKey,
} from "@/lib/offer-matrix";
import { formatUsd, getPlan, type PlanId } from "@/lib/plans";
import type { SlotAvailabilityInfo } from "@/lib/sponsors";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface CheckoutHubOption {
  slug: string;
  label: string;
}

const inputClass =
  "flex h-12 w-full rounded-xl border border-[#0F1115]/14 bg-[#FAF9F6] px-4 text-[15px] font-medium text-[#0F1115] placeholder:text-[#8E939E] transition-all focus-visible:border-[#0F1115] focus-visible:bg-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[#FF3D1F]/20";

export function LuxuryCheckoutStudio({
  locale,
  hubs,
  paymentLinks,
  featuredAvailability,
  openHubCount,
}: {
  locale: Locale;
  hubs: readonly CheckoutHubOption[];
  paymentLinks: Record<string, string | null>;
  featuredAvailability: SlotAvailabilityInfo;
  openHubCount: number;
}) {
  const searchParams = useSearchParams();
  const reduced = useReducedMotion();
  const zh = isZhLocale(locale);
  const prefix = localePrefix(locale);

  const rawPlanParam = searchParams.get("plan");
  const isDatasetMode = rawPlanParam === "dataset-pro" || rawPlanParam === "dataset-annual";
  const datasetPlan = isDatasetMode ? getPlan(rawPlanParam) ?? null : null;

  const initialTier = useMemo<OfferTierKey>(() => {
    if (isDatasetMode) return "launch-geo-pack";
    return normalizeOfferTierKey(rawPlanParam);
  }, [isDatasetMode, rawPlanParam]);

  const initialOto = searchParams.get("oto") === "1";
  const initialToolSlug = searchParams.get("tool")?.trim() ?? "";
  const initialHub = searchParams.get("hub")?.trim() ?? "";
  const initialName = searchParams.get("name")?.trim() || initialToolSlug || "";
  const initialUrl = searchParams.get("url")?.trim() ?? "";
  const initialEmail = searchParams.get("email")?.trim() ?? "";

  const [tier, setTier] = useState<OfferTierKey>(initialTier);
  const [prevTier, setPrevTier] = useState<OfferTierKey | null>(null);
  const [oto, setOto] = useState(initialOto);

  const [website, setWebsite] = useState(initialUrl);
  const [toolName, setToolName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [targetHub, setTargetHub] = useState(initialHub);

  const [showOptional, setShowOptional] = useState(false);
  const [promoCode, setPromoCode] = useState("");
  const [pricingUrl, setPricingUrl] = useState("");
  const [demoUrl, setDemoUrl] = useState("");
  const [mcpUrl, setMcpUrl] = useState("");
  const [tagline, setTagline] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fallback, setFallback] = useState<
    Extract<CheckoutFlowResult, { status: "fallback-mailto" }> | null
  >(null);

  const hydratedRef = useRef(false);
  useEffect(() => {
    if (hydratedRef.current) return;
    hydratedRef.current = true;
    setTier(initialTier);
    setOto(initialOto);
    if (initialUrl) setWebsite(initialUrl);
    if (initialName) setToolName(initialName);
    if (initialEmail) setEmail(initialEmail);
    if (initialHub) setTargetHub(initialHub);
  }, [initialTier, initialOto, initialUrl, initialName, initialEmail, initialHub]);

  const isSandbox = Object.values(paymentLinks).some((u) =>
    Boolean(u && /buy\.stripe\.com\/test_/i.test(u)),
  );
  const openFeatured = Math.max(0, featuredAvailability.capacity - featuredAvailability.bookedCount);

  const activeSpec = PLAN_ENTITLEMENTS[tier];
  const needsHub =
    !isDatasetMode && (tier === "category-sponsor-30d" || tier === "launch-surge-bundle");
  const isAgency = !isDatasetMode && tier === "agency-5-pack";

  const activeSku: PlanId = isDatasetMode && datasetPlan
    ? datasetPlan.id
    : (activeSpec.sku ?? "launch-geo-pack");

  const planObj = getPlan(activeSku);
  const useOto =
    !isDatasetMode &&
    oto &&
    Boolean(planObj?.otoAmount) &&
    (tier === "launch-geo-pack" || tier === "express-dofollow");
  const effectiveCents =
    isDatasetMode && datasetPlan
      ? datasetPlan.amount
      : useOto && planObj?.otoAmount
        ? planObj.otoAmount
        : activeSpec.priceCents;
  const standardCents = isDatasetMode && datasetPlan ? datasetPlan.amount : activeSpec.priceCents;
  const otoSavingsCents = useOto && standardCents > effectiveCents ? standardCents - effectiveCents : 0;

  const delta = useMemo(() => computeTierDelta(tier, prevTier), [tier, prevTier]);
  const unlockedSet = useMemo(() => new Set(delta.unlocked), [delta.unlocked]);
  const includedCount = countIncludedPerks(tier);
  const cleanHost = extractCleanHost(website);

  function selectTier(next: OfferTierKey) {
    if (next === tier) return;
    setPrevTier(tier);
    setTier(next);
    setError(null);
    setFallback(null);
    // Keep OTO active only when switching onto SKUs that actually have an OTO price
    if (next !== "launch-geo-pack" && next !== "express-dofollow") {
      setOto(false);
    }
    track("checkout_tier_switch", { from: tier, to: next, locale });
  }

  async function handleCheckoutSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setFallback(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError(zh ? "请输入有效的收据与通知邮箱。" : "Enter a valid work email for your receipt & delivery.");
      return;
    }

    if (!isDatasetMode && !isAgency) {
      const trimmedUrl = website.trim();
      const normalizedUrl = trimmedUrl && !/^https?:\/\//i.test(trimmedUrl)
        ? `https://${trimmedUrl}`
        : trimmedUrl;
      if (!normalizedUrl || !/^https?:\/\/[^/\s]+\.[^/\s]+/i.test(normalizedUrl)) {
        setError(zh ? "请输入有效的官网地址（例如 https://yourtool.ai）。" : "Enter a valid official website URL (e.g. https://yourtool.ai).");
        return;
      }
      if (toolName.trim().length < 2) {
        setError(zh ? "请填写工具或品牌名称。" : "Enter your tool or brand name.");
        return;
      }
    }

    const finalUrl = website.trim()
      ? /^https?:\/\//i.test(website.trim())
        ? website.trim()
        : `https://${website.trim()}`
      : undefined;

    setSubmitting(true);
    track("checkout_desk_submit", { sku: activeSku, oto: useOto, locale });

    const res = await startPreparedCheckout(
      {
        sku: activeSku,
        oto: useOto,
        locale,
        toolName: toolName.trim() || undefined,
        website: finalUrl,
        category: targetHub || undefined,
        targetHub: targetHub || undefined,
        email: trimmedEmail,
        pricingUrl: pricingUrl.trim() || undefined,
        mcpUrl: mcpUrl.trim() || undefined,
        demoUrl: demoUrl.trim() || undefined,
        promoCode: promoCode.trim() || undefined,
        tagline: tagline.trim() || undefined,
      },
      paymentLinks,
    );

    setSubmitting(false);

    if (res.status === "redirecting" || res.status === "fallback-link") {
      window.location.assign(res.url);
      return;
    }

    setFallback(res);
  }

  return (
    <div className="fs-paper-grid fixed inset-0 z-50 min-h-[100dvh] w-full overflow-y-auto overflow-x-clip bg-[#F5F3EE] text-[#0F1115]">
      {/* Minimal Serene Top Bar — Zero Noisy Nav or Footer */}
      <header className="sticky top-0 z-30 border-b border-[#0F1115]/[0.08] bg-[#F5F3EE]/92 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-8">
          <Link
            href={`${prefix}/sponsor`}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-[#0F1115]/12 bg-white px-3.5 text-[13px] font-semibold text-[#0F1115] transition-colors hover:border-[#0F1115]"
          >
            <ArrowLeft className="size-3.5" aria-hidden />
            <span className="hidden sm:inline">{zh ? "返回 FrameStack" : "Back to FrameStack"}</span>
            <span className="sm:hidden">{zh ? "返回" : "Back"}</span>
          </Link>

          <div className="flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden
              className="grid size-7 shrink-0 place-items-center rounded-lg bg-[#0F1115] text-white"
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                <rect x="2" y="2" width="12" height="12" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
                <path d="M6.5 5.4L10.8 8L6.5 10.6V5.4Z" fill="#FF3D1F" />
              </svg>
            </span>
            <span className="whitespace-nowrap font-display text-[15px] font-bold tracking-tight text-[#0F1115]">
              <span className="hidden sm:inline">{zh ? "FrameStack 发布收款台" : "FrameStack Launch Desk"}</span>
              <span className="sm:hidden">{zh ? "发布收款台" : "Launch Desk"}</span>
            </span>
          </div>

          <div className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] font-semibold text-[#4A4F5A]">
            <Lock className="size-3.5 text-[#0F8B5F]" aria-hidden />
            <span className="hidden md:inline">Secured by Stripe · ExGrowth LLC</span>
            <span className="md:hidden">Stripe · SSL</span>
          </div>
        </div>
      </header>

      {isSandbox ? (
        <div className="mx-auto max-w-[1440px] px-4 pt-4 sm:px-8">
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[rgba(185,122,0,0.35)] bg-[#FDF8EC] px-4 py-2.5 text-[13px] font-medium text-[#8F5E00]"
          >
            <span>
              {zh
                ? "Stripe 沙盒测试模式：无真实扣费，可使用测试卡 4242 4242 4242 4242 体验完整链路。"
                : "Stripe Sandbox Mode: Zero real charge. Test card 4242 4242 4242 4242 works end-to-end."}
            </span>
          </div>
        </div>
      ) : null}

      {/* Main Full-Screen Split Canvas (52% Value Stage / 48% Elevated Payment Desk) */}
      <main className="mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-6 px-4 py-6 pb-16 sm:px-8 lg:grid-cols-[minmax(0,52fr)_minmax(0,48fr)] lg:items-start lg:gap-8 lg:py-8">
        {/* LEFT COLUMN (52%): Luxury Value Stage */}
        <section aria-label={zh ? "所见即所得价值展示" : "Visual Value Stage"} className="flex min-w-0 max-w-full flex-col gap-6 overflow-x-clip">
          {/* 1. Headline & Live Proof Strip */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(185,122,0,0.3)] bg-[#FDF8EC] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#8F5E00]">
                <Sparkles className="size-3" aria-hidden />
                {isDatasetMode && datasetPlan
                  ? zh
                    ? "开发者数据 · 一次性买断"
                    : "Developer Dataset · One-Time"
                  : zh
                    ? `${activeSpec.nameZh}`
                    : `${activeSpec.name}`}
              </span>
              {useOto ? (
                <span className="rounded-full bg-[#0F8B5F] px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                  {zh ? `特惠省 ${formatOfferPrice(otoSavingsCents)}` : `OTO · Save ${formatOfferPrice(otoSavingsCents)}`}
                </span>
              ) : null}
            </div>

            <h1 className="font-display text-[30px] font-bold leading-[1.08] tracking-[-0.03em] text-[#0F1115] sm:text-[38px]">
              {isDatasetMode && datasetPlan
                ? zh
                  ? datasetPlan.nameZh
                  : datasetPlan.name
                : zh
                  ? activeSpec.nameZh
                  : activeSpec.name}
            </h1>
            {!isDatasetMode ? (
              <p className="max-w-2xl text-[15px] leading-relaxed text-[#4A4F5A]">
                {zh ? activeSpec.headlineZh : activeSpec.headline}
              </p>
            ) : null}

            <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1.5 pt-0.5 font-mono text-[12px] font-semibold text-[#4A4F5A] tabular-nums">
              {REAL_PROOF_METRICS.map((m) => (
                <span key={m.label} className="inline-flex items-baseline gap-1.5">
                  <strong className="text-[14px] font-bold text-[#0F1115]">{m.value}</strong>
                  <span>{zh ? m.labelZh : m.label}</span>
                </span>
              ))}
            </div>
          </div>

          {/* 2. Live Interactive Placement Previewer */}
          {!isDatasetMode ? (
            <LivePlacementPreviewer
              toolName={toolName}
              websiteUrl={website}
              promoCode={promoCode}
              tagline={tagline}
              activeTier={tier}
              zh={zh}
            />
          ) : null}

          {/* 3. Grand Slam Value Stack (14px-15px crisp dark ink!) */}
          <div className="rounded-3xl border border-[#0F1115]/10 bg-white p-5 shadow-[0_14px_34px_-22px_rgba(15,17,21,0.14)] sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#0F1115]/[0.08] pb-3.5">
              <div>
                <h2 className="font-display text-[19px] font-bold tracking-tight text-[#0F1115]">
                  {isDatasetMode && datasetPlan
                    ? zh
                      ? "数据包交付清单"
                      : "What’s Inside Your Dataset"
                    : zh
                      ? `核心权益堆栈（已解锁 ${includedCount} / ${OFFER_BENEFITS.length} 项）`
                      : `Grand Slam Value Stack (${includedCount} / ${OFFER_BENEFITS.length} Included)`}
                </h2>
                {!isDatasetMode ? (
                  <p className="mt-0.5 text-[13px] text-[#4A4F5A]">
                    {zh
                      ? "切换右侧套餐，下方权益与「+ UNLOCKED」标签会实时高亮变化"
                      : "Switch tiers on the right to see exact perks unlock in real time"}
                  </p>
                ) : null}
              </div>
              {!isDatasetMode && delta.unlocked.length > 0 && prevTier ? (
                <motion.span
                  key={`${prevTier}-${tier}`}
                  initial={reduced ? false : { scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={SPRING_TACTILE}
                  className="inline-flex items-center gap-1 rounded-full bg-[#0F8B5F] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white shadow-xs"
                >
                  +{delta.unlocked.length} {zh ? "项新解锁" : "UNLOCKED"}
                </motion.span>
              ) : null}
            </div>

            {isDatasetMode && datasetPlan ? (
              <ul className="space-y-3">
                {(zh ? datasetPlan.highlightsZh : datasetPlan.highlights).map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#0F8B5F] text-white">
                      <Check className="size-3.5 stroke-[2.75]" aria-hidden />
                    </span>
                    <span className="text-[15px] font-semibold leading-snug text-[#0F1115]">{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="space-y-2.5">
                {OFFER_BENEFITS.map((benefit) => {
                  const cell = activeSpec.perks[benefit.id];
                  const isIncluded = cell.status === "included";
                  const justUnlocked = unlockedSet.has(benefit.id);
                  return (
                    <motion.li
                      key={benefit.id}
                      layout={!reduced}
                      className={cn(
                        "flex items-start justify-between gap-3 rounded-xl px-3 py-2.5 transition-colors",
                        justUnlocked
                          ? "bg-[#E9F6F0] ring-1 ring-[#0F8B5F]/35"
                          : isIncluded
                            ? "bg-[#FAF9F6]"
                            : "bg-transparent",
                      )}
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <span
                          aria-hidden
                          className={cn(
                            "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full",
                            isIncluded
                              ? "bg-[#0F8B5F] text-white shadow-[0_2px_6px_-2px_rgba(15,139,95,0.45)]"
                              : "bg-[#EFECE5] text-[#9A9FA9]",
                          )}
                        >
                          {isIncluded ? (
                            <Check className="size-3.5 stroke-[2.75]" />
                          ) : (
                            <X className="size-3 stroke-[2.25]" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p
                            className={cn(
                              "text-[14.5px] leading-snug",
                              isIncluded
                                ? "font-semibold text-[#0F1115]"
                                : "font-medium text-[#6B717E]",
                            )}
                          >
                            {zh ? benefit.labelZh : benefit.label}
                          </p>
                          {(zh ? cell.noteZh : cell.note) &&
                          (zh ? cell.noteZh : cell.note)?.toLowerCase() !==
                            (zh ? benefit.labelZh : benefit.label).toLowerCase() ? (
                            <p
                              className={cn(
                                "mt-0.5 font-mono text-[11.5px]",
                                isIncluded ? "text-[#0F8B5F]" : "text-[#8E939E]",
                              )}
                            >
                              {zh ? cell.noteZh : cell.note}
                            </p>
                          ) : null}
                        </div>
                      </div>

                      {justUnlocked ? (
                        <motion.span
                          initial={reduced ? false : { scale: 0.75, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={SPRING_TACTILE}
                          className="shrink-0 rounded-full bg-[#FF3D1F] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white"
                        >
                          + UNLOCKED
                        </motion.span>
                      ) : isIncluded ? (
                        <span className="shrink-0 font-mono text-[11px] font-semibold text-[#0F8B5F]">
                          {zh ? "包含" : "✓"}
                        </span>
                      ) : (
                        <span className="shrink-0 font-mono text-[11px] text-[#9A9FA9]">—</span>
                      )}
                    </motion.li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* 4. Included Obstacle-Crushing Bonuses (Champagne Ivory, Zero Fake $ Tags!) */}
          {!isDatasetMode ? (
            <div className="rounded-3xl border border-[rgba(185,122,0,0.28)] bg-[#FDF8EC] p-5 shadow-[0_12px_28px_-20px_rgba(185,122,0,0.28)] sm:p-6">
              <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
                <p className="inline-flex items-center gap-2 font-display text-[17px] font-bold text-[#0F1115]">
                  <Gift className="size-4.5 text-[#B97A00]" aria-hidden />
                  {zh ? "随单附赠（零额外费用）" : "Included Obstacle-Crushing Bonuses"}
                </p>
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#8F5E00]">
                  {zh ? "全部真实交付" : "Real Deliverables"}
                </span>
              </div>
              <ul className="space-y-2.5">
                {OFFER_BONUSES.map((bonus) => {
                  const included = activeSpec.bonuses.includes(bonus.id);
                  return (
                    <li
                      key={bonus.id}
                      className={cn(
                        "flex items-start justify-between gap-3 rounded-xl border px-3.5 py-2.5",
                        included
                          ? "border-[rgba(185,122,0,0.22)] bg-white"
                          : "border-transparent bg-white/40 opacity-60",
                      )}
                    >
                      <div className="flex min-w-0 items-start gap-2.5">
                        <span
                          aria-hidden
                          className={cn(
                            "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full",
                            included ? "bg-[#0F8B5F] text-white" : "bg-[#E8E4DA] text-[#8E939E]",
                          )}
                        >
                          {included ? <Check className="size-3 stroke-[2.75]" /> : <X className="size-3" />}
                        </span>
                        <div className="min-w-0">
                          <p className="text-[14px] font-semibold text-[#0F1115]">
                            {zh ? bonus.labelZh : bonus.label}
                          </p>
                          <p className="text-[12.5px] leading-snug text-[#4A4F5A]">
                            {zh ? bonus.detailZh : bonus.detail}
                          </p>
                        </div>
                      </div>
                      <span
                        className={cn(
                          "shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[10.5px] font-bold uppercase",
                          included ? "bg-[#E9F6F0] text-[#0F8B5F]" : "bg-[#EFECE5] text-[#6B717E]",
                        )}
                      >
                        {included ? (zh ? "已含" : "Included") : "—"}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}

          {/* 5. Champagne-Gold Risk-Reversal Seal */}
          <SlaSealStrip zh={zh} compact />
        </section>

        {/* RIGHT COLUMN (48%): Sculptural Elevated Payment Desk */}
        <aside
          aria-label={zh ? "订单与安全结账台" : "Payment Desk"}
          className="min-w-0 max-w-full overflow-hidden rounded-3xl border border-[#0F1115]/10 bg-white p-5 shadow-[0_24px_60px_-28px_rgba(15,17,21,0.22)] sm:p-7 lg:sticky lg:top-22"
        >
          {/* Tier Switcher */}
          {!isDatasetMode ? (
            <div className="mb-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#4A4F5A]">
                  {zh ? "1. 选择方案（权益实时联动左侧）" : "1. Select Plan (Live Value Preview)"}
                </p>
                <span className="font-mono text-[11px] font-semibold text-[#0F8B5F]">
                  {zh ? "一次性无续费" : "Zero auto-renew"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {CHECKOUT_PRIMARY_TIERS.map((key) => {
                  const spec = PLAN_ENTITLEMENTS[key];
                  const active = tier === key;
                  const price =
                    oto && spec.otoCents && (key === "launch-geo-pack" || key === "express-dofollow")
                      ? spec.otoCents
                      : spec.priceCents;
                  const slotPill =
                    key === "featured-sponsor-30d"
                      ? zh
                        ? `${openFeatured}/2 空闲`
                        : `${openFeatured}/2 Open`
                      : key === "category-sponsor-30d"
                        ? zh
                          ? `${openHubCount}/11 空闲`
                          : `${openHubCount}/11 Hubs`
                        : null;
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => selectTier(key)}
                      className={cn(
                        "relative flex min-h-[78px] cursor-pointer flex-col justify-between gap-1 rounded-2xl border p-3 text-start transition-all",
                        active
                          ? spec.popular
                            ? "border-2 border-[#FF3D1F] bg-[#FDF8EC] shadow-[0_10px_22px_-14px_rgba(255,61,31,0.45)]"
                            : "border-2 border-[#0F1115] bg-[#FAF9F6] shadow-[0_8px_18px_-14px_rgba(15,17,21,0.35)]"
                          : "border-[#0F1115]/10 bg-white hover:border-[#0F1115]/35",
                      )}
                    >
                      <div className="flex items-start justify-between gap-1">
                        <span className="font-display text-[20px] font-bold leading-none text-[#0F1115] tabular-nums">
                          {formatOfferPrice(price)}
                        </span>
                        {spec.popular ? (
                          <span className="rounded-full bg-[#FF3D1F] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-white">
                            ★
                          </span>
                        ) : slotPill ? (
                          <span className="rounded-full bg-[#E9F6F0] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#0F8B5F]">
                            {slotPill}
                          </span>
                        ) : null}
                      </div>
                      <span className="line-clamp-2 text-[12px] font-semibold leading-tight text-[#4A4F5A]">
                        {key === "instant-skip"
                          ? zh
                            ? "插队 + Dofollow"
                            : "Instant Skip"
                          : key === "express-dofollow"
                            ? zh
                              ? "永久零广告"
                              : "Ad-Free"
                            : key === "launch-geo-pack"
                              ? zh
                                ? "Launch & GEO"
                                : "Launch & GEO"
                              : key === "category-sponsor-30d"
                                ? zh
                                  ? "分类独占 30d"
                                  : "Hub Sponsor"
                                : key === "featured-sponsor-30d"
                                  ? zh
                                    ? "精选轮播 30d"
                                    : "Featured TV"
                                  : zh
                                    ? "爆发全案 10/10"
                                    : "Launch Surge"}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Secondary Extra Plans Row */}
              <div className="flex flex-wrap items-center gap-2 pt-1 text-[12px]">
                {CHECKOUT_EXTRA_TIERS.map((key) => {
                  const spec = PLAN_ENTITLEMENTS[key];
                  const active = tier === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => selectTier(key)}
                      className={cn(
                        "cursor-pointer rounded-full border px-3 py-1 font-mono text-[11.5px] font-semibold transition-colors",
                        active
                          ? "border-[#0F1115] bg-[#0F1115] text-white"
                          : "border-[#0F1115]/14 bg-[#FAF9F6] text-[#4A4F5A] hover:border-[#0F1115] hover:text-[#0F1115]",
                      )}
                    >
                      {zh ? spec.shortLabelZh : spec.shortLabel}
                    </button>
                  );
                })}
                <Link
                  href={`${prefix}/data`}
                  className="inline-flex items-center gap-1 rounded-full border border-[#0F1115]/12 px-3 py-1 font-mono text-[11.5px] font-semibold text-[#4A4F5A] transition-colors hover:border-[#0F1115] hover:text-[#0F1115]"
                >
                  <Database className="size-3" aria-hidden />
                  /data
                </Link>
              </div>
            </div>
          ) : (
            <div className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-[#0F1115]/10 bg-[#FAF9F6] p-4">
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#B97A00]">
                  {zh ? "开发者数据集订单" : "Developer Dataset Order"}
                </p>
                <p className="font-display text-[20px] font-bold text-[#0F1115]">
                  {datasetPlan ? (zh ? datasetPlan.nameZh : datasetPlan.name) : ""}
                </p>
              </div>
              <Link
                href={`${prefix}/checkout?plan=launch-geo-pack`}
                className="font-mono text-[11.5px] font-semibold text-[#1E4DFF] underline underline-offset-4"
              >
                {zh ? "改为推广方案" : "Switch to Launch"}
              </Link>
            </div>
          )}

          {/* Ultra-Minimal 3-Field Form OR Zero-Dead-End Fallback */}
          {fallback ? (
            <div
              role="status"
              className="flex flex-col gap-3 rounded-2xl border border-[rgba(185,122,0,0.35)] bg-[#FDF8EC] p-5"
            >
              <p className="font-display text-[19px] font-bold text-[#0F1115]">
                {zh ? "订单信息已锁定 — 发邮件即可直收 Stripe 链接" : "Order brief ready — complete via direct desk"}
              </p>
              <p className="text-[13.5px] leading-relaxed text-[#4A4F5A]">
                {zh
                  ? "该档位的在线 Stripe 会话正在同步配置，点击下方即可直发邮件锁定价格并收到官方付款链接。"
                  : "Instant Stripe session checkout is initializing for this SKU. Dispatch your pre-filled brief below to lock this rate and receive a direct Stripe invoice link."}
              </p>
              <div className="flex flex-wrap gap-2">
                <a
                  href={fallback.mailto}
                  className="fs-magnetic-btn h-11 flex-1 bg-[#FF3D1F] px-5 text-[13.5px] font-bold text-white hover:bg-[#DF2B10]"
                >
                  <Mail className="size-4" aria-hidden />
                  {zh ? "发送订单邮件" : "Send Order Brief"}
                  <ExternalLink className="size-3.5" aria-hidden />
                </a>
                <CopyButton
                  text={fallback.summary}
                  label={zh ? "复制摘要" : "Copy brief"}
                  copiedLabel={zh ? "已复制" : "Copied"}
                  className="rounded-full"
                />
              </div>
              <pre className="max-h-36 overflow-auto whitespace-pre-wrap break-all rounded-xl border border-[#0F1115]/10 bg-white p-3 font-mono text-[11px] text-[#0F1115]">
                {fallback.summary}
              </pre>
            </div>
          ) : (
            <form onSubmit={handleCheckoutSubmit} className="space-y-4">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#4A4F5A]">
                {isDatasetMode
                  ? zh
                    ? "2. 接收数据集与发票的邮箱"
                    : "2. Receipt & Download Email"
                  : isAgency
                    ? zh
                      ? "2. 工作室账单邮箱（工具名可选）"
                      : "2. Agency Email (First Tool Optional)"
                    : zh
                      ? "2. 仅需 3 项极简信息（20 秒完成）"
                      : "2. Only 3 Quick Fields (~20 Seconds)"}
              </p>

              {!isDatasetMode ? (
                <>
                  {/* Required 1: Website URL with Live Favicon */}
                  <div className="space-y-1.5">
                    <label htmlFor="desk-website" className="text-[13.5px] font-semibold text-[#0F1115]">
                      {zh ? "官网 URL" : "Website URL"}
                      {!isAgency ? <span className="ms-1 text-[#FF3D1F]">*</span> : null}
                    </label>
                    <div className="relative flex items-center">
                      <span className="pointer-events-none absolute start-2.5">
                        <ToolLogoPad
                          host={cleanHost || undefined}
                          name={toolName || cleanHost || "AI"}
                          size={32}
                        />
                      </span>
                      <input
                        id="desk-website"
                        type="text"
                        inputMode="url"
                        required={!isAgency}
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                        placeholder="https://yourtool.ai"
                        className={cn(inputClass, "ps-13")}
                      />
                    </div>
                  </div>

                  {/* Required 2: Tool Name */}
                  <div className="space-y-1.5">
                    <label htmlFor="desk-name" className="text-[13.5px] font-semibold text-[#0F1115]">
                      {isAgency ? (zh ? "工作室 / 首批工具名（可选）" : "Studio / first tool (optional)") : zh ? "工具名称" : "Tool Name"}
                      {!isAgency ? <span className="ms-1 text-[#FF3D1F]">*</span> : null}
                    </label>
                    <input
                      id="desk-name"
                      type="text"
                      required={!isAgency}
                      value={toolName}
                      onChange={(e) => setToolName(e.target.value)}
                      placeholder="e.g. Remotion, VidFlow MCP"
                      className={inputClass}
                    />
                  </div>
                </>
              ) : null}

              {/* Required 3: Work Email */}
              <div className="space-y-1.5">
                <label htmlFor="desk-email" className="text-[13.5px] font-semibold text-[#0F1115]">
                  {zh ? "工作邮箱（接收上线通知与 Stripe 发票）" : "Work Email (for live link & PDF invoice)"}
                  <span className="ms-1 text-[#FF3D1F]">*</span>
                </label>
                <input
                  id="desk-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="founder@yourtool.ai"
                  className={inputClass}
                />
              </div>

              {/* Conditional Target Hub (ONLY for $89 Category Hub & $299 Surge!) */}
              {needsHub ? (
                <div className="space-y-1.5">
                  <label htmlFor="desk-hub" className="text-[13.5px] font-semibold text-[#0F1115]">
                    {zh ? "目标独占分类页（Hub）" : "Target Category Hub"}
                  </label>
                  <select
                    id="desk-hub"
                    value={targetHub}
                    onChange={(e) => setTargetHub(e.target.value)}
                    className={inputClass}
                  >
                    <option value="">{zh ? "选择要独占的分类页…" : "Choose a hub to own…"}</option>
                    {hubs.map((h) => (
                      <option key={h.slug} value={h.slug}>
                        {h.label}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}

              {/* Collapsed Optional Details Disclosure */}
              {!isDatasetMode ? (
                <div className="rounded-2xl border border-[#0F1115]/10 bg-[#FAF9F6]">
                  <button
                    type="button"
                    aria-expanded={showOptional}
                    onClick={() => setShowOptional((v) => !v)}
                    className="flex w-full cursor-pointer items-center justify-between gap-2 px-4 py-3 text-start text-[13px] font-semibold text-[#4A4F5A] transition-colors hover:text-[#0F1115]"
                  >
                    <span>
                      {zh
                        ? "+ 添加选填信息（优惠码、演示视频、MCP 链接，上线后随时可改）"
                        : "+ Add optional details (editable anytime after launch)"}
                    </span>
                    <ChevronDown
                      className={cn(
                        "size-4 shrink-0 transition-transform",
                        showOptional && "rotate-180",
                      )}
                      aria-hidden
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {showOptional ? (
                      <motion.div
                        initial={reduced ? false : { opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: DUR_MICRO }}
                        className="overflow-hidden"
                      >
                        <div className="grid gap-3 border-t border-[#0F1115]/[0.08] p-4 sm:grid-cols-2">
                          <div className="space-y-1">
                            <label htmlFor="opt-promo" className="text-[12px] font-semibold text-[#4A4F5A]">
                              {zh ? "专属优惠码" : "Promo code"}
                            </label>
                            <input
                              id="opt-promo"
                              value={promoCode}
                              onChange={(e) => setPromoCode(e.target.value)}
                              placeholder="FRAMESTACK20"
                              maxLength={32}
                              className="h-10 w-full rounded-lg border border-[#0F1115]/14 bg-white px-3 text-[13.5px] text-[#0F1115]"
                            />
                          </div>
                          <div className="space-y-1">
                            <label htmlFor="opt-pricing" className="text-[12px] font-semibold text-[#4A4F5A]">
                              {zh ? "价格页 URL" : "Pricing URL"}
                            </label>
                            <input
                              id="opt-pricing"
                              type="url"
                              value={pricingUrl}
                              onChange={(e) => setPricingUrl(e.target.value)}
                              placeholder="https://yourtool.ai/pricing"
                              className="h-10 w-full rounded-lg border border-[#0F1115]/14 bg-white px-3 text-[13.5px] text-[#0F1115]"
                            />
                          </div>
                          <div className="space-y-1">
                            <label htmlFor="opt-demo" className="text-[12px] font-semibold text-[#4A4F5A]">
                              {zh ? "演示视频 URL" : "Demo video URL"}
                            </label>
                            <input
                              id="opt-demo"
                              type="url"
                              value={demoUrl}
                              onChange={(e) => setDemoUrl(e.target.value)}
                              placeholder="https://youtube.com/watch?v=..."
                              className="h-10 w-full rounded-lg border border-[#0F1115]/14 bg-white px-3 text-[13.5px] text-[#0F1115]"
                            />
                          </div>
                          <div className="space-y-1">
                            <label htmlFor="opt-mcp" className="text-[12px] font-semibold text-[#4A4F5A]">
                              {zh ? "MCP / 文档 URL" : "MCP / Docs URL"}
                            </label>
                            <input
                              id="opt-mcp"
                              type="url"
                              value={mcpUrl}
                              onChange={(e) => setMcpUrl(e.target.value)}
                              placeholder="https://docs.yourtool.ai/mcp"
                              className="h-10 w-full rounded-lg border border-[#0F1115]/14 bg-white px-3 text-[13.5px] text-[#0F1115]"
                            />
                          </div>
                          <div className="space-y-1 sm:col-span-2">
                            <label htmlFor="opt-tagline" className="text-[12px] font-semibold text-[#4A4F5A]">
                              {zh ? "一句话定位标语" : "One-line pitch / tagline"}
                            </label>
                            <textarea
                              id="opt-tagline"
                              rows={2}
                              maxLength={220}
                              value={tagline}
                              onChange={(e) => setTagline(e.target.value)}
                              placeholder={
                                zh
                                  ? "例：远程 MCP 自动剪辑与云端渲染 API"
                                  : "e.g. Remote MCP server & cloud render API for automated rough cuts"
                              }
                              className="w-full rounded-lg border border-[#0F1115]/14 bg-white px-3 py-2 text-[13.5px] text-[#0F1115]"
                            />
                          </div>
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              ) : null}

              {/* Transparent Order Receipt */}
              <div className="space-y-2.5 rounded-2xl border border-[#0F1115]/10 bg-[#F8F6F1] p-4">
                <div className="flex items-center justify-between gap-2 text-[14px]">
                  <span className="font-semibold text-[#0F1115]">
                    {isDatasetMode && datasetPlan
                      ? zh
                        ? datasetPlan.nameZh
                        : datasetPlan.name
                      : zh
                        ? activeSpec.nameZh
                        : activeSpec.name}
                  </span>
                  <span className="font-mono font-semibold text-[#0F1115] tabular-nums">
                    {formatUsd(standardCents)}
                  </span>
                </div>
                {!isDatasetMode && activeSpec.bonuses.length > 0 ? (
                  <div className="flex items-center justify-between gap-2 text-[13px] text-[#4A4F5A]">
                    <span>
                      {zh
                        ? `随单附赠权益（${activeSpec.bonuses.length} 项）`
                        : `${activeSpec.bonuses.length}× included bonuses`}
                    </span>
                    <span className="font-mono font-semibold text-[#0F8B5F]">
                      {zh ? "免费附赠" : "Included"}
                    </span>
                  </div>
                ) : null}
                {otoSavingsCents > 0 ? (
                  <div className="flex items-center justify-between gap-2 text-[13px] font-semibold text-[#0F8B5F]">
                    <span>{zh ? "限时认领 / 提交后特惠" : "Founder OTO / Claim savings"}</span>
                    <span className="font-mono tabular-nums">−{formatUsd(otoSavingsCents)}</span>
                  </div>
                ) : null}
                {!isDatasetMode && activeSpec.mathAnchor ? (
                  <p className="rounded-lg bg-[#E9F6F0] px-2.5 py-1.5 text-[12px] font-semibold text-[#0F8B5F]">
                    {zh ? activeSpec.mathAnchorZh : activeSpec.mathAnchor}
                  </p>
                ) : null}
                <div className="flex items-baseline justify-between gap-2 border-t border-[#0F1115]/10 pt-2.5">
                  <span className="text-[14px] font-bold text-[#0F1115]">
                    {zh ? "应付总额" : "Total Due Today"}
                  </span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-display text-[30px] font-bold leading-none text-[#0F1115] tabular-nums">
                      {formatUsd(effectiveCents)}
                    </span>
                    <span className="font-mono text-[11.5px] font-semibold text-[#4A4F5A]">
                      {zh ? "USD · 一次性" : "USD · One-Time"}
                    </span>
                  </div>
                </div>
              </div>

              {error ? (
                <p
                  role="alert"
                  className="rounded-xl border border-[#DF2B10]/30 bg-[#FFF1EE] px-3.5 py-2.5 text-[13px] font-semibold text-[#C82C13]"
                >
                  {error}
                </p>
              ) : null}

              {/* Magnetic Primary CTA */}
              <button
                type="submit"
                disabled={submitting}
                className="fs-magnetic-btn h-14 w-full cursor-pointer bg-[#FF3D1F] px-6 text-[15.5px] font-bold text-white shadow-[0_14px_30px_-10px_rgba(255,61,31,0.65)] hover:bg-[#DF2B10] disabled:opacity-65"
              >
                {submitting ? (
                  <>
                    <Loader2 className="size-4.5 animate-spin" aria-hidden />
                    {zh ? "正在打开 Stripe 安全结账…" : "Opening Stripe Checkout…"}
                  </>
                ) : (
                  <>
                    <Zap className="size-4 fill-current" aria-hidden />
                    <span>
                      {zh
                        ? `Stripe 支付 ${formatUsd(effectiveCents)} 并 5 分钟上线`
                        : `Pay ${formatUsd(effectiveCents)} with Stripe & Go Live in <5 Min`}
                    </span>
                    <ArrowRight className="size-4" aria-hidden />
                  </>
                )}
              </button>

              <p className="flex items-center justify-center gap-1.5 text-center text-[12px] font-medium text-[#4A4F5A]">
                <ShieldCheck className="size-4 shrink-0 text-[#0F8B5F]" aria-hidden />
                <span>
                  {zh
                    ? "ExGrowth LLC 官方收款 · 不符准入 3 个工作日全额退款 · 自动开具 PDF 发票"
                    : "ExGrowth LLC · 100% 3-day eligibility refund · Stripe PDF invoice"}
                </span>
              </p>
            </form>
          )}
        </aside>
      </main>
    </div>
  );
}
