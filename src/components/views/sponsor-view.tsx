"use client";

import { track } from "@vercel/analytics";
import { ArrowRight, Check, Layers, Mail, ShieldCheck, Sparkles, Target, Zap } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { CopyButton } from "@/components/copy-button";
import { Hero20 } from "@/components/blocks/hero-20";
import { siteConfig } from "@/config/site";
import { sponsorPlans, verificationPlans } from "@/lib/plans";
import {
  SPONSOR_INQUIRY_CLICK,
  SPONSOR_INQUIRY_EMAIL,
  SPONSOR_OFFER_VIEW,
  sponsorInquiryCta,
  sponsorInquiryTerms,
  sponsorOfferAnalytics,
} from "@/lib/sponsor-inquiry";
import type { Locale } from "@/lib/types";

const viewedOffers = new Set<string>();

type AvailabilityMap = Record<"featured", { available: boolean; nextOpen?: string }>;

export function SponsorView({
  locale,
  paymentLinks,
  availability,
  faq,
}: {
  locale: Locale;
  paymentLinks: Record<string, string | null>;
  availability: AvailabilityMap;
  faq: ReactNode;
}) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  const terms = sponsorInquiryTerms[locale];
  const isSandboxLinks = Object.values(paymentLinks).some((u) => Boolean(u && /buy\.stripe\.com\/test_/i.test(u)));
  const [checkoutSuccess, setCheckoutSuccess] = useState<{ sessionId?: string; testMode: boolean } | null>(null);

  const fastTrackPlan = verificationPlans[0];
  const sponsorPlan = sponsorPlans[0];
  const fastTrackPayLink = paymentLinks[fastTrackPlan.id];
  const sponsorPayLink = paymentLinks[sponsorPlan.id];
  const sponsorAvail = availability.featured;
  const sponsorInquiry = sponsorInquiryCta(sponsorPlan, locale);

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    if (sp.get("checkout") === "success") {
      const sid = sp.get("session_id") || undefined;
      setCheckoutSuccess({ sessionId: sid, testMode: Boolean(sid?.startsWith("cs_test_")) });
    }
    const id = window.setTimeout(() => {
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
          "合作类型（全站精选赞助位 / 多月排期 / 对公发票）：",
          "产品名称与 URL：",
          "目标上线日期：",
          "",
          "这是合作咨询，不是结账。",
        ]
      : [
          "Site: FrameStack",
          "Partnership type (Featured Sponsor / Multi-month / Manual Invoice):",
          "Product name & URL:",
          "Target launch date:",
          "",
          "This message is an inquiry, not a checkout.",
        ]
  ).join("\n");
  const customMailto = `mailto:${SPONSOR_INQUIRY_EMAIL}?subject=${encodeURIComponent(customSubject)}&body=${encodeURIComponent(customBody)}`;

  const fastTrackSubject = zh
    ? `FrameStack 快速收录咨询：${fastTrackPlan.nameZh}`
    : `FrameStack Fast-Track inquiry: ${fastTrackPlan.name}`;
  const fastTrackBody = (
    zh
      ? [
          "站点：FrameStack",
          `服务：${fastTrackPlan.nameZh}`,
          "产品名称与官网 URL：",
          "官方文档 / 定价页 / MCP / GitHub URL：",
          "",
          "了解：付费仅提供 48 小时快速审核、双语富媒体详情页与 dofollow 外链，绝不改变自然排序，属性仍须符合收录条件并经官网核验。",
        ]
      : [
          "Site: FrameStack",
          `Service: ${fastTrackPlan.name}`,
          "Product name & website URL:",
          "Official docs / pricing / MCP / GitHub URLs:",
          "",
          "Note: Fast-Track covers 48h expedited review, bilingual rich profile, and dofollow link only. Tool must still pass eligibility rules and organic ranking is never sold.",
        ]
  ).join("\n");
  const fastTrackMailto = `mailto:${SPONSOR_INQUIRY_EMAIL}?subject=${encodeURIComponent(fastTrackSubject)}&body=${encodeURIComponent(fastTrackBody)}`;

  const fastTrackBullets = zh
    ? [
        "48 个工作小时内完成审核与上线（普通免费通道按月批量审核）",
        "永久高权重 dofollow 外链（rel=\"noopener\"）",
        "中英双语富媒体详情页（嵌入官方视频演示 + MCP/CLI 配置块）",
        "优先同步至 framestack-mcp 与开源 AI 数据集（提升 ChatGPT/Claude 引用发现）",
        "含 1 年内 1 次免费规格更新；不符合准入或超时 100% 全额退款",
      ]
    : [
        "Guaranteed editorial review & publish within 48 business hours (vs. monthly free batch)",
        "Permanent dofollow backlink (rel=\"noopener\")",
        "Bilingual EN + ZH rich profile (embedded official demo + copyable MCP/CLI setup block)",
        "Priority sync into framestack-mcp & open AI dataset for ChatGPT/Claude/Perplexity discovery",
        "1 free spec update within 12 months; 100% refund if ineligible or 48h SLA is missed",
      ];

  const sponsorBullets = zh
    ? [
        "首页精选行 + 1 个目标核心分类页顶部 + 对应替代方案页清晰「Sponsored」曝光（rel=\"sponsored noopener\"）",
        "固定 30 天一次性买断，绝不自动续费；全站严格限 2 席",
        "#1 热门与自然排名永不售卖，首屏付费占比严格 ≤30%",
        "上线前人工审核素材；若未通过审核或未上线，100% 全额退款",
      ]
    : [
        "Clearly labeled Sponsored card on Homepage Featured row + 1 target Category Hub + relevant /alternatives pages (rel=\"sponsored noopener\")",
        "Fixed 30-day one-time pass, zero auto-renew; strictly capped at 2 slots site-wide",
        "Trending #1 and organic ranking are never for sale; paid entries ≤30% of first screen",
        "Creative reviewed pre-launch; 100% refund if creative is rejected before going live",
      ];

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
                ? "订单已确认"
                : "Order confirmed"}
          </p>
          <p className="mt-1 text-foreground/90">
            {zh
              ? "确认回执已发送至你的结账邮箱。我们将在 48 个工作小时内与你对接上线或档期确认。"
              : "Confirmation email has been dispatched to your checkout email. Our editorial team will follow up within 48 business hours to complete publishing or slot scheduling."}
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
      <Hero20
        eyebrow={zh ? "仅两档透明方案 · 一次性买断不自动续费" : "Two transparent offers · One-time, zero auto-renew"}
        title={zh ? "快速收录详情包或精选赞助位" : "Fast-Track Profile or Featured Sponsor Slot"}
        description={
          <div className="flex max-w-3xl flex-col gap-3">
            <p className="text-lg text-muted-foreground">
              {zh
                ? "把你的 AI 视频工具、MCP 服务器或渲染 API 放在正在选型的开发者面前。所有赞助位明确标注「Sponsored」，绝不影响自然排名、官网证据或 MCP/API 数据。"
                : "Put your AI video editor, MCP server, or rendering API in front of engineers and creators actively comparing stacks. Every paid slot is labeled “Sponsored” and never alters organic ranking, evidence quotes, or MCP/API output."}
            </p>
            <p className="font-mono text-xs text-primary">
              {zh
                ? "全站仅保留 2 个清晰付费方案：$49 快速收录 + 双语高权重详情包，以及 $149 / 30 天精选赞助位（限 2 席）。"
                : "Two focused offers only: $49 one-time Fast-Track & Rich SEO/GEO Profile, and $149 Featured Sponsor Slot (30 days, max 2 site-wide)."}
            </p>
          </div>
        }
        metrics={[
          { value: "$49", label: zh ? "快速收录 + dofollow" : "Fast-Track + dofollow" },
          { value: "$149", label: zh ? "30 天精选赞助（限 2 席）" : "30d Sponsor (max 2)" },
          { value: "#1", label: zh ? "热门第一永不出售" : "Trending #1 never for sale" },
          { value: "≤30%", label: zh ? "首屏付费占比上限" : "Paid share of first screen" },
        ]}
      />

      <section aria-labelledby="why-sponsor-title" className="grid gap-4 md:grid-cols-3">
        <h2 id="why-sponsor-title" className="sr-only">
          {zh ? "为什么 AI 视频厂商选择 FrameStack" : "Why AI video teams choose FrameStack"}
        </h2>
        <div className="panel flex flex-col gap-2 rounded-2xl p-5">
          <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            <Target className="size-4" aria-hidden />
            {zh ? "真实选型场景 + AI 搜索引用" : "Technical buyers + AI discovery"}
          </span>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {zh
              ? "触达正在对比 MCP 服务器、视频渲染 API 与 NLE 工作流的开发团队，同时通过双语结构化档案与 framestack-mcp 提升被 AI 搜索工具引用的机会。"
              : "Reach builders comparing MCP servers, render APIs, and NLE workflows—while structured bilingual data and framestack-mcp boost AI search visibility."}
          </p>
        </div>
        <div className="panel flex flex-col gap-2 rounded-2xl p-5">
          <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            <Sparkles className="size-4" aria-hidden />
            {zh ? "清晰明确的交付价值" : "Tangible deliverables, zero fluff"}
          </span>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {zh
              ? "付费不再只买“排队加速”，而是直接交付 48 小时上线、永久 dofollow 外链、中英双语视频/MCP 配置展示以及全站仅限 2 席的稀缺曝光。"
              : "Every dollar buys concrete deliverables: 48h publishing SLA, permanent dofollow backlink, bilingual rich demo/MCP card, or one of only 2 site-wide sponsor slots."}
          </p>
        </div>
        <div className="panel flex flex-col gap-2 rounded-2xl p-5">
          <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-info-verified">
            <ShieldCheck className="size-4" aria-hidden />
            {zh ? "严格准入与审核防火墙" : "Strict editorial firewall"}
          </span>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {zh
              ? "付费绝不能让不符合条件的产品过审，也绝不售卖自然排名或虚构的官网核验勾号。不符合收录标准全额退款。"
              : "Payment never buys approval for off-topic or thin wrappers, fabricated evidence checkmarks, or organic rank. Ineligible submissions are refunded 100%."}
          </p>
        </div>
      </section>

      <section id="offers" aria-labelledby="offers-heading" className="flex scroll-mt-24 flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              {zh ? "两档高确定性合作方案" : "Two focused, one-time offers"}
            </p>
            <h2 id="offers-heading" className="h2 mt-1">
              {zh ? "无隐藏续费，未达标全额退款" : "No auto-renew, 100% refund if SLA or eligibility fails"}
            </h2>
          </div>
          <Link href={`${prefix}/terms#review-policy`} className="font-mono text-xs text-primary underline underline-offset-4">
            {zh ? "查看上架与审核细则 →" : "Read Listing & Review Policy →"}
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Card 1: $49 Fast-Track & Rich SEO/GEO Profile */}
          <section
            id="fast-track"
            data-slot="fast-track"
            aria-label={zh ? fastTrackPlan.nameZh : fastTrackPlan.name}
            className="panel flex min-w-0 scroll-mt-24 flex-col gap-5 rounded-2xl p-6 sm:p-7"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-primary">
                <Zap className="size-3.5" aria-hidden />
                {zh ? "48 小时交付 · SEO & GEO 详情包" : "48h Launch · SEO & GEO Pack"}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-info-verified/40 bg-info-verified/10 px-2.5 py-0.5 font-mono text-[11px] text-info-verified">
                <span className="size-1.5 rounded-full bg-info-verified" aria-hidden />
                {zh ? "随时可提交" : "Open now"}
              </span>
            </div>

            <div className="space-y-2">
              <h3 className="font-heading text-2xl font-semibold text-foreground">
                {zh ? fastTrackPlan.nameZh : fastTrackPlan.name}
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {zh
                  ? "无需等待每月免费批量审核。一次买断即可在 48 小时内上线完整中英双语富媒体详情页、获批永久 dofollow 外链，并优先同步到 framestack-mcp 与 AI 数据集。"
                  : "Skip the monthly free batch queue. Get reviewed and published in 48 business hours with a permanent dofollow link, bilingual rich media card, and priority MCP/dataset sync."}
              </p>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="font-heading text-4xl font-semibold text-foreground">${fastTrackPlan.amount / 100}</span>
              <span className="text-xs text-muted-foreground">{zh ? "一次性（无续费）" : "one-time (no renewal)"}</span>
            </div>

            <ul className="space-y-2.5 text-sm text-foreground/85">
              {fastTrackBullets.map((b) => (
                <li key={b} className="flex items-start gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-info-verified" aria-hidden />
                  <span>{b}</span>
                </li>
              ))}
            </ul>

            <div className="mt-auto flex flex-col gap-2 pt-2">
              <a
                href={fastTrackPayLink ?? fastTrackMailto}
                target={fastTrackPayLink ? "_blank" : undefined}
                rel={fastTrackPayLink ? "noopener noreferrer" : undefined}
                className="btn-primary w-full rounded-full text-center text-sm"
              >
                {fastTrackPayLink
                  ? zh
                    ? `立即购买快速收录 — $${fastTrackPlan.amount / 100}`
                    : `Get Fast-Track Profile — $${fastTrackPlan.amount / 100}`
                  : zh
                    ? `预约快速收录 — $${fastTrackPlan.amount / 100}`
                    : `Request Fast-Track — $${fastTrackPlan.amount / 100}`}
                <ArrowRight className="size-4" aria-hidden />
              </a>
              <p className="text-xs text-muted-foreground">
                {zh
                  ? "须符合视频编辑/Agent/MCP/API 收录条件；不符合准入或超时 100% 退款。"
                  : "Tool must pass eligibility guidelines; 100% refunded if ineligible or 48h SLA is missed."}
              </p>
            </div>
          </section>

          {/* Card 2: $149 / 30d Featured Sponsor Slot (Max 2 site-wide) */}
          <section
            id="featured"
            data-slot="featured"
            aria-label={zh ? sponsorPlan.nameZh : sponsorPlan.name}
            className="panel flex min-w-0 scroll-mt-24 flex-col gap-5 rounded-2xl border-primary p-6 shadow-[0_18px_48px_-28px_hsl(40_79%_35%)] sm:p-7"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-primary">
                {zh ? "全站限 2 席 · 30 天原生曝光" : "Max 2 slots site-wide · 30 days"}
              </span>
              {sponsorAvail.available ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-info-verified/40 bg-info-verified/10 px-2.5 py-0.5 font-mono text-[11px] text-info-verified">
                  <span className="size-1.5 rounded-full bg-info-verified" aria-hidden />
                  {zh ? "有空席位，立即可排" : "Slot open now"}
                </span>
              ) : (
                <span className="rounded-full border border-border bg-surface-2 px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                  {zh ? `下期开放：${sponsorAvail.nextOpen}` : `Next open: ${sponsorAvail.nextOpen}`}
                </span>
              )}
            </div>

            <div className="space-y-2">
              <h3 className="font-heading text-2xl font-semibold text-foreground">
                {zh ? sponsorPlan.nameZh : sponsorPlan.name}
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {zh
                  ? "拒绝 10-20 个轮播相互稀释曝光。全站最多只放 2 个赞助席位，覆盖首页精选、核心分类页与高意向替代方案页。"
                  : "Never diluted in a 20-banner carousel. Only 2 featured sponsor slots exist across the entire site—covering Homepage, 1 target Hub, and relevant /alternatives pages."}
              </p>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="font-heading text-4xl font-semibold text-foreground">${sponsorPlan.amount / 100}</span>
              <span className="text-xs text-muted-foreground">{zh ? "/ 30 天（一次性）" : "/ 30 days once"}</span>
            </div>

            <ul className="space-y-2.5 text-sm text-foreground/85">
              {sponsorBullets.map((b) => (
                <li key={b} className="flex items-start gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-info-verified" aria-hidden />
                  <span>{b}</span>
                </li>
              ))}
            </ul>

            <div className="mt-auto flex flex-col gap-2 pt-2">
              {sponsorPayLink ? (
                <a
                  href={sponsorPayLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary w-full rounded-full text-center text-sm"
                  onClick={() => track(SPONSOR_INQUIRY_CLICK, sponsorOfferAnalytics(sponsorPlan))}
                >
                  {zh ? `预订 30 天精选位 — $${sponsorPlan.amount / 100}` : `Book 30 days — $${sponsorPlan.amount / 100}`}
                  <ArrowRight className="size-4" aria-hidden />
                </a>
              ) : (
                <a
                  href={sponsorInquiry.href}
                  className="btn-secondary w-full min-w-0 whitespace-normal rounded-full text-center text-sm"
                  data-sponsor-inquiry={sponsorPlan.id}
                  aria-describedby="sponsor-inquiry-terms"
                  onClick={() => track(SPONSOR_INQUIRY_CLICK, sponsorOfferAnalytics(sponsorPlan))}
                >
                  {sponsorInquiry.label}
                  <span className="sr-only">{zh ? `：${sponsorPlan.nameZh}` : `: ${sponsorPlan.name}`}</span>
                </a>
              )}
              <p className="text-xs text-muted-foreground">
                {sponsorPayLink
                  ? zh
                    ? "一次性 30 天付费，不自动续费；上线前审核素材。"
                    : "One-time 30-day pass, no auto-renew; creative reviewed before launch."
                  : zh
                    ? "咨询不会扣款，也不自动锁定档期。"
                    : "An inquiry does not take payment or hold the slot."}
              </p>
            </div>
          </section>
        </div>
      </section>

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
              ? "采用与自然目录卡片一致的圆角与排版层级，仅以克制的琥珀色细边与顶部 Sponsored 标签区分，无干扰弹窗。"
              : "Same cutting-bay typography and spacing as organic directory cards, distinguished cleanly with a hairline amber border and crisp Sponsored badge."}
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
          <p className="mt-4 border-t border-border/60 pt-3 font-mono text-xs font-semibold text-primary">
            {zh ? "访问官网 ↗" : "Visit your-tool.dev ↗"}
          </p>
        </div>
      </section>

      <section aria-labelledby="custom-sponsorship-title" className="panel grid gap-6 rounded-2xl p-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:items-center">
        <div className="flex flex-col gap-2.5">
          <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            <Layers className="size-4" aria-hidden />
            {zh ? "定制合作与对公发票" : "Custom sponsorships & manual invoicing"}
          </p>
          <h2 id="custom-sponsorship-title" className="font-heading text-2xl font-semibold text-foreground">
            {zh
              ? "需要多月排期、联盟分润合作或对公发票？"
              : "Need a multi-month calendar, affiliate setup, or manual invoice?"}
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {zh
              ? "由 ExGrowth LLC 团队直接对接，提供清晰的对公发票与排期确认。"
              : "Reach out directly to the ExGrowth LLC team for multi-month calendars, affiliate partnerships, or manual invoicing."}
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

      <section className="panel flex flex-col gap-2 rounded-2xl p-6 text-sm text-muted-foreground">
        <h2 className="h3 text-lg text-foreground">{zh ? "规则与退款保障" : "Rules & refund policy"}</h2>
        <ul id="sponsor-inquiry-terms" className="list-disc space-y-1.5 pl-5">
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
    </div>
  );
}
