"use client";

import { track } from "@vercel/analytics";
import { ArrowRight, Check, Layers, Mail, Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { type HubOption } from "@/components/checkout-intake-modal";
import { FulfillmentStepper } from "@/components/checkout/fulfillment-stepper";
import { CopyButton } from "@/components/copy-button";
import { ToolLogoPad } from "@/components/hotlink-image";
import { LivePlacementPreviewer } from "@/components/sponsor/live-placement-previewer";
import { SaasPricingGrid } from "@/components/sponsor/saas-pricing-grid";
import { SlaSealStrip } from "@/components/sponsor/sla-seal-strip";
import { SlotAvailabilityMatrix, type HubSlotItem } from "@/components/sponsor/slot-availability-matrix";
import { TierDiffTable } from "@/components/sponsor/tier-diff-table";
import { siteConfig } from "@/config/site";
import { localePrefix } from "@/i18n/config";
import {
  OFFER_BENEFITS,
  PLAN_ENTITLEMENTS,
  REAL_PROOF_METRICS,
  buildCheckoutHref,
  extractCleanHost,
  isZhLocale,
  type OfferTierKey,
} from "@/lib/offer-matrix";
import { sponsorPlans } from "@/lib/plans";
import {
  SPONSOR_INQUIRY_EMAIL,
  SPONSOR_OFFER_VIEW,
  getSponsorInquiryTerms,
  sponsorOfferAnalytics,
} from "@/lib/sponsor-inquiry";
import type { SlotAvailabilityInfo } from "@/lib/sponsors";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

const viewedOffers = new Set<string>();

type AvailabilityMap = {
  featured: SlotAvailabilityInfo;
  ribbon: SlotAvailabilityInfo;
  category: SlotAvailabilityInfo;
};

export function SponsorView({
  locale,
  toolCount,
  hubs,
  hubSlots,
  paymentLinks,
  availability,
  heroCopy,
  faq,
}: {
  locale: Locale;
  toolCount: number;
  hubs: readonly HubOption[];
  hubSlots?: readonly HubSlotItem[];
  paymentLinks: Record<string, string | null>;
  availability: AvailabilityMap;
  heroCopy?: { eyebrow: string; title: string; subtitle: string; usdBillingNote: string };
  faq: ReactNode;
}) {
  const zh = isZhLocale(locale);
  const prefix = localePrefix(locale);
  const isSandboxLinks = Object.values(paymentLinks).some((u) =>
    Boolean(u && /buy\.stripe\.com\/test_/i.test(u)),
  );
  const [checkoutSuccess, setCheckoutSuccess] = useState<{
    sessionId?: string;
    testMode: boolean;
  } | null>(null);
  const [claimToolSlug, setClaimToolSlug] = useState<string>("");
  const [previewName, setPreviewName] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [previewTier, setPreviewTier] = useState<OfferTierKey>("launch-geo-pack");

  const resolvedHubSlots: readonly HubSlotItem[] =
    hubSlots ??
    hubs.map((h) => ({
      slug: h.slug,
      label: h.label,
      available: true,
    }));

  const cleanHost = extractCleanHost(previewUrl);
  const previewSpec = PLAN_ENTITLEMENTS[previewTier];

  useEffect(() => {
    const id = window.setTimeout(() => {
      const sp = new URLSearchParams(window.location.search);
      if (sp.get("checkout") === "success") {
        const sid = sp.get("session_id") || undefined;
        setCheckoutSuccess({ sessionId: sid, testMode: Boolean(sid?.startsWith("cs_test_")) });
      }
      const toolParam = sp.get("tool")?.trim();
      if (toolParam) {
        setClaimToolSlug(toolParam);
        setPreviewName(toolParam);
      }
      for (const plan of sponsorPlans) {
        if (viewedOffers.has(plan.id)) continue;
        viewedOffers.add(plan.id);
        track(SPONSOR_OFFER_VIEW, sponsorOfferAnalytics(plan));
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const customSubject = zh
    ? "FrameStack 定制合作咨询：多月排期 / 对公发票"
    : "FrameStack Custom Partnership Inquiry: Multi-Month / Manual Invoice";
  const customBody = (
    zh
      ? [
          "站点：FrameStack",
          "合作类型（全站精选赞助位 / 季度通票 / 对公发票）：",
          "产品名称与 URL：",
          "目标上线日期：",
          "",
          "这是合作咨询，不是结账。",
        ]
      : [
          "Site: FrameStack",
          "Partnership type (Featured Sponsor / Quarterly Pass / Manual Invoice):",
          "Product name & URL:",
          "Target launch date:",
          "",
          "This message is an inquiry, not a checkout.",
        ]
  ).join("\n");
  const customMailto = `mailto:${SPONSOR_INQUIRY_EMAIL}?subject=${encodeURIComponent(customSubject)}&body=${encodeURIComponent(customBody)}`;
  const terms = getSponsorInquiryTerms(locale);

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-[1280px] flex-col gap-8 overflow-x-clip px-4 py-5 sm:px-6 sm:py-6">
      <span id="category-sponsor-anchor" className="sr-only" aria-hidden />

      {checkoutSuccess ? (
        <div className="space-y-4">
          <div
            role="status"
            className="rounded-2xl border border-[#0F8B5F]/30 bg-[#E9F6F0] px-5 py-4 text-[#0F1115]"
          >
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#0F8B5F]">
              {checkoutSuccess.testMode
                ? zh
                  ? "Stripe 沙盒测试订单已确认"
                  : "Stripe Sandbox Test Order Confirmed"
                : zh
                  ? "订单已确认 · 自动化交付已触发"
                  : "Order Confirmed · Automated Delivery Triggered"}
            </p>
            <p className="mt-1 text-[14.5px] font-medium text-[#0F1115]">
              {zh
                ? "确认回执已发送至你的结账邮箱。Launch/Express 订单将在 5 分钟内自动核验上线；赞助位会在上线前确认素材与排期。"
                : "Your Stripe receipt has been emailed. Launch & Express orders trigger automated verification in <5 min; sponsor creatives are reviewed pre-launch."}
            </p>
            {checkoutSuccess.sessionId ? (
              <p className="mt-1 font-mono text-[11.5px] text-[#4A4F5A]">
                Session: {checkoutSuccess.sessionId}
              </p>
            ) : null}
          </div>
          <FulfillmentStepper activeStep={2} zh={zh} />
        </div>
      ) : null}

      {isSandboxLinks ? (
        <div
          role="status"
          className="rounded-2xl border border-[rgba(185,122,0,0.35)] bg-[#FDF8EC] px-5 py-3 text-[13.5px] font-medium text-[#8F5E00]"
        >
          {zh
            ? "Stripe 沙盒测试模式：无真实扣费，测试卡 4242 4242 4242 4242 可走通完整结账与邮件回执。"
            : "Stripe Sandbox Test Mode: Zero real charge. Test card 4242 4242 4242 4242 completes checkout end-to-end."}
        </div>
      ) : null}

      {claimToolSlug ? (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[rgba(185,122,0,0.35)] bg-[#FDF8EC] px-5 py-3.5"
        >
          <p className="text-[14px] font-medium text-[#0F1115]">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#B97A00]">
              {zh ? "创始人认领模式 · " : "Founder Claim · "}
            </span>
            <strong>{claimToolSlug}</strong> —{" "}
            {zh
              ? "已解锁 $19 永久 Dofollow + 零广告特惠（立省 $10）"
              : "$19 Permanent Dofollow + Ad-Free rate unlocked (save $10)"}
          </p>
          <Link
            href={buildCheckoutHref(prefix, {
              plan: "express-dofollow",
              oto: true,
              tool: claimToolSlug,
              name: claimToolSlug,
            })}
            className="fs-magnetic-btn h-9 bg-[#FF3D1F] px-4 text-[12.5px] font-bold text-white hover:bg-[#DF2B10]"
          >
            {zh ? "前往 $19 认领 →" : "Claim for $19 →"}
          </Link>
        </div>
      ) : null}

      {/* Compact Daylight SaaS Hero */}
      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(185,122,0,0.3)] bg-[#FDF8EC] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#8F5E00]">
            <Sparkles className="size-3" aria-hidden />
            {heroCopy?.eyebrow ??
              (zh ? "一次性买断 · 不自动续费 · 5 分钟自助交付" : "One-time pricing · Zero auto-renew · <5 min delivery")}
          </span>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[12px] font-semibold text-[#4A4F5A] tabular-nums">
            {REAL_PROOF_METRICS.map((m) => (
              <span key={m.label}>
                <strong className="text-[#0F1115]">
                  {m.label === "Verified tools" ? toolCount : m.value}
                </strong>{" "}
                {zh ? m.labelZh : m.label}
              </span>
            ))}
          </div>
        </div>

        <h1 className="max-w-4xl font-display text-[32px] font-bold leading-[1.06] tracking-[-0.035em] text-[#0F1115] sm:text-[46px]">
          {heroCopy?.title ??
            (zh
              ? "发布收录、永久 Dofollow 与高意向原生赞助"
              : "Launch Your AI Video Tool, MCP, or Render API")}
        </h1>
        <p className="max-w-3xl text-[16px] leading-relaxed text-[#4A4F5A] sm:text-[17px]">
          {heroCopy?.subtitle ??
            (zh
              ? "清晰对比每一档权益差异，5 分钟自动化上线并解锁永久 dofollow、永久零广告主页与 llms.txt / framestack-mcp 结构化引用。全部一次性买断，绝无自动续费。"
              : "Put your AI video editor, MCP server, or rendering API in front of builders actively comparing stacks — plus permanent dofollow, Ad-Free brand defense, and structured llms.txt + framestack-mcp GEO citation.")}
        </p>
      </header>

      {/* ABOVE-THE-FOLD 3-COLUMN SAAS PRICING GRID */}
      <SaasPricingGrid
        prefix={prefix}
        zh={zh}
        featuredAvailability={availability.featured}
        toolName={previewName}
        websiteUrl={previewUrl}
        claimToolSlug={claimToolSlug}
      />

      {/* INTERACTIVE LIVE PLACEMENT PREVIEWER + BENEFIT DELTA */}
      <section
        aria-labelledby="live-preview-heading"
        className="grid gap-5 rounded-3xl border border-[#0F1115]/10 bg-white p-5 shadow-[0_14px_38px_-22px_rgba(15,17,21,0.14)] sm:p-7 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center"
      >
        <div className="flex min-w-0 flex-col gap-4">
          <div className="space-y-1.5">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#B97A00]">
              {zh ? "输入产品实时预览" : "Live Placement Simulator"}
            </p>
            <h2 id="live-preview-heading" className="font-display text-2xl font-bold tracking-tight text-[#0F1115]">
              {zh ? "付款前，先看你的产品长什么样" : "Preview your tool live before you pay"}
            </h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label htmlFor="preview-url" className="text-[12.5px] font-semibold text-[#0F1115]">
                {zh ? "官网 URL（自动抓取图标）" : "Website URL (auto-favicon)"}
              </label>
              <div className="relative flex items-center">
                <span className="pointer-events-none absolute start-2">
                  <ToolLogoPad host={cleanHost || undefined} name={previewName || "AI"} size={22} />
                </span>
                <input
                  id="preview-url"
                  type="text"
                  value={previewUrl}
                  onChange={(e) => setPreviewUrl(e.target.value)}
                  placeholder="https://yourtool.ai"
                  className="h-10 w-full rounded-xl border border-[#0F1115]/14 bg-[#FAF9F6] ps-9 pe-3 text-[13.5px] text-[#0F1115] focus-visible:border-[#0F1115] focus-visible:bg-white focus-visible:outline-hidden"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label htmlFor="preview-name" className="text-[12.5px] font-semibold text-[#0F1115]">
                {zh ? "工具名称" : "Tool Name"}
              </label>
              <input
                id="preview-name"
                type="text"
                value={previewName}
                onChange={(e) => setPreviewName(e.target.value)}
                placeholder="e.g. Remotion"
                className="h-10 w-full rounded-xl border border-[#0F1115]/14 bg-[#FAF9F6] px-3 text-[13.5px] text-[#0F1115] focus-visible:border-[#0F1115] focus-visible:bg-white focus-visible:outline-hidden"
              />
            </div>
          </div>

          {/* Mini Tier Delta Switcher */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(["instant-skip", "express-dofollow", "launch-geo-pack", "featured-sponsor-30d"] as const).map(
              (key) => {
                const active = previewTier === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setPreviewTier(key)}
                    className={cn(
                      "cursor-pointer rounded-full border px-3 py-1 font-mono text-[11.5px] font-bold transition-colors",
                      active
                        ? "border-[#0F1115] bg-[#0F1115] text-white"
                        : "border-[#0F1115]/12 bg-[#FAF9F6] text-[#4A4F5A] hover:border-[#0F1115]",
                    )}
                  >
                    {PLAN_ENTITLEMENTS[key].shortLabel}
                  </button>
                );
              },
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {OFFER_BENEFITS.slice(0, 6).map((b) => {
              const on = previewSpec.perks[b.id].status === "included";
              const shortText = zh
                ? ({
                    "auto-publish": "5 分钟上线",
                    "dofollow-link": "永久 Dofollow",
                    "ad-free": "永久零广告",
                    "no-rival-ads": "屏蔽竞品赞助",
                    multilingual: "双语 + 22 语种",
                    "rich-media": "视频 + MCP 块",
                  } as Record<string, string>)[b.id] ?? b.labelZh
                : ({
                    "auto-publish": "<5 min live",
                    "dofollow-link": "Permanent dofollow",
                    "ad-free": "Ad-Free forever",
                    "no-rival-ads": "No rival ads",
                    multilingual: "EN/ZH + 22 locales",
                    "rich-media": "Demo + MCP block",
                  } as Record<string, string>)[b.id] ?? b.label;
              return (
                <span
                  key={b.id}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-semibold",
                    on
                      ? "bg-[#E9F6F0] text-[#0F8B5F]"
                      : "bg-[#F3F1EC] text-[#6B717E] line-through",
                  )}
                >
                  {on ? <Check className="size-3 stroke-[2.75]" aria-hidden /> : null}
                  {shortText}
                </span>
              );
            })}
          </div>

          <Link
            href={buildCheckoutHref(prefix, {
              plan: previewTier,
              name: previewName,
              url: previewUrl,
            })}
            className="fs-magnetic-btn h-11 w-fit bg-[#FF3D1F] px-5 text-[13.5px] font-bold text-white hover:bg-[#DF2B10]"
          >
            {zh
              ? "带着此配置进入全屏收款台 →"
              : "Open Full-Screen Launch Desk →"}
          </Link>
        </div>

        <LivePlacementPreviewer
          toolName={previewName}
          websiteUrl={previewUrl}
          activeTier={previewTier}
          zh={zh}
          compact
        />
      </section>

      {/* SIDE-BY-SIDE SAAS COMPARISON MATRIX */}
      <TierDiffTable
        prefix={prefix}
        zh={zh}
        toolName={previewName}
        websiteUrl={previewUrl}
      />

      {/* REAL LIVE INVENTORY: 2 Featured + 1 Ribbon + 11 Clickable Hub Dots */}
      <SlotAvailabilityMatrix
        prefix={prefix}
        zh={zh}
        featured={availability.featured}
        ribbon={availability.ribbon}
        hubSlots={resolvedHubSlots}
        toolName={previewName}
        websiteUrl={previewUrl}
      />

      {/* 4-Icon Daylight Trust & SLA Seal */}
      <SlaSealStrip zh={zh} />

      {/* Compact Custom Partnership & Manual Invoicing Row */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#0F1115]/10 bg-white px-6 py-5 shadow-[0_10px_26px_-18px_rgba(15,17,21,0.12)]">
        <div className="flex max-w-2xl items-start gap-3">
          <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-xl bg-[#F8F6F1] text-[#0F1115]">
            <Layers className="size-5" aria-hidden />
          </span>
          <div>
            <h2 className="font-display text-[18px] font-bold text-[#0F1115]">
              {zh ? "需要年度排期、多产品打包或企业对公发票？" : "Need an annual calendar or manual enterprise invoice?"}
            </h2>
            <p className="text-[13.5px] text-[#4A4F5A]">
              {zh
                ? `由 ExGrowth LLC 直接对接：${siteConfig.operator.email}`
                : `Handled directly by ExGrowth LLC — ${siteConfig.operator.email}`}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={customMailto}
            className="fs-magnetic-btn h-10 bg-[#0F1115] px-4 text-[13px] font-semibold text-white hover:bg-[#232730]"
          >
            <Mail className="size-3.5" aria-hidden />
            {zh ? "商务邮件" : "Email Desk"}
            <ArrowRight className="size-3.5" aria-hidden />
          </a>
          <CopyButton
            text={siteConfig.operator.email}
            label={zh ? "复制邮箱" : "Copy email"}
            copiedLabel={zh ? "已复制" : "Copied"}
            className="rounded-full"
          />
        </div>
      </section>

      <section
        aria-label={zh ? "规则与退款保障" : "Rules & refund policy"}
        className="rounded-3xl border border-[#0F1115]/10 bg-[#F8F6F1] px-5 py-4 text-[13px] leading-relaxed text-[#4A4F5A] sm:px-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#0F1115]">
          <span>{zh ? "规则与退款保障" : "Rules & refund policy"}</span>
          <span className="text-[#8F5E00]">
            {zh
              ? "全站精选严格限 2 席 · 分类独占每类限 1 席"
              : "Featured capped at 2 sitewide · Category capped at 1 per hub"}
          </span>
        </div>
        <div className="grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
          <p>
            {zh
              ? "所有赞助位标注「Sponsored」，链接使用 rel=\"sponsored noopener\"。"
              : "Every paid slot is labeled “Sponsored”; links use rel=\"sponsored noopener\"."}
          </p>
          <p>
            {zh
              ? "付费内容最多占首屏 30%；未售出的位置显示自然结果。"
              : "Paid entries take at most 30% of the first screen; unsold slots show organic results."}
          </p>
          <p>
            {zh
              ? "赞助与快速收录均不改变工具页官网证据、自然排序或 MCP/API 输出。"
              : "Paid plans never change official evidence checkmarks, organic ranking, or MCP/API output."}
          </p>
          <p>
            {zh
              ? "投放或审核前如不符合准入主题，3 个工作日内 100% 原路退款。"
              : "Creative or tool eligibility is reviewed before launch; ineligible submissions receive a 100% refund within 3 business days."}
          </p>
          <p>
            {zh
              ? "打包直省 $66–$137，一站锁定发布期全站增长。"
              : "Save $66–$137 with bundled launch, 90-day, and agency packs."}
          </p>
          <p>
            {zh
              ? "全部方案均为一次性付费，绝不自动扣费；不符合准入或未上线 100% 原路退款。"
              : "Every SKU is one-time payment with zero auto-renew. 100% full refund if ineligible or pre-launch creative is rejected."}
          </p>
        </div>
        <ul className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 border-t border-[#0F1115]/[0.08] pt-2.5 font-mono text-[11.5px] text-[#6B717E]">
          {terms.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 text-[14px] text-[#4A4F5A]">
        <p>
          {zh ? "只想免费收录？" : "Just want a free listing?"}{" "}
          <Link href={`${prefix}/submit`} className="font-semibold text-[#1E4DFF] underline underline-offset-4">
            {zh ? "提交收录 →" : "Submit a listing →"}
          </Link>
        </p>
        <p className="font-mono text-[12px] text-[#6B717E]">
          {heroCopy?.usdBillingNote ??
            (zh ? "全部以 USD 结算 · 一次性买断无续费" : "All plans billed once in USD · Zero auto-renew")}
        </p>
      </div>

      {faq}
    </div>
  );
}
