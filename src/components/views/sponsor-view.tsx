"use client";

import { track } from "@vercel/analytics";
import {
  ArrowRight,
  Check,
  Database,
  Layers,
  Mail,
  Package,
  ShieldCheck,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { CheckoutIntakeModal, type HubOption } from "@/components/checkout-intake-modal";
import { CopyButton } from "@/components/copy-button";
import { Hero20 } from "@/components/blocks/hero-20";
import { siteConfig } from "@/config/site";
import { localePrefix } from "@/i18n/config";
import {
  bundlePlans,
  formatUsd,
  launchPlans,
  sponsorPlans,
  type CommercialPlan,
} from "@/lib/plans";
import {
  SPONSOR_INQUIRY_CLICK,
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

type SegmentTab = "all" | "launch" | "sponsor" | "bundle";

export function SponsorView({
  locale,
  toolCount,
  hubs,
  paymentLinks,
  availability,
  heroCopy,
  faq,
}: {
  locale: Locale;
  toolCount: number;
  hubs: readonly HubOption[];
  paymentLinks: Record<string, string | null>;
  availability: AvailabilityMap;
  heroCopy?: { eyebrow: string; title: string; subtitle: string; usdBillingNote: string };
  faq: ReactNode;
}) {
  const zh = locale === "zh";
  const prefix = localePrefix(locale);
  const terms = getSponsorInquiryTerms(locale);
  const isSandboxLinks = Object.values(paymentLinks).some((u) => Boolean(u && /buy\.stripe\.com\/test_/i.test(u)));
  const [checkoutSuccess, setCheckoutSuccess] = useState<{ sessionId?: string; testMode: boolean } | null>(null);
  const [segment, setSegment] = useState<SegmentTab>("all");
  const [claimToolSlug, setClaimToolSlug] = useState<string>("");
  const [modalPlan, setModalPlan] = useState<CommercialPlan | null>(null);
  const [modalOto, setModalOto] = useState(false);

  const featuredAvail = availability.featured;
  const openFeaturedCount = Math.max(0, featuredAvail.capacity - featuredAvail.bookedCount);

  useEffect(() => {
    const id = window.setTimeout(() => {
      const sp = new URLSearchParams(window.location.search);
      if (sp.get("checkout") === "success") {
        const sid = sp.get("session_id") || undefined;
        setCheckoutSuccess({ sessionId: sid, testMode: Boolean(sid?.startsWith("cs_test_")) });
      }
      const toolParam = sp.get("tool")?.trim();
      if (toolParam) setClaimToolSlug(toolParam);

      for (const plan of sponsorPlans) {
        if (viewedOffers.has(plan.id)) continue;
        viewedOffers.add(plan.id);
        track(SPONSOR_OFFER_VIEW, sponsorOfferAnalytics(plan));
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  function openCheckout(plan: CommercialPlan, oto = false) {
    track(SPONSOR_INQUIRY_CLICK, {
      site: "FrameStack",
      slot: plan.slot ?? plan.group,
      tier: plan.id,
      period: plan.interval ?? "one-time",
    });
    setModalPlan(plan);
    setModalOto(oto);
  }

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

  const showLaunch = segment === "all" || segment === "launch";
  const showSponsor = segment === "all" || segment === "sponsor";
  const showBundle = segment === "all" || segment === "bundle";

  return (
    <div className="mx-auto flex max-w-content flex-col gap-10 px-4 py-10">
      {checkoutSuccess ? (
        <div role="status" className="rounded-2xl border border-info-verified/45 bg-info-verified/10 px-5 py-4 text-sm">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-info-verified">
            {checkoutSuccess.testMode
              ? zh
                ? "Stripe 沙盒测试订单已确认"
                : "Stripe Sandbox test order confirmed"
              : zh
                ? "订单已确认 · 自动化交付已触发"
                : "Order confirmed · Automated delivery triggered"}
          </p>
          <p className="mt-1 text-foreground/90">
            {zh
              ? "确认回执已发送至你的结账邮箱。Launch/Express 订单将在 5 分钟内自动触发上线核验；赞助位将在上线前与你确认素材与档期。"
              : "Confirmation email has been dispatched to your checkout email. Launch & Express orders trigger automated verification in <5 min; sponsor placements are confirmed pre-launch."}
          </p>
          {checkoutSuccess.sessionId ? (
            <p className="mt-1 font-mono text-xs text-muted-foreground">Session ID: {checkoutSuccess.sessionId}</p>
          ) : null}
        </div>
      ) : null}

      {isSandboxLinks ? (
        <div
          role="status"
          className="rounded-2xl border border-amber-500/45 bg-amber-500/10 px-5 py-3.5 text-sm text-foreground"
        >
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-amber-400">
            {zh ? "Stripe 沙盒测试模式 · 不产生真实扣费" : "Stripe Sandbox Test Mode · No real charge"}
          </p>
          <p className="mt-1 text-muted-foreground">
            {zh
              ? "当前结账链接连向 Stripe 沙盒环境，可用测试卡 4242 4242 4242 4242 测试完整结账与回信链路。"
              : "Checkout links currently run in Stripe Sandbox. Test checkout & email confirmation with card 4242 4242 4242 4242 (zero real charge)."}
          </p>
        </div>
      ) : null}

      {claimToolSlug ? (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/50 bg-primary/10 px-5 py-3.5 text-sm"
        >
          <p className="text-foreground">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">
              {zh ? "工具认领升级模式：" : "Founder claim mode: "}
            </span>{" "}
            <strong className="font-semibold">{claimToolSlug}</strong> —{" "}
            {zh
              ? "已为你解锁 $19 极速永久 Dofollow + 零广告认领特惠，或选择 $49 完整 Launch & GEO 增长包。"
              : "Claim rate unlocked: upgrade to Permanent Dofollow + Ad-Free for $19 (save $10) or choose the $49 Launch & GEO Pack."}
          </p>
          <button
            type="button"
            onClick={() => openCheckout(launchPlans.find((p) => p.id === "express-dofollow") ?? launchPlans[0], true)}
            className="btn-primary min-h-9 rounded-full px-4 py-1.5 text-xs"
          >
            {zh ? "立即 $19 认领升级" : "Claim for $19"}
            <ArrowRight className="size-3.5" aria-hidden />
          </button>
        </div>
      ) : null}

      <Hero20
        eyebrow={heroCopy?.eyebrow ?? (zh ? "一次性买断 · 不自动续费 · 5 分钟自助交付" : "One-time transparent pricing · Zero auto-renew · <5 min delivery")}
        title={heroCopy?.title ?? (zh ? "发布收录、永久 Dofollow 与高意向原生赞助" : "Launch Your AI Video Tool, MCP, or Render API")}
        description={
          <div className="flex max-w-3xl flex-col gap-3">
            <p className="text-lg text-muted-foreground">
              {heroCopy?.subtitle ??
                (zh
                  ? "把你的产品精准呈现给正在对比 MCP 服务器、渲染 API 与剪辑工作流的开发团队与 AI 搜索引擎。所有付费位明确标注「Sponsored」，绝不改变自然排名或官网原文证据。"
                  : "Put your AI video editor, MCP server, or rendering API in front of builders actively comparing stacks — plus structured llms.txt & framestack-mcp GEO citation. Every sponsor slot is labeled “Sponsored” and never alters organic rank or evidence.")}
            </p>
            <p className="font-mono text-xs text-primary">
              {heroCopy?.usdBillingNote ??
                (zh
                  ? "全部方案均为一次性付费，绝不自动扣费；不符合准入或未上线 100% 原路退款。"
                  : "Every SKU is one-time payment with zero auto-renew. 100% full refund if ineligible or pre-launch creative is rejected.")}
            </p>
          </div>
        }
        metrics={[
          { value: `${toolCount}+`, label: zh ? "核验工具目录" : "Verified tools listed" },
          { value: "<5 min", label: zh ? "自动化极速上线" : "Automated Launch SLA" },
          {
            value: `${openFeaturedCount} / ${featuredAvail.capacity}`,
            label: zh ? "全站精选席位余量" : "Featured slots open",
          },
          { value: "100%", label: zh ? "不通过全额退款" : "Refund if ineligible" },
        ]}
      />

      {/* Segment Filter Bar + /data bridge */}
      <nav
        aria-label={zh ? "按方案类型切换" : "Filter offer categories"}
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/70 bg-surface-1/80 p-2"
      >
        <div className="flex flex-wrap items-center gap-1.5" role="tablist">
          {(
            [
              { id: "all", en: "All Plans (8)", zh: "全部推广方案 (8)" },
              { id: "launch", en: "Launch & SEO Packs", zh: "极速收录与 GEO" },
              { id: "sponsor", en: "Sponsorship Slots", zh: "原生赞助席位" },
              { id: "bundle", en: "Bundles & Agency", zh: "爆发全案与工作室" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={segment === tab.id}
              onClick={() => setSegment(tab.id)}
              className={cn(
                "min-h-10 rounded-full px-4 text-sm font-medium transition-colors",
                segment === tab.id
                  ? "bg-primary font-semibold text-primary-foreground"
                  : "text-muted-foreground hover:bg-surface-2 hover:text-foreground",
              )}
            >
              {zh ? tab.zh : tab.en}
            </button>
          ))}
        </div>
        <Link
          href={`${prefix}/data`}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-border/70 bg-background/60 px-4 font-mono text-xs font-medium text-foreground/90 transition-colors hover:border-primary/70 hover:text-primary"
        >
          <Database className="size-3.5 text-primary" aria-hidden />
          {zh ? "开发者数据集与本地 MCP ($49 / $129) →" : "Developer Datasets & Local MCP ($49 / $129) →"}
        </Link>
      </nav>

      {/* Value pillars */}
      <section aria-labelledby="why-sponsor-title" className="grid gap-4 md:grid-cols-3">
        <h2 id="why-sponsor-title" className="sr-only">
          {zh ? "为什么 AI 视频厂商选择 FrameStack" : "Why AI video teams choose FrameStack"}
        </h2>
        <div className="panel flex flex-col gap-2 rounded-2xl p-5">
          <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            <Target className="size-4" aria-hidden />
            {zh ? "真实选型场景 + AI 搜索引用" : "Technical buyers + AI GEO discovery"}
          </span>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {zh
              ? "精准触达正在对比 MCP 服务器、视频渲染 API 与 NLE 工作流的工程团队，同时通过 llms.txt、framestack-mcp 与 22 语种全球分发路线图提升 ChatGPT/Claude/Perplexity 引用率。"
              : "Reach builders comparing MCP servers, render APIs, and NLE workflows — while structured llms.txt, framestack-mcp, and our 22-language global roadmap boost ChatGPT, Claude & Perplexity citations."}
          </p>
        </div>
        <div className="panel flex flex-col gap-2 rounded-2xl p-5">
          <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            <Sparkles className="size-4" aria-hidden />
            {zh ? "5 分钟自动化交付 + 永久无广告" : "<5 min delivery + Ad-Free profiles"}
          </span>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {zh
              ? "先填表后支付，付款成功自动进入 5 分钟审核与发布流水线，即刻解锁永久 dofollow、零展示广告、零竞品赞助拦截。"
              : "Intake before payment means your listing triggers automated verification within 5 minutes of Stripe checkout — unlocking permanent dofollow and a permanently Ad-Free profile."}
          </p>
        </div>
        <div className="panel flex flex-col gap-2 rounded-2xl p-5">
          <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-info-verified">
            <ShieldCheck className="size-4" aria-hidden />
            {zh ? "严格编辑防火墙与全额退款保障" : "Strict editorial firewall & 100% guarantee"}
          </span>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {zh
              ? "付费绝不售卖自然排序或虚构的官网核验勾号；若产品不符合视频/Agent 准入标准或素材未过审，3 个工作日内 100% 原路退款。"
              : "Payment never buys fake evidence checkmarks or organic rank. Ineligible tools or rejected creatives are refunded 100% within 3 business days."}
          </p>
        </div>
      </section>

      {/* SECTION 1: Launch, Dofollow & GEO Packs */}
      {showLaunch ? (
        <section id="launch-packs" aria-labelledby="launch-packs-heading" className="flex scroll-mt-24 flex-col gap-5">
          <div id="fast-track" className="flex scroll-mt-24 flex-wrap items-end justify-between gap-2">
            <div>
              <p className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                <Zap className="size-3.5" aria-hidden />
                {zh ? "第一类 · 永久收录、Dofollow 与 AI GEO 资产" : "Category 1 · Permanent Launch, Dofollow & AI GEO"}
              </p>
              <h2 id="launch-packs-heading" className="h2 mt-1">
                {zh ? "5 分钟自助极速上线，永久零广告" : "Go live in <5 min with permanent dofollow & Ad-Free profile"}
              </h2>
            </div>
            <Link href={`${prefix}/terms#review-policy`} className="font-mono text-xs text-primary underline underline-offset-4">
              {zh ? "查看上架与审核细则 →" : "Read Listing & Review Policy →"}
            </Link>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {(launchPlans as readonly CommercialPlan[]).map((plan) => {
              const isFlagship = Boolean(plan.highlighted);
              const isExpress = plan.id === "express-dofollow";
              const useClaimOto = Boolean(claimToolSlug && isExpress && plan.otoAmount);
              const effectiveAmount = useClaimOto && plan.otoAmount ? plan.otoAmount : plan.amount;
              return (
                <article
                  key={plan.id}
                  id={plan.id}
                  data-plan={plan.id}
                  className={cn(
                    "panel flex min-w-0 scroll-mt-24 flex-col gap-5 rounded-2xl p-6 sm:p-7",
                    isFlagship && "border-primary shadow-[0_18px_48px_-28px_hsl(40_79%_35%)]",
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-primary">
                      <Zap className="size-3.5" aria-hidden />
                      {zh ? plan.badgeZh : plan.badge}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-info-verified/40 bg-info-verified/10 px-2.5 py-0.5 font-mono text-[11px] text-info-verified">
                      <span className="size-1.5 rounded-full bg-info-verified" aria-hidden />
                      {zh ? "<5 分钟交付" : "<5 min delivery"}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-heading text-2xl font-semibold text-foreground">
                      {zh ? plan.nameZh : plan.name}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {zh ? plan.taglineZh : plan.tagline}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <span className="font-heading text-4xl font-semibold text-foreground">
                      {formatUsd(effectiveAmount)}
                    </span>
                    {plan.anchorAmount ? (
                      <span className="font-mono text-base text-muted-foreground line-through">
                        {formatUsd(plan.anchorAmount)}
                      </span>
                    ) : null}
                    <span className="text-xs text-muted-foreground">
                      {zh ? "一次性买断（无续费）" : "one-time (zero renewal)"}
                    </span>
                  </div>

                  {isExpress && !useClaimOto && plan.otoAmount ? (
                    <p className="rounded-xl border border-primary/30 bg-primary/8 px-3.5 py-2 font-mono text-xs text-primary">
                      {zh
                        ? `已在目录中？点击任意工具页顶部「认领」栏享 $19 认领特惠价。`
                        : `Already listed? Claim from your tool page bar for $19 (save $10).`}
                    </p>
                  ) : null}

                  <ul className="space-y-2.5 text-sm text-foreground/85">
                    {(zh ? plan.highlightsZh : plan.highlights).map((b) => (
                      <li key={b} className="flex items-start gap-2">
                        <Check className="mt-0.5 size-4 shrink-0 text-info-verified" aria-hidden />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto flex flex-col gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => openCheckout(plan, useClaimOto)}
                      className={cn(
                        isFlagship ? "btn-primary" : "btn-secondary hover:border-primary",
                        "w-full rounded-full text-center text-sm",
                      )}
                    >
                      {zh
                        ? `立即开通 ${plan.shortNameZh} — ${formatUsd(effectiveAmount)}`
                        : `Get ${plan.shortName} — ${formatUsd(effectiveAmount)}`}
                      <ArrowRight className="size-4" aria-hidden />
                    </button>
                    <p className="text-xs text-muted-foreground">{zh ? plan.guaranteeZh : plan.guarantee}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* SECTION 2: High-Intent Native Sponsorship Slots */}
      {showSponsor ? (
        <section id="sponsorships" aria-labelledby="sponsorships-heading" className="flex scroll-mt-24 flex-col gap-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                <Target className="size-3.5" aria-hidden />
                {zh ? "第二类 · 高意向原生赞助席位（30 天一次性）" : "Category 2 · High-Intent Native Sponsorships (30-day one-time)"}
              </p>
              <h2 id="sponsorships-heading" className="h2 mt-1">
                {zh ? "拒绝稀释轮播，锁定正在比价选型的流量" : "Capped inventory in front of buyers actively comparing tools"}
              </h2>
            </div>
            <span className="font-mono text-xs text-muted-foreground">
              {zh ? "全站精选严格限 2 席 · 分类独占每类限 1 席" : "Featured capped at 2 sitewide · Category capped at 1 per hub"}
            </span>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {(sponsorPlans as readonly CommercialPlan[]).map((plan) => {
              const isFeatured = plan.id === "featured-sponsor-30d";
              const avail = isFeatured ? featuredAvail : availability.category;
              return (
                <article
                  key={plan.id}
                  id={isFeatured ? "featured" : "category-sponsor"}
                  data-slot={plan.slot}
                  className={cn(
                    "panel flex min-w-0 scroll-mt-24 flex-col gap-5 rounded-2xl p-6 sm:p-7",
                    isFeatured && "border-primary shadow-[0_18px_48px_-28px_hsl(40_79%_35%)]",
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-primary">
                      {zh ? plan.badgeZh : plan.badge}
                    </span>
                    {avail.available ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-info-verified/40 bg-info-verified/10 px-2.5 py-0.5 font-mono text-[11px] text-info-verified">
                        <span className="size-1.5 rounded-full bg-info-verified" aria-hidden />
                        {isFeatured
                          ? zh
                            ? `剩余 ${openFeaturedCount} / ${avail.capacity} 席，立即可排`
                            : `${openFeaturedCount} of ${avail.capacity} slots open now`
                          : zh
                            ? "各垂直分类可即时锁定"
                            : "Open across category hubs"}
                      </span>
                    ) : (
                      <span className="rounded-full border border-border bg-surface-2 px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                        {zh ? `下期开放：${avail.nextOpen}` : `Next open: ${avail.nextOpen}`}
                      </span>
                    )}
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-heading text-2xl font-semibold text-foreground">
                      {zh ? plan.nameZh : plan.name}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {zh ? plan.taglineZh : plan.tagline}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <span className="font-heading text-4xl font-semibold text-foreground">
                      {formatUsd(plan.amount)}
                    </span>
                    {plan.anchorAmount ? (
                      <span className="font-mono text-base text-muted-foreground line-through">
                        {formatUsd(plan.anchorAmount)}
                      </span>
                    ) : null}
                    <span className="text-xs text-muted-foreground">
                      {zh ? "/ 30 天（一次性，不自动续费）" : "/ 30 days once (no auto-renew)"}
                    </span>
                  </div>

                  <ul className="space-y-2.5 text-sm text-foreground/85">
                    {(zh ? plan.highlightsZh : plan.highlights).map((b) => (
                      <li key={b} className="flex items-start gap-2">
                        <Check className="mt-0.5 size-4 shrink-0 text-info-verified" aria-hidden />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto flex flex-col gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => openCheckout(plan, false)}
                      className={cn(
                        isFeatured ? "btn-primary" : "btn-secondary hover:border-primary",
                        "w-full rounded-full text-center text-sm",
                      )}
                    >
                      {zh
                        ? `立即预订 ${plan.shortNameZh} — ${formatUsd(plan.amount)}`
                        : `Book ${plan.shortName} — ${formatUsd(plan.amount)}`}
                      <ArrowRight className="size-4" aria-hidden />
                    </button>
                    <p className="text-xs text-muted-foreground">{zh ? plan.guaranteeZh : plan.guarantee}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* SECTION 3: High-Value Bundles, Quarterly Pass & Agency 5-Pack */}
      {showBundle ? (
        <section id="bundles" aria-labelledby="bundles-heading" className="flex scroll-mt-24 flex-col gap-5">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              <Package className="size-3.5" aria-hidden />
              {zh ? "第三类 · 新品爆发全案、季度通票与代理商组合" : "Category 3 · Launch Surge Bundles, Quarterly & Agency Packs"}
            </p>
            <h2 id="bundles-heading" className="h2 mt-1">
              {zh ? "打包直省 $66–$137，一站锁定发布期全站增长" : "Save $66–$137 with bundled launch, 90-day, and agency packs"}
            </h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {(bundlePlans as readonly CommercialPlan[]).map((plan) => {
              const isFlagship = Boolean(plan.highlighted);
              const savings = plan.anchorAmount ? plan.anchorAmount - plan.amount : 0;
              return (
                <article
                  key={plan.id}
                  id={plan.id}
                  data-plan={plan.id}
                  className={cn(
                    "panel flex min-w-0 scroll-mt-24 flex-col gap-5 rounded-2xl p-6",
                    isFlagship && "border-primary shadow-[0_18px_48px_-28px_hsl(40_79%_35%)]",
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-primary">
                      {zh ? plan.badgeZh : plan.badge}
                    </span>
                    {savings > 0 ? (
                      <span className="rounded-full border border-info-verified/40 bg-info-verified/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-info-verified">
                        {zh ? `立省 ${formatUsd(savings)}` : `Save ${formatUsd(savings)}`}
                      </span>
                    ) : null}
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-heading text-xl font-semibold text-foreground">
                      {zh ? plan.nameZh : plan.name}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {zh ? plan.taglineZh : plan.tagline}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="font-heading text-4xl font-semibold text-foreground">
                      {formatUsd(plan.amount)}
                    </span>
                    {plan.anchorAmount ? (
                      <span className="font-mono text-sm text-muted-foreground line-through">
                        {formatUsd(plan.anchorAmount)}
                      </span>
                    ) : null}
                    <span className="text-xs text-muted-foreground">
                      {plan.interval === "90-day"
                        ? zh
                          ? "/ 90 天一次性"
                          : "/ 90 days once"
                        : plan.interval === "30-day"
                          ? zh
                            ? "一次性全案"
                            : "one-time bundle"
                          : zh
                            ? "5 席永不过期"
                            : "5 credits · never expire"}
                    </span>
                  </div>

                  <ul className="space-y-2 text-sm text-foreground/85">
                    {(zh ? plan.highlightsZh : plan.highlights).map((b) => (
                      <li key={b} className="flex items-start gap-2">
                        <Check className="mt-0.5 size-4 shrink-0 text-info-verified" aria-hidden />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto flex flex-col gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => openCheckout(plan, false)}
                      className={cn(
                        isFlagship ? "btn-primary" : "btn-secondary hover:border-primary",
                        "w-full rounded-full text-center text-sm",
                      )}
                    >
                      {zh
                        ? `立即预订 — ${formatUsd(plan.amount)}`
                        : `Get ${plan.shortName} — ${formatUsd(plan.amount)}`}
                      <ArrowRight className="size-4" aria-hidden />
                    </button>
                    <p className="text-xs text-muted-foreground">{zh ? plan.guaranteeZh : plan.guarantee}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* Developer Dataset Cross-link Card */}
      <section
        aria-labelledby="dataset-bridge-title"
        className="panel flex flex-wrap items-center justify-between gap-4 rounded-2xl border-border/75 p-6"
      >
        <div className="flex max-w-2xl items-start gap-3.5">
          <div className="grid size-11 shrink-0 place-items-center rounded-xl border border-primary/40 bg-primary/10 text-primary">
            <Database className="size-5" aria-hidden />
          </div>
          <div className="space-y-1">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-primary">
              {zh ? "面向研发与 Agent 工程团队" : "For developers & AI engineering teams"}
            </p>
            <h2 id="dataset-bridge-title" className="font-heading text-xl font-semibold text-foreground">
              {zh ? "需要离线目录数据集（JSON/CSV）与本地 framestack-mcp？" : "Need the verified JSON/CSV catalog dataset & local framestack-mcp?"}
            </h2>
            <p className="text-sm text-muted-foreground">
              {zh
                ? "Pro 数据集一次性 $49，或团队年度 4 次核验快照 $129/年（不自动续费），附完整 Schema 预览。"
                : "Get the Pro Dataset ($49 one-time) or Team Annual Drops ($129/yr, zero auto-renew) with full live JSON schema preview."}
            </p>
          </div>
        </div>
        <Link href={`${prefix}/data`} className="btn-secondary shrink-0 rounded-full px-5 text-sm">
          {zh ? "查看 /data 数据集方案" : "Explore /data packs"}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </section>

      {/* Live Placement Preview */}
      <section aria-labelledby="preview-card-title" className="panel grid gap-6 rounded-2xl p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center">
        <div className="space-y-2">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            {zh ? "原生展示预览" : "Live placement preview"}
          </p>
          <h2 id="preview-card-title" className="font-heading text-2xl font-semibold text-foreground">
            {zh ? "你的赞助卡片在暗色剪辑室界面中的真实效果" : "How your sponsored card appears on FrameStack"}
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {zh
              ? "采用与自然目录卡片一致的圆角与排版层级，仅以克制的琥珀色细边、顶部 Sponsored 标签与可复制优惠码区分，无干扰弹窗。"
              : "Same cutting-bay typography and spacing as organic directory cards, distinguished cleanly with a hairline amber border, crisp Sponsored badge, and optional copyable promo code."}
          </p>
        </div>
        <div className="mx-auto w-full max-w-sm rounded-2xl border border-primary/50 bg-card p-5 shadow-[0_14px_36px_-22px_hsl(40_79%_35%)]">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full border border-primary/60 bg-primary/10 px-2.5 py-0.5 font-mono text-xs font-semibold uppercase tracking-wider text-primary">
              {zh ? "赞助" : "Sponsored"}
            </span>
            <span className="font-mono text-xs text-muted-foreground">your-tool.dev</span>
          </div>
          <p className="mt-3 font-heading text-lg font-semibold text-foreground">
            {zh ? "你的产品名称" : "Your AI Video Tool"}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            {zh
              ? "一句话精准技术定位：支持远程 MCP、云端渲染 API 或无损导出 Premiere XML。"
              : "One-line technical positioning: remote OAuth MCP server, cloud render API, or lossless Premiere XML handoff."}
          </p>
          <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-3">
            <span className="rounded-full border border-primary/40 bg-primary/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-primary">
              CODE: FRAMESTACK20
            </span>
            <span className="font-mono text-xs font-semibold text-primary">
              {zh ? "访问官网 ↗" : "Visit site ↗"}
            </span>
          </div>
        </div>
      </section>

      {/* Custom Partnership Desk */}
      <section aria-labelledby="custom-sponsorship-title" className="panel grid gap-6 rounded-2xl p-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:items-center">
        <div className="flex flex-col gap-2.5">
          <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            <Layers className="size-4" aria-hidden />
            {zh ? "定制合作与对公发票" : "Custom sponsorships & manual invoicing"}
          </p>
          <h2 id="custom-sponsorship-title" className="font-heading text-2xl font-semibold text-foreground">
            {zh
              ? "需要年度合作、联盟分润对接或对公发票？"
              : "Need an annual calendar, affiliate setup, or manual invoice?"}
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {zh
              ? "由 ExGrowth LLC 团队直接对接，支持企业对公发票与定制排期确认。"
              : "Reach out directly to the ExGrowth LLC team for annual calendars, affiliate partnerships, or manual enterprise invoicing."}
          </p>
        </div>
        <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-background/50 p-5">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
            {zh ? "直接联系商务团队" : "Direct partnership desk"}
          </p>
          <p className="font-mono text-sm text-foreground">{siteConfig.operator.email}</p>
          <a href={customMailto} className="btn-primary w-full rounded-full text-center text-sm">
            <Mail className="size-4" aria-hidden />
            {zh ? "发邮件讨论定制合作" : "Inquire about custom placement"}
            <ArrowRight className="size-4" aria-hidden />
          </a>
          <CopyButton
            text={siteConfig.operator.email}
            label={zh ? "复制联系邮箱" : "Copy contact email"}
            copiedLabel={zh ? "已复制邮箱" : "Email copied"}
            className="w-full rounded-full"
          />
        </div>
      </section>

      {/* Rules & Refund Policy */}
      <section className="panel flex flex-col gap-2 rounded-2xl p-6 text-sm text-muted-foreground">
        <h2 className="h3 text-lg text-foreground">{zh ? "规则与退款保障" : "Rules & refund policy"}</h2>
        <ul id="sponsor-inquiry-terms" className="list-disc space-y-1.5 ps-5">
          <li>{zh ? "所有赞助位标注「Sponsored」，链接使用 rel=\"sponsored noopener\"。" : "Every paid slot is labeled “Sponsored”; links use rel=\"sponsored noopener\"."}</li>
          <li>{zh ? "付费内容最多占首屏 30%；未售出的位置显示自然结果。" : "Paid entries take at most 30% of the first screen; unsold slots show organic results."}</li>
          <li>{zh ? "赞助与快速收录均不改变工具页官网证据、自然排序或 MCP/API 输出。" : "Paid plans never change official evidence checkmarks, organic ranking, or MCP/API output."}</li>
          {terms.map((line) => (
            <li key={line}>{line}</li>
          ))}
          <li>{zh ? "投放或审核前如不符合准入主题，3 个工作日内 100% 原路退款。" : "Creative or tool eligibility is reviewed before launch; ineligible submissions receive a 100% refund within 3 business days."}</li>
        </ul>
      </section>

      <p className="text-sm text-muted-foreground">
        {zh ? "只想免费收录？" : "Just want a free listing?"}{" "}
        <Link href={`${prefix}/submit`} className="text-primary underline">
          {zh ? "提交收录" : "Submit a listing"}
        </Link>
      </p>

      {faq}

      <CheckoutIntakeModal
        open={Boolean(modalPlan)}
        onOpenChange={(isOpen) => {
          if (!isOpen) setModalPlan(null);
        }}
        plan={modalPlan}
        oto={modalOto}
        locale={locale}
        hubs={hubs}
        paymentLinks={paymentLinks}
        initialToolName={claimToolSlug || undefined}
      />
    </div>
  );
}
