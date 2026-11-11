"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { agentAccessInquiry } from "@/lib/agent-inquiry";
import { plans, type PlanId } from "@/lib/plans";
import type { Locale } from "@/lib/types";

export function PricingView({ locale, stripeConfigured, faq }: { locale: Locale; stripeConfigured: boolean; faq: ReactNode }) {
  const zh = locale === "zh";
  const [pending, setPending] = useState<PlanId | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [errorPlan, setErrorPlan] = useState<PlanId | null>(null);
  const errorRefs = useRef<Partial<Record<PlanId, HTMLParagraphElement | null>>>({});

  async function checkout(plan: PlanId) {
    if (!stripeConfigured) return;
    setPending(plan);
    setError(null);
    setErrorPlan(null);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ plan, locale }),
      });
      const result = await response.json();
      if (!response.ok || !result.url) {
        const message = result.code === "STRIPE_NOT_CONFIGURED"
          ? zh ? "支付即将开放。" : "Payments coming soon."
          : zh ? "无法打开测试结账，请稍后重试。" : "Could not open test checkout. Please try again.";
        setError(message);
        setErrorPlan(plan);
        queueMicrotask(() => {
          errorRefs.current[plan]?.scrollIntoView({ behavior: "smooth", block: "nearest" });
        });
        return;
      }
      window.location.assign(result.url);
    } catch {
      setError(zh ? "连接失败，请重试。" : "Connection failed. Please try again.");
      setErrorPlan(plan);
      queueMicrotask(() => {
        errorRefs.current[plan]?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    } finally { setPending(null); }
  }

  const chooseLabel = (plan: (typeof plans)[number]) => {
    if (!stripeConfigured) return zh ? "支付即将开放" : "Payments coming soon";
    if (pending === plan.id) return zh ? "正在打开结账…" : "Opening checkout…";
    return zh ? `选择${plan.nameZh}` : `Choose ${plan.name}`;
  };

  return (
    <div className="mx-auto flex max-w-content flex-col gap-8 px-4 py-10">
      <header className="flex max-w-3xl flex-col gap-4">
        <h1 className="h1">{zh ? "为你的 Agent 选择方案" : "Choose a plan for your agent"}</h1>
        <p className="text-lg text-muted-foreground">{zh ? "目录浏览永久免费。付费方案用于 Agent MCP/API 访问，与工具收录和赞助广告位分开。" : "The directory is free to browse. Paid plans are for Agent MCP/API access, separate from vendor listings and sponsor placements."}</p>
        {stripeConfigured ? (
          <p className="text-sm text-info-price">{zh ? "Stripe 测试模式 · 仅使用测试支付信息。" : "Stripe Test Mode · Use test payment details only."}</p>
        ) : (
          <p className="max-w-xl text-sm leading-relaxed text-foreground/85" role="status">
            {zh
              ? "结账尚未开放。发邮件咨询方案，此页不会扣款，也不会开通订阅。"
              : "Checkout is not open. Request a plan by email. This page does not charge a card or start a subscription."}
          </p>
        )}
      </header>
      <div className="grid gap-5 md:grid-cols-3">
        {plans.map(plan => {
          const lifetime = plan.id === "lifetime";
          const showError = Boolean(error && errorPlan === plan.id);
          return (
            <section key={plan.id} data-plan={plan.id} data-featured={lifetime} className={`panel flex min-w-0 flex-col gap-5 p-6 ${lifetime ? "border-primary" : ""}`} aria-label={zh ? plan.nameZh : plan.name}>
              {lifetime ? <p className="text-sm font-semibold text-primary">{zh ? "默认方案" : "Default plan"}</p> : null}
              <h2 className="h3 text-lg">{zh ? plan.nameZh : plan.name}</h2>
              <p><span className="font-heading text-4xl font-semibold">${plan.amount / 100}</span><span className="ml-2 text-sm text-muted-foreground">{lifetime ? zh ? "一次性" : "once" : plan.id === "annual" ? zh ? "/年" : "/year" : zh ? "/月" : "/month"}</span></p>
              <p className="text-sm text-muted-foreground">{lifetime ? zh ? "约 20 倍月费，终身访问。" : "About 20× monthly pricing, for lifetime access." : plan.id === "annual" ? zh ? "10 倍月费，覆盖全年。" : "10× monthly pricing for a full year." : zh ? "按月订阅，灵活开始。" : "Start with a monthly subscription."}</p>
              <p className="text-sm">{zh ? "Agent MCP/API 访问" : "Agent MCP/API access"}</p>
              {stripeConfigured ? (
                <button
                  type="button"
                  className={`${lifetime ? "btn-primary" : "btn-secondary"} mt-auto`}
                  disabled={pending !== null}
                  aria-disabled={pending !== null}
                  onClick={() => checkout(plan.id)}
                >
                  {chooseLabel(plan)}
                </button>
              ) : (
                <a href={agentAccessInquiry(plan, locale).href} className={`${lifetime ? "btn-primary" : "btn-secondary"} mt-auto whitespace-normal text-center`}>
                  {agentAccessInquiry(plan, locale).label}
                  <span className="sr-only">{zh ? `：${plan.nameZh}` : `: ${plan.name}`}</span>
                </a>
              )}
              {showError ? (
                <p
                  ref={(el) => { errorRefs.current[plan.id] = el; }}
                  role="alert"
                  className="rounded-md border border-destructive p-3 text-sm text-destructive"
                >
                  {error}
                </p>
              ) : null}
              {stripeConfigured ? (
                !lifetime ? <p className="text-xs text-muted-foreground">{zh ? "自动续订，可取消。" : "Renews automatically. Cancel anytime."}</p> : <p className="text-xs text-muted-foreground">{zh ? "一次支付，无需续订。" : "One payment. No renewal."}</p>
              ) : (
                <p className="text-xs text-muted-foreground">{zh ? "咨询不会扣款。" : "The request does not take payment."}</p>
              )}
            </section>
          );
        })}
      </div>
      <section id="trial" className="panel flex flex-col gap-3 p-6">
        <h2 className="h3">{zh ? "免费试用：每月 100 次调用" : "Free trial: 100 calls per month"}</h2>
        <p className="text-sm text-muted-foreground">{zh ? "无需信用卡。试用密钥发放功能将稍后开放；目前此处仅说明试用额度。" : "No card required. Trial key issuance is coming later; this describes the trial allowance."}</p>
      </section>
      <p className="text-sm text-muted-foreground">{zh ? "提交收录供人工审核同样免费。" : "Submitting a listing for review is also free."}{" "}
        <Link href={zh ? "/zh/submit" : "/submit"} className="text-primary underline">{zh ? "提交收录" : "Submit a listing"}</Link>
      </p>
      <p className="text-sm text-muted-foreground">{zh ? "想推广你的工具？" : "Want to promote your tool?"}{" "}
        <Link href={zh ? "/zh/sponsor" : "/sponsor"} className="text-primary underline">{zh ? "赞助首页广告位" : "Sponsor a homepage slot"}</Link>
      </p>
      {faq}
    </div>
  );
}
