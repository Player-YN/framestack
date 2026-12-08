"use client";

import { track } from "@vercel/analytics";
import { ArrowRight, Layers, Mail, ShieldCheck, Sparkles, Target } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { CopyButton } from "@/components/copy-button";
import { siteConfig } from "@/config/site";
import { sponsorPlans, type SponsorPlanId } from "@/lib/plans";
import { SPONSOR_INQUIRY_CLICK, SPONSOR_INQUIRY_EMAIL, SPONSOR_OFFER_VIEW, sponsorInquiryCta, sponsorInquiryTerms, sponsorOfferAnalytics } from "@/lib/sponsor-inquiry";
import type { Locale } from "@/lib/types";
import { Hero20 } from "@/components/blocks/hero-20";

const viewedOffers = new Set<string>();

const groups = [
  { slot: "carousel", en: "Homepage carousel", zh: "首页轮播", descEn: "One card in the homepage Featured row (max 1 of 4 cards).", descZh: "首页「精选」行中的一张卡片（4 张中最多 1 张）。" },
  { slot: "trending-2", en: "Trending #2", zh: "Trending 第 2 位", descEn: "Fixed #2 position in the homepage Trending list. #1 is never for sale.", descZh: "首页 Trending 固定第 2 位。第 1 位永不出售。" },
  { slot: "trending-3", en: "Trending #3", zh: "Trending 第 3 位", descEn: "Fixed #3 position in the homepage Trending list.", descZh: "首页 Trending 固定第 3 位。" },
  { slot: "bundle", en: "Bundle", zh: "组合套餐", descEn: "Carousel + Trending #2 + Trending #3 for a month (saves $348 vs. separate).", descZh: "轮播 + Trending 第 2、3 位，一个月（比单买省 $348）。" },
] as const;

