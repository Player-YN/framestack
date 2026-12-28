"use client";

import { track } from "@vercel/analytics";
import { ArrowRight, Check, ExternalLink, Loader2, Mail, Maximize2, ShieldCheck, Zap } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { CopyButton } from "@/components/copy-button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { localePrefix } from "@/i18n/config";
import { startPreparedCheckout, type CheckoutFlowResult } from "@/lib/checkout-client";
import { buildCheckoutHref, isZhLocale } from "@/lib/offer-matrix";
import { formatUsd, type CommercialPlan } from "@/lib/plans";
import type { Locale } from "@/lib/types";

const inputClass =
  "flex h-11 w-full rounded-xl border border-[#0F1115]/14 bg-[#FAF9F6] px-3.5 text-[14.5px] font-medium text-[#0F1115] placeholder:text-[#8E939E] focus-visible:border-[#0F1115] focus-visible:bg-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[#FF3D1F]/20";

export interface HubOption {
  slug: string;
  label: string;
}

export function CheckoutIntakeModal({
  open,
  onOpenChange,
  plan,
  oto = false,
  locale,
  hubs,
  paymentLinks,
  initialToolName,
  initialWebsite,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  plan: CommercialPlan | null;
  oto?: boolean;
  locale: Locale;
  hubs: readonly HubOption[];
  paymentLinks: Record<string, string | null>;
  initialToolName?: string;
  initialWebsite?: string;
}) {
  const zh = isZhLocale(locale);
  const prefix = localePrefix(locale);
  const [email, setEmail] = useState("");
  const [toolName, setToolName] = useState(initialToolName ?? "");
  const [website, setWebsite] = useState(initialWebsite ?? "");
  const [category, setCategory] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fallback, setFallback] = useState<Extract<CheckoutFlowResult, { status: "fallback-mailto" }> | null>(null);
  const [prevKey, setPrevKey] = useState(`${open}-${plan?.id ?? ""}-${oto}`);

  const currentKey = `${open}-${plan?.id ?? ""}-${oto}`;
  if (currentKey !== prevKey) {
    setPrevKey(currentKey);
    if (open) {
      setError(null);
      setFallback(null);
      if (initialToolName && !toolName) setToolName(initialToolName);
      if (initialWebsite && !website) setWebsite(initialWebsite);
    }
  }

  if (!plan) return null;

  const isDataset = plan.group === "dataset";
  const isAgency = plan.id === "agency-5-pack";
  const needsHub = plan.id === "category-sponsor-30d" || plan.id === "launch-surge-bundle";
  const effectiveCents = oto && plan.otoAmount ? plan.otoAmount : plan.amount;
  const displayPrice = formatUsd(effectiveCents);
  const anchorPrice = plan.anchorAmount && plan.anchorAmount > effectiveCents ? formatUsd(plan.anchorAmount) : null;
  const title = zh ? plan.nameZh : plan.name;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!plan) return;
    setError(null);
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(zh ? "请输入有效的收据邮箱。" : "Enter a valid email for receipt & delivery.");
      return;
    }
    if (!isDataset && !isAgency && (!toolName.trim() || !website.trim())) {
      setError(zh ? "请填写工具名称与官网链接。" : "Enter your tool name and official website URL.");
      return;
    }

    setSubmitting(true);
    track("checkout_intake_submit", { sku: plan.id, oto, locale });

    const res = await startPreparedCheckout(
      {
        sku: plan.id,
        oto,
        locale,
        email,
        toolName: toolName || undefined,
        website: website || undefined,
        category: category || undefined,
        targetHub: category || undefined,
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

  const fullDeskHref = buildCheckoutHref(prefix, {
    plan: plan.id,
    oto,
    name: toolName || undefined,
    url: website || undefined,
    email: email || undefined,
    hub: category || undefined,
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl border border-[#0F1115]/12 bg-white text-[#0F1115] shadow-[0_28px_72px_-26px_rgba(15,17,21,0.3)] sm:max-w-lg">
        <DialogHeader>
          <div className="flex flex-wrap items-center justify-between gap-2 pe-6">
            <span className="inline-flex items-center gap-1 rounded-full border border-[rgba(185,122,0,0.3)] bg-[#FDF8EC] px-2.5 py-0.5 font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#8F5E00]">
              <Zap className="size-3" aria-hidden />
              {zh ? "极速收款" : "Quick Checkout"}
            </span>
            <Link
              href={fullDeskHref}
              onClick={() => onOpenChange(false)}
              className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#1E4DFF] underline underline-offset-4"
            >
              <Maximize2 className="size-3" aria-hidden />
              {zh ? "打开全屏收款台 →" : "Open Full-Screen Launch Desk →"}
            </Link>
          </div>
          <DialogTitle className="mt-1 font-display text-2xl font-bold text-[#0F1115]">{title}</DialogTitle>
          <DialogDescription className="text-[14px] text-[#4A4F5A]">
            {zh ? plan.taglineZh : plan.tagline}
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-baseline justify-between rounded-2xl border border-[#0F1115]/10 bg-[#F8F6F1] px-4 py-3">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold text-[#0F1115] tabular-nums">{displayPrice}</span>
            {anchorPrice ? (
              <span className="font-mono text-sm text-[#6B717E] line-through">{anchorPrice}</span>
            ) : null}
            <span className="font-mono text-[11.5px] text-[#4A4F5A]">
              {zh ? "一次性 · 无续费" : "one-time"}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#0F8B5F]">
            <ShieldCheck className="size-3.5" aria-hidden />
            {zh ? "绝不自动续费" : "Zero auto-renew"}
          </span>
        </div>

        {fallback ? (
          <div className="flex flex-col gap-3 rounded-2xl border border-[rgba(185,122,0,0.35)] bg-[#FDF8EC] p-4" role="status">
            <p className="font-display text-[17px] font-bold text-[#0F1115]">
              {zh ? "订单已就绪 — 点击邮件立即完成" : "Order brief ready — dispatch via email"}
            </p>
            <div className="flex flex-wrap gap-2">
              <a href={fallback.mailto} className="fs-magnetic-btn h-10 flex-1 bg-[#FF3D1F] px-4 text-[13px] font-bold text-white">
                <Mail className="size-3.5" aria-hidden />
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
          </div>
        ) : (
          <form onSubmit={onSubmit} className="flex flex-col gap-3.5">
            {!isDataset ? (
              <>
                <div className="space-y-1">
                  <label htmlFor="checkout-website" className="text-[13px] font-semibold text-[#0F1115]">
                    {zh ? "官网 URL" : "Website URL"} {!isAgency ? "*" : ""}
                  </label>
                  <input
                    id="checkout-website"
                    type="url"
                    required={!isAgency}
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://yourtool.ai"
                    className={inputClass}
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="checkout-tool-name" className="text-[13px] font-semibold text-[#0F1115]">
                    {isAgency ? (zh ? "工作室 / 首批工具名" : "Agency / first tool") : zh ? "工具名称 *" : "Tool name *"}
                  </label>
                  <input
                    id="checkout-tool-name"
                    required={!isAgency}
                    value={toolName}
                    onChange={(e) => setToolName(e.target.value)}
                    placeholder="e.g. Remotion"
                    className={inputClass}
                  />
                </div>
              </>
            ) : null}

            <div className="space-y-1">
              <label htmlFor="checkout-email" className="text-[13px] font-semibold text-[#0F1115]">
                {zh ? "工作邮箱（收据与交付）*" : "Work email (receipt & delivery) *"}
              </label>
              <input
                id="checkout-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="founder@yourtool.ai"
                autoComplete="email"
                className={inputClass}
              />
            </div>

            {needsHub && hubs.length > 0 ? (
              <div className="space-y-1">
                <label htmlFor="checkout-category" className="text-[13px] font-semibold text-[#0F1115]">
                  {zh ? "目标分类 Hub" : "Target Category Hub"}
                </label>
                <select
                  id="checkout-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className={inputClass}
                >
                  <option value="">{zh ? "选择分类…" : "Choose a hub…"}</option>
                  {hubs.map((h) => (
                    <option key={h.slug} value={h.slug}>
                      {h.label}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            {error ? (
              <p className="rounded-xl bg-[#FFF1EE] px-3 py-2 text-[12.5px] font-semibold text-[#C82C13]" role="alert">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className="fs-magnetic-btn mt-1 h-12 w-full cursor-pointer bg-[#FF3D1F] px-5 text-[14.5px] font-bold text-white shadow-[0_10px_22px_-10px_rgba(255,61,31,0.55)] hover:bg-[#DF2B10] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                  {zh ? "正在准备 Stripe…" : "Preparing Stripe…"}
                </>
              ) : (
                <>
                  {zh ? `前往 Stripe 支付 — ${displayPrice}` : `Pay ${displayPrice} with Stripe`}
                  <ArrowRight className="size-4" aria-hidden />
                </>
              )}
            </button>

            <p className="flex items-start gap-1.5 text-[12px] leading-snug text-[#4A4F5A]">
              <Check className="mt-0.5 size-3.5 shrink-0 text-[#0F8B5F]" aria-hidden />
              <span>{zh ? plan.guaranteeZh : plan.guarantee}</span>
            </p>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
