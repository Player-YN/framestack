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

type AvailabilityMap = Record<"category" | "homepage" | "takeover", { available: boolean; nextOpen?: string }>;

const slotCopy = {
  category: {
    id: "category",
    en: "Category Hub Spotlight",
    zh: "分类页精选位",
    descEn: "1 clearly labeled Sponsored card inside one workflow hub (e.g. MCP servers, Video APIs, Captions, Chat editors) for 30 days.",
    descZh: "在指定工作流分类页（如 MCP、视频 API、字幕切片或对话剪辑）展示 1 张明确标注 Sponsored 的卡片，固定 30 天。",
    bulletsEn: ["Fixed 30-day one-time pass (no auto-renew)", "High-intent category traffic", "Full refund if creative rejected before launch"],
    bulletsZh: ["固定 30 天一次性买断，不自动续费", "精准触达同品类选型开发者", "上线前审核不通过全额退款"],
  },
  homepage: {
    id: "homepage",
    en: "Homepage Featured Slot",
    zh: "首页精选 / 热门第 2 位",
    descEn: "Featured row card (1 of 4) OR fixed Trending #2 position on `/` and `/zh` for 30 days. Trending #1 is never for sale.",
    descZh: "在 `/` 与 `/zh` 首页精选行（4 张中最多 1 张）或 Trending 固定第 2 位展示 30 天。热门 #1 永不出售。",
    bulletsEn: ["Fixed 30-day one-time pass (no auto-renew)", "Bilingual EN + ZH homepage visibility", "Strict ≤30% first-screen paid cap"],
    bulletsZh: ["固定 30 天一次性买断，不自动续费", "同步覆盖英文与中文首页", "严格遵守首屏付费占比 ≤30% 上限"],
  },
  takeover: {
    id: "takeover",
    en: "Launch Takeover Bundle",
    zh: "新品发布全站组合",
    descEn: "Homepage Featured + 1 Category Hub Spotlight + Verified Express 48h official setup module for a major launch month.",
    descZh: "首页精选位 + 1 个核心分类页精选位 + 48 小时加急官方配置档案（含 MCP/CLI 卡片），适合重大版本发布月。",
    bulletsEn: ["Includes $149 Verified Express Setup", "Homepage + targeted category spotlight", "Direct launch coordination with ExGrowth LLC"],
    bulletsZh: ["包含价值 $149 的 48 小时加急官方配置", "首页 + 核心分类双触点曝光", "ExGrowth LLC 团队一对一排期"],
  },
} as const;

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
    ? "FrameStack 定制合作咨询：多月排期 / 分类赞助 / 简报合作"
    : "FrameStack Custom Partnership Inquiry: Multi-Month / Category / Dispatch";
  const customBody = (
    zh
      ? [
          "站点：FrameStack",
          "合作类型（分类页赞助 / 首页排期 / 简报合作 / 季度组合）：",
          "产品名称与 URL：",
          "目标上线日期：",
          "",
          "这是合作咨询，不是结账。",
        ]
      : [
          "Site: FrameStack",
          "Partnership type (Category hub / Homepage / Dispatch / Multi-month):",
          "Product name & URL:",
          "Target launch date:",
          "",
          "This message is an inquiry, not a checkout.",
        ]
  ).join("\n");
  const customMailto = `mailto:${SPONSOR_INQUIRY_EMAIL}?subject=${encodeURIComponent(customSubject)}&body=${encodeURIComponent(customBody)}`;

  const expressMailto = (plan: (typeof verificationPlans)[number]) => {
    const label = zh ? plan.nameZh : plan.name;
    const subject = zh ? `FrameStack 加急核验咨询：${label}` : `FrameStack Verified Express inquiry: ${label}`;
    const body = (
      zh
        ? [
            `站点：FrameStack`,
            `服务：${label}`,
            "产品名称与现有 FrameStack 链接（如有）：",
            "官方文档 / MCP / GitHub / 定价页 URL：",
            "",
            "了解：加急核验仅加速人工审核与官方配置模块排版，不改变自然排序，属性仍需官网原文核验。",
          ]
        : [
            `Site: FrameStack`,
            `Service: ${label}`,
            "Product name & existing FrameStack URL (if listed):",
            "Official docs / MCP / GitHub / pricing URLs:",
            "",
            "Note: Expedited review & official setup formatting only. Attributes still require official-page proof and rankings are never affected.",
          ]
    ).join("\n");
    return `mailto:${SPONSOR_INQUIRY_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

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
                ? "赞助与加急订单已确认"
                : "Sponsor & Verified Express order confirmed"}
          </p>
          <p className="mt-1 text-foreground/90">
            {zh
              ? "Webhook 已触发并发送订单确认回执至结账邮箱。我们将在 48 个工作小时内与你确认排期或官方文档核验细节。"
              : "Confirmation email has been dispatched to your checkout email. Our editorial team will coordinate slot scheduling or official-doc verification within 48 business hours."}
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
              ? "当前全站 5 档赞助与加急核验按钮均连向 Stripe 沙盒环境，可用测试卡 4242 4242 4242 4242 测试完整结账与回信链路。"
              : "All Sponsor & Verified Express checkout links currently run in Stripe Sandbox. Test checkout & email confirmation with card 4242 4242 4242 4242 (zero real charge)."}
          </p>
        </div>
      ) : null}
      <Hero20
        eyebrow={zh ? "厂商合作 · 固定 30 天一次性买断，不自动续费" : "Vendor partnerships · Fixed 30-day passes, no auto-renew"}
        title={zh ? "赞助 FrameStack 广告位或预约加急核验" : "Sponsor a FrameStack slot or book Verified Express"}
        description={
          <div className="flex max-w-3xl flex-col gap-3">
            <p className="text-lg text-muted-foreground">
              {zh
                ? "把你的 AI 视频工具、MCP 服务器或渲染 API 放在正在做技术选型的开发者与创作者面前。所有赞助位明确标注「Sponsored」，绝不影响自然排序、官网证据或 MCP/API 数据。"
                : "Put your AI video editor, MCP server, or rendering API in front of engineers and creators actively comparing stacks. Every paid slot is labeled “Sponsored” and never alters organic ranking, evidence quotes, or MCP/API output."}
            </p>
            <p className="font-mono text-xs text-primary">
              {zh
                ? "创始三席特惠进行中（Founding-3）：一次性 30 天固定档期，支持发票，不自动续费。"
                : "Founding-3 launch pricing active: one-time 30-day passes with PDF invoice, zero auto-renew, and instant refund if creative is not a fit."}
            </p>
          </div>
        }
        metrics={[
          { value: "≤30%", label: zh ? "首屏付费占比上限" : "Paid share of first screen" },
          { value: "#1", label: zh ? "热门第一永不出售" : "Trending #1 never for sale" },
          { value: "30d", label: zh ? "固定档期无自动续费" : "Fixed term, no auto-renew" },
          { value: "rel=sponsored", label: zh ? "所有赞助链接" : "On every sponsored link" },
        ]}
      />

      <section aria-labelledby="why-sponsor-title" className="grid gap-4 md:grid-cols-3">
        <h2 id="why-sponsor-title" className="sr-only">
          {zh ? "为什么 AI 视频厂商赞助 FrameStack" : "Why AI video teams sponsor FrameStack"}
        </h2>
        <div className="panel flex flex-col gap-2 rounded-2xl p-5">
          <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            <Target className="size-4" aria-hidden />
            {zh ? "高意向技术选型者" : "Decision-stage technical buyers"}
          </span>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {zh
              ? "触达正在对比 MCP 服务器、视频渲染 API 与 Premiere/达芬奇工作流的工程负责人、AI Agent 开发者与工作室剪辑师。"
              : "Reach engineering leads, AI agent builders, and post-production teams actively comparing MCP servers, cloud render APIs, and NLE plugins."}
          </p>
        </div>
        <div className="panel flex flex-col gap-2 rounded-2xl p-5">
          <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            <Sparkles className="size-4" aria-hidden />
            {zh ? "原生剪辑室卡片呈现" : "Native format, zero banner blindness"}
          </span>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {zh
              ? "赞助位与目录卡片采用一致的排版与清晰标签，直接展示产品名称、域名与一句核心定位，避免弹窗与廉价横幅广告。"
              : "Placements render in the same high-contrast editorial card system as organic listings — clear product name, domain, and positioning with zero intrusive popups."}
          </p>
        </div>
        <div className="panel flex flex-col gap-2 rounded-2xl p-5">
          <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-info-verified">
            <ShieldCheck className="size-4" aria-hidden />
            {zh ? "真实公信力溢价" : "Credibility halo from strict independence"}
          </span>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {zh
              ? "买家信任 FrameStack，正是因为自然排名、官网证据与 #1 位置绝不售卖。出现在克制且透明的赞助位里，本身就是品牌背书。"
              : "Developers trust FrameStack because organic rankings, evidence quotes, and Trending #1 are never for sale. Appearing inside a disciplined, capped sponsor slot preserves brand equity."}
          </p>
        </div>
      </section>

      <section id="category" aria-labelledby="sponsor-slots-heading" className="flex scroll-mt-24 flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              {zh ? "原生 30 天赞助档期" : "Native 30-day sponsor slots"}
            </p>
            <h2 id="sponsor-slots-heading" className="h2 mt-1">
              {zh ? "固定周期买断，零自动续费" : "Fixed 30-day passes, zero auto-renew"}
            </h2>
          </div>
          <p className="font-mono text-xs text-muted-foreground">
            {zh ? "实时档期状态读取自 sponsors.json" : "Live slot availability read directly from sponsors.json"}
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {sponsorPlans.map((plan) => {
            const copy = slotCopy[plan.slot];
            const avail = availability[plan.slot];
            const payLink = paymentLinks[plan.id];
            const inquiry = sponsorInquiryCta(plan, locale);
            const featured = plan.slot === "homepage";
            return (
              <section
                key={plan.id}
                data-slot={plan.slot}
                className={`panel flex min-w-0 flex-col gap-5 rounded-2xl p-6 ${featured ? "border-primary shadow-[0_18px_48px_-28px_hsl(40_79%_35%)]" : ""}`}
                aria-label={zh ? copy.zh : copy.en}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-primary">
                    {zh ? "创始三席特惠" : "Founding-3 rate"}
                  </span>
                  {avail.available ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-info-verified/40 bg-info-verified/10 px-2.5 py-0.5 font-mono text-[11px] text-info-verified">
                      <span className="size-1.5 rounded-full bg-info-verified" aria-hidden />
                      {zh ? "立即可排期" : "Available now"}
                    </span>
                  ) : (
                    <span className="rounded-full border border-border bg-surface-2 px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                      {zh ? `下期开放：${avail.nextOpen}` : `Next open: ${avail.nextOpen}`}
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  <h3 className="font-heading text-xl font-semibold text-foreground">{zh ? copy.zh : copy.en}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{zh ? copy.descZh : copy.descEn}</p>
                </div>

                <div className="flex items-baseline gap-2.5">
                  <span className="font-heading text-4xl font-semibold text-foreground">${plan.foundingAmount / 100}</span>
                  <span className="font-mono text-sm text-muted-foreground line-through">${plan.amount / 100}</span>
                  <span className="text-xs text-muted-foreground">{zh ? "/ 30 天（一次性）" : "/ 30 days once"}</span>
                </div>

                <ul className="space-y-2 text-sm text-foreground/85">
                  {(zh ? copy.bulletsZh : copy.bulletsEn).map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <Check className="mt-0.5 size-4 shrink-0 text-info-verified" aria-hidden />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto flex flex-col gap-2 pt-2">
                  {payLink ? (
                    <a
                      href={payLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${featured ? "btn-primary" : "btn-secondary"} w-full rounded-full text-center text-sm`}
                      onClick={() => track(SPONSOR_INQUIRY_CLICK, sponsorOfferAnalytics(plan))}
                    >
                      {zh ? `在线预订 30 天 — $${plan.foundingAmount / 100}` : `Book 30 days — $${plan.foundingAmount / 100}`}
                      <ArrowRight className="size-4" aria-hidden />
                    </a>
                  ) : (
                    <a
                      href={inquiry.href}
                      className={`${featured ? "btn-primary" : "btn-secondary"} w-full min-w-0 whitespace-normal rounded-full text-center text-sm`}
                      data-sponsor-inquiry={plan.id}
                      aria-describedby="sponsor-inquiry-terms"
                      onClick={() => track(SPONSOR_INQUIRY_CLICK, sponsorOfferAnalytics(plan))}
                    >
                      {inquiry.label}
                      <span className="sr-only">{zh ? `：${plan.nameZh}` : `: ${plan.name}`}</span>
                    </a>
                  )}
                  <p className="text-xs text-muted-foreground">
                    {payLink
                      ? zh
                        ? "一次性 30 天付费，不自动续费；上线前审核素材。"
                        : "One-time 30-day pass, no auto-renew; creative reviewed before launch."
                      : zh
                        ? "咨询不会扣款，也不自动锁定档期。"
                        : "An inquiry does not take payment or hold the slot."}
                  </p>
                </div>
              </section>
            );
          })}
        </div>
      </section>

      <section id="express" aria-labelledby="verified-express-title" className="panel flex scroll-mt-24 flex-col gap-6 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border/60 pb-5">
          <div className="max-w-2xl space-y-2">
            <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              <Zap className="size-4" aria-hidden />
              {zh ? "厂商加急审核与官方配置模块" : "Verified Express & Official Setup Profile"}
            </p>
            <h2 id="verified-express-title" className="h2">
              {zh ? "48 小时加急核验 + 专属 MCP/CLI 配置卡片" : "48-hour expedited audit + dedicated MCP/CLI setup module"}
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {zh
                ? "免费提交排队审核通常需要 2–4 周。选择加急核验可在 48 个工作小时内完成官方文档逐项核验、中英双语技术简介、专属可复制 MCP/CLI 配置模块与直达工具页的 SVG 徽章。"
                : "Free listing submissions are reviewed in queue order (typically 2–4 weeks). Verified Express delivers a 48-business-hour audit against your official docs, bilingual EN+ZH summary, a dedicated copyable MCP/CLI/regional setup card (as live on Kling AI), and direct-link SVG badges."}
            </p>
          </div>
          <p className="rounded-xl border border-info-verified/35 bg-info-verified/10 px-3.5 py-2 font-mono text-xs text-info-verified">
            {zh ? "仅加速审核与排版 · 绝不售卖核验勾号或自然排名" : "Expedited formatting & review only · Never buys checkmarks or rankings"}
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {verificationPlans.map((plan) => {
            const payLink = paymentLinks[plan.id];
            const isAnnual = plan.id === "verified-annual";
            return (
              <div key={plan.id} className="flex flex-col justify-between gap-4 rounded-2xl border border-border/70 bg-background/50 p-5">
                <div className="space-y-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-heading text-lg font-semibold text-foreground">
                      {zh ? plan.nameZh : plan.name}
                    </h3>
                    <p className="font-heading text-2xl font-semibold text-foreground">
                      ${plan.amount / 100}
                      <span className="ml-1 font-mono text-xs font-normal text-muted-foreground">
                        {isAnnual ? (zh ? "/年（一次性）" : "/yr once") : zh ? "一次性" : "one-time"}
                      </span>
                    </p>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {isAnnual
                      ? zh
                        ? "包含首次 48 小时加急官方配置 + 未来 4 次季度文档/定价/MCP 变动复核更新（单次年付，不自动续费）。"
                        : "Initial 48h Verified Express setup plus 4 quarterly doc, pricing, and MCP re-verifications (one-time annual pass, no auto-renew)."
                      : zh
                        ? "48 个工作小时内完成官方页面逐项核验、双语简介与可复制 MCP/CLI 配置卡片上线；超时全额退款。"
                        : "48-business-hour official-page audit, bilingual EN+ZH summary, and copyable Official Setup & Resources card; 100% refund if SLA is missed."}
                  </p>
                </div>
                <a
                  href={payLink ?? expressMailto(plan)}
                  target={payLink ? "_blank" : undefined}
                  rel={payLink ? "noopener noreferrer" : undefined}
                  className={`${isAnnual ? "btn-secondary" : "btn-primary"} w-fit rounded-full px-5 text-sm`}
                >
                  {payLink
                    ? zh
                      ? `立即预订 — $${plan.amount / 100}`
                      : `Book now — $${plan.amount / 100}`
                    : zh
                      ? `预约此服务 — $${plan.amount / 100}`
                      : `Request service — $${plan.amount / 100}`}
                  <ArrowRight className="size-4" aria-hidden />
                </a>
              </div>
            );
          })}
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
            {zh ? "定制合作与新品发布档期" : "Custom sponsorships & launch packages"}
          </p>
          <h2 id="custom-sponsorship-title" className="font-heading text-2xl font-semibold text-foreground">
            {zh
              ? "需要多月排期、对公发票或新品发布组合合作？"
              : "Need an invoice, multi-month calendar, or custom launch package?"}
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {zh
              ? "由 ExGrowth LLC 团队直接对接，提供清晰的对公发票与排期确认。"
              : "Reach out directly to the ExGrowth LLC team for custom launch calendars, multi-category packages, or manual invoicing."}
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
          <li>{zh ? "赞助不改变工具页、证据、自然排序或 MCP/API 输出。" : "Sponsorship never changes tool pages, evidence, organic ranking, or MCP/API output."}</li>
          {terms.map((line) => (
            <li key={line}>{line}</li>
          ))}
          <li>{zh ? "投放前人工审核素材，不符合目录主题的可全额退款。" : "Creative is reviewed before going live; off-topic placements receive a 100% refund."}</li>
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