export function SponsorView({ locale, success, stripeConfigured, faq }: { locale: Locale; success?: boolean; stripeConfigured: boolean; faq: ReactNode }) {
  const zh = locale === "zh";
  const terms = sponsorInquiryTerms[locale];
  const [pending, setPending] = useState<SponsorPlanId | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [errorPlan, setErrorPlan] = useState<SponsorPlanId | null>(null);
  const errorRefs = useRef<Partial<Record<SponsorPlanId, HTMLParagraphElement | null>>>({});
  useEffect(() => {
    // Analytics installs window.va in its own effect, which runs after this one.
    const id = window.setTimeout(() => {
      for (const plan of sponsorPlans) {
        if (viewedOffers.has(plan.id)) continue;
        viewedOffers.add(plan.id);
        track(SPONSOR_OFFER_VIEW, sponsorOfferAnalytics(plan));
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  function fail(plan: SponsorPlanId, message: string) {
    setError(message);
    setErrorPlan(plan);
    queueMicrotask(() => errorRefs.current[plan]?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
  }
  async function checkout(plan: SponsorPlanId) {
    if (!stripeConfigured) return;
    setPending(plan); setError(null); setErrorPlan(null);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ plan, locale }),
      });
      const result = await response.json();
      if (!response.ok || !result.url) {
        fail(plan, result.code === "STRIPE_NOT_CONFIGURED"
          ? zh ? "支付即将开放。" : "Payments coming soon."
          : zh ? "无法打开测试结账，请稍后重试。" : "Could not open test checkout. Please try again.");
        return;
      }
      window.location.assign(result.url);
    } catch {
      fail(plan, zh ? "连接失败，请重试。" : "Connection failed. Please try again.");
    } finally { setPending(null); }
  }

  const buyLabel = (plan: (typeof sponsorPlans)[number]) => {
    if (!stripeConfigured) return zh ? "支付即将开放" : "Payments coming soon";
    if (pending === plan.id) return zh ? "正在打开结账…" : "Opening checkout…";
    return plan.interval === "week" ? zh ? "按周购买" : "Buy weekly" : zh ? "按月购买" : "Buy monthly";
  };

  const customSubject = zh
    ? "FrameStack 定制合作咨询：分类赞助 / 简报赞助 / 认证资料更新"
    : "FrameStack Custom Partnership Inquiry: Category / Newsletter / Verified Profile";
  const customBody = (
    zh
      ? [
          "站点：FrameStack",
          "合作类型（分类页赞助 / 简报赞助 / 季度组合 / 官网核验资料更新）：",
          "产品名称与 URL：",
          "目标上线周期：",
          "",
          "支付尚未开放。这是合作咨询，不是结账。",
        ]
      : [
          "Site: FrameStack",
          "Partnership type (Category sponsorship / Newsletter / Multi-month bundle / Verified profile audit):",
          "Product name & URL:",
          "Target launch window:",
          "",
          "Payment is not open. This message is an inquiry, not a checkout.",
        ]
  ).join("\n");
  const customMailto = `mailto:${SPONSOR_INQUIRY_EMAIL}?subject=${encodeURIComponent(customSubject)}&body=${encodeURIComponent(customBody)}`;

  return (
    <div className="mx-auto flex max-w-content flex-col gap-10 px-4 py-10">
      <Hero20
        eyebrow={zh ? "赞助" : "Sponsor"}
        title={zh ? "赞助 FrameStack 首页广告位" : "Sponsor a FrameStack homepage slot"}
        description={<div className="flex max-w-3xl flex-col gap-4">
        <p className="text-lg text-muted-foreground">{zh
          ? "把你的工具放在正在挑选 AI 视频剪辑与 Agent 工具的人面前。赞助位明确标注「Sponsored」，不影响自然排序、证据或 MCP/API 数据。"
          : "Put your tool in front of people choosing AI video editing and agent tools. Sponsored slots are clearly labeled “Sponsored” and never change organic ranking, evidence, or MCP/API data."}</p>
        {stripeConfigured ? (
          <p className="text-sm text-info-price">{zh ? "Stripe 测试模式 · 仅使用测试支付信息。" : "Stripe Test Mode · Use test payment details only."}</p>
        ) : (
          <p className="max-w-xl text-sm leading-relaxed text-foreground/85" role="status">
            {zh
              ? "结账尚未开放。发邮件咨询版位。咨询不保留位置、不收款，也不改变排名。"
              : "Checkout is not open. Ask about a slot by email. An inquiry does not reserve the slot, take payment, or change ranking."}
          </p>
        )}
        {success ? <p role="status" className="rounded-md border border-primary p-3 text-sm">{zh ? "测试结账已完成。我们会在投放前核对你的素材。" : "Test checkout complete. We review your creative before the slot goes live."}</p> : null}
        </div>}
        metrics={[
          { value: "≤30%", label: zh ? "首屏付费占比上限" : "Paid share of first screen" },
          { value: "#1", label: zh ? "热门第一永不出售" : "Trending #1 never for sale" },
          { value: "rel=sponsored", label: zh ? "所有赞助链接" : "On every sponsored link" },
        ]}
      />

      <section aria-labelledby="why-sponsor-title" className="grid gap-4 md:grid-cols-3">
        <h2 id="why-sponsor-title" className="sr-only">{zh ? "为什么 AI 视频厂商赞助 FrameStack" : "Why AI video teams sponsor FrameStack"}</h2>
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

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {groups.map(g => {
          const options = sponsorPlans.filter(p => p.slot === g.slot);
          const bundle = g.slot === "bundle";
          return (
            <section key={g.slot} data-slot={g.slot} className={`panel flex min-w-0 flex-col gap-4 p-6 ${bundle ? "border-primary" : ""}`} aria-label={zh ? g.zh : g.en}>
              <h2 className="h3 text-lg">{zh ? g.zh : g.en}</h2>
              <p className="text-sm text-muted-foreground">{zh ? g.descZh : g.descEn}</p>
              <div className="mt-auto flex flex-col gap-3">
                {options.map(plan => {
                  const inquiry = sponsorInquiryCta(plan, locale);
                  return (
                    <div key={plan.id} className="flex flex-col gap-2">
                      <div className="flex flex-col gap-2">
                        <p><span className="font-heading text-3xl font-semibold">${plan.amount / 100}</span><span className="ml-2 text-sm text-muted-foreground">{plan.interval === "week" ? zh ? "/周" : "/week" : zh ? "/月" : "/month"}</span></p>
                        <a
                          href={inquiry.href}
                          className={`${stripeConfigured ? "btn-secondary" : "btn-primary"} w-full min-w-0 whitespace-normal text-center`}
                          data-sponsor-inquiry={plan.id}
                          aria-describedby="sponsor-inquiry-terms"
                          onClick={() => track(SPONSOR_INQUIRY_CLICK, sponsorOfferAnalytics(plan))}
                        >
                          {inquiry.label}
                          <span className="sr-only">{zh ? `：${plan.nameZh}` : `: ${plan.name}`}</span>
                        </a>
                      </div>
                      {stripeConfigured ? (
                        <button
                          type="button"
                          className={bundle ? "btn-primary" : "btn-secondary"}
                          disabled={pending !== null}
                          aria-disabled={pending !== null}
                          onClick={() => checkout(plan.id)}
                        >
                          {buyLabel(plan)}
                        </button>
                      ) : null}
                      {error && errorPlan === plan.id ? (
                        <p ref={(el) => { errorRefs.current[plan.id] = el; }} role="alert" className="rounded-md border border-destructive p-3 text-sm text-destructive">{error}</p>
                      ) : null}
                    </div>
                  );
                })}
              </div>
              {stripeConfigured ? <p className="text-xs text-muted-foreground">{zh ? "自动续订，可随时取消。" : "Renews automatically. Cancel anytime."}</p> : (
                <p className="text-xs text-muted-foreground">{zh ? "咨询不会扣款，也不保留版位。" : "An inquiry does not take payment or hold the slot."}</p>
              )}
            </section>
          );
        })}
      </div>
      <section aria-labelledby="custom-sponsorship-title" className="panel grid gap-6 rounded-2xl p-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:items-center">
        <div className="flex flex-col gap-2.5">
          <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            <Layers className="size-4" aria-hidden />
            {zh ? "定制合作与新品发布档期" : "Custom sponsorships & launch packages"}
          </p>
          <h2 id="custom-sponsorship-title" className="font-heading text-2xl font-semibold text-foreground">
            {zh
              ? "需要分类页定向曝光、简报赞助或新品发布加急核验？"
              : "Launching a new MCP server, video API, or category campaign?"}
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {zh
              ? "除首页轮播与 Trending 版位外，我们也开放分类页合作、FrameStack 简报赞助咨询，以及免费但完整的官网新功能核验更新（由 ExGrowth LLC 团队直接对接）。"
              : "Beyond homepage Featured and Trending slots, reach out to discuss category hub sponsorships, FrameStack Dispatch newsletter placements, or multi-month launch calendars directly with ExGrowth LLC."}
          </p>
          <ul className="mt-1 grid gap-2 text-xs text-foreground/85 sm:grid-cols-2">
            <li className="rounded-lg border border-border/60 bg-background/40 px-3 py-2">
              {zh ? "• 需要素材：产品名、官网链接、英文/中文一句定位" : "• Required creative: product name, target URL, one-line technical pitch"}
            </li>
            <li className="rounded-lg border border-border/60 bg-background/40 px-3 py-2">
              {zh ? "• 审核流程：人工确认与 AI 视频/Agent 目录主题相关" : "• Review process: manual fit check against AI video & agent relevance"}
            </li>
          </ul>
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
          <p className="text-xs text-muted-foreground">
            {zh ? "咨询不会扣款，也不构成自动预订。" : "Inquiries are non-binding and never charge a card."}
          </p>
        </div>
      </section>

      <section className="panel flex flex-col gap-2 rounded-2xl p-6 text-sm text-muted-foreground">
        <h2 className="h3 text-lg text-foreground">{zh ? "规则" : "Rules"}</h2>
        <ul id="sponsor-inquiry-terms" className="list-disc space-y-1 pl-5">
          <li>{zh ? "所有赞助位标注「Sponsored」，链接使用 rel=\"sponsored noopener\"。" : "Every paid slot is labeled “Sponsored”; links use rel=\"sponsored noopener\"."}</li>
          <li>{zh ? "付费内容最多占首屏 30%；未售出的位置显示自然结果。" : "Paid entries take at most 30% of the first screen; unsold slots show organic results."}</li>
          <li>{zh ? "赞助不改变工具页、证据、自然排序或 MCP/API 输出。" : "Sponsorship never changes tool pages, evidence, organic ranking, or MCP/API output."}</li>
          {terms.map(line => <li key={line}>{line}</li>)}
          <li>{zh ? "投放前人工审核素材，不符合目录主题的可退款。" : "Creative is reviewed before going live; off-topic placements are refunded."}</li>
        </ul>
      </section>
      <p className="text-sm text-muted-foreground">{zh ? "只想免费收录？" : "Just want a free listing?"}{" "}
        <Link href={zh ? "/zh/submit" : "/submit"} className="text-primary underline">{zh ? "提交收录" : "Submit a listing"}</Link>
      </p>
      {faq}
    </div>
  );
}
