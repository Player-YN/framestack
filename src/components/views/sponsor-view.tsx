"use client";

import { track } from "@vercel/analytics";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { sponsorPlans, type SponsorPlanId } from "@/lib/plans";
import { SPONSOR_INQUIRY_CLICK, SPONSOR_OFFER_VIEW, sponsorInquiryCta, sponsorInquiryTerms, sponsorOfferAnalytics } from "@/lib/sponsor-inquiry";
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

  return (
    <div className="mx-auto flex max-w-content flex-col gap-8 px-4 py-10">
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
      <section className="panel flex flex-col gap-2 p-6 text-sm text-muted-foreground">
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
