"use client";

import { track } from "@vercel/analytics";
import { ArrowRight, Check, ExternalLink, Loader2, Mail, ShieldCheck, Zap } from "lucide-react";
import { useState } from "react";
import { CopyButton } from "@/components/copy-button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { startPreparedCheckout, type CheckoutFlowResult } from "@/lib/checkout-client";
import { formatUsd, type CommercialPlan } from "@/lib/plans";
import type { Locale } from "@/lib/types";

const selectClass =
  "flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm ring-offset-background focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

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
  const zh = locale === "zh";
  const [email, setEmail] = useState("");
  const [toolName, setToolName] = useState(initialToolName ?? "");
  const [website, setWebsite] = useState(initialWebsite ?? "");
  const [category, setCategory] = useState("");
  const [pricingUrl, setPricingUrl] = useState("");
  const [mcpUrl, setMcpUrl] = useState("");
  const [demoUrl, setDemoUrl] = useState("");
  const [tagline, setTagline] = useState("");
  const [promoCode, setPromoCode] = useState("");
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
  const isSponsorOrBundle = plan.group === "sponsor" || plan.group === "bundle";
  const isAgency = plan.id === "agency-5-pack";
  const effectiveCents = oto && plan.otoAmount ? plan.otoAmount : plan.amount;
  const displayPrice = formatUsd(effectiveCents);
  const anchorPrice = plan.anchorAmount && plan.anchorAmount > effectiveCents ? formatUsd(plan.anchorAmount) : null;
  const title = zh ? plan.nameZh : plan.name;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!plan) return;
    setError(null);
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(zh ? "请输入有效的联系与收据邮箱。" : "Enter a valid email for receipt & delivery.");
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
        pricingUrl: pricingUrl || undefined,
        mcpUrl: mcpUrl || undefined,
        demoUrl: demoUrl || undefined,
        tagline: tagline || undefined,
        promoCode: promoCode || undefined,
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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto border-primary/40 bg-surface-1 sm:max-w-lg">
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-primary/50 bg-primary/12 px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-primary">
              <Zap className="size-3" aria-hidden />
              {zh ? "先登记信息 · 付款后极速交付" : "Intake first · Instant delivery after payment"}
            </span>
            {oto ? (
              <span className="rounded-full border border-info-verified/45 bg-info-verified/12 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-info-verified">
                {zh ? "限时认领/特惠价" : "Special OTO rate"}
              </span>
            ) : null}
          </div>
          <DialogTitle className="mt-1 font-heading text-2xl">{title}</DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {zh ? plan.taglineZh : plan.tagline}
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-baseline justify-between rounded-xl border border-border/70 bg-background/50 px-4 py-3">
          <div className="flex items-baseline gap-2">
            <span className="font-heading text-3xl font-semibold text-foreground">{displayPrice}</span>
            {anchorPrice ? (
              <span className="font-mono text-sm text-muted-foreground line-through">{anchorPrice}</span>
            ) : null}
            <span className="font-mono text-xs text-muted-foreground">
              {plan.interval === "30-day"
                ? zh
                  ? "/ 30 天（一次性）"
                  : "/ 30 days once"
                : plan.interval === "90-day"
                  ? zh
                    ? "/ 90 天（一次性）"
                    : "/ 90 days once"
                  : plan.interval === "year"
                    ? zh
                      ? "/ 年（不自动续费）"
                      : "/ year once"
                    : zh
                      ? "一次性买断"
                      : "one-time"}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-info-verified">
            <ShieldCheck className="size-3.5" aria-hidden />
            {zh ? "不自动续费" : "Zero auto-renew"}
          </span>
        </div>

        {fallback ? (
          <div className="flex flex-col gap-3 rounded-xl border border-primary/45 bg-card p-4" role="status">
            <p className="font-heading text-lg font-semibold text-foreground">
              {zh ? "订单信息已就绪 — 点击邮件立即完成开通" : "Order brief ready — complete via direct desk"}
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {zh
                ? "Stripe 即时结账会话当前正在同步配置。你的提交信息已完整整理，点击下方直发邮件即可锁定当前价格并收到付款链接。"
                : "Instant Stripe session checkout is currently initializing for this SKU. Your intake details are preserved below — click to dispatch and receive your direct Stripe invoice link immediately."}
            </p>
            <div className="flex flex-wrap gap-2">
              <a href={fallback.mailto} className="btn-primary min-h-10 flex-1 rounded-full px-4 text-xs">
                <Mail className="size-3.5" aria-hidden />
                {zh ? "发送订单预约邮件" : "Send Order Brief"}
                <ExternalLink className="size-3.5" aria-hidden />
              </a>
              <CopyButton
                text={fallback.summary}
                label={zh ? "复制订单信息" : "Copy brief"}
                copiedLabel={zh ? "已复制" : "Copied"}
                className="rounded-full"
              />
            </div>
            <pre className="max-h-40 overflow-auto rounded-lg border border-border/60 bg-background/70 p-3 font-mono text-[11px] text-foreground/85">
              {fallback.summary}
            </pre>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="flex flex-col gap-3.5">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="checkout-email">
                {zh ? "联系与收据邮箱 *" : "Work email (for receipt & delivery) *"}
              </Label>
              <Input
                id="checkout-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="founder@yourtool.ai"
                autoComplete="email"
              />
            </div>

            {!isDataset ? (
              <>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="checkout-tool-name">
                      {isAgency
                        ? zh
                          ? "工作室 / 首批工具名"
                          : "Agency / first tool name"
                        : zh
                          ? "工具名称 *"
                          : "Tool name *"}
                    </Label>
                    <Input
                      id="checkout-tool-name"
                      required={!isAgency}
                      value={toolName}
                      onChange={(e) => setToolName(e.target.value)}
                      placeholder="e.g. Klap, VidFlow MCP"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="checkout-website">
                      {isAgency ? (zh ? "官网 URL" : "Website URL") : zh ? "官网 URL *" : "Website URL *"}
                    </Label>
                    <Input
                      id="checkout-website"
                      type="url"
                      required={!isAgency}
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      placeholder="https://yourtool.ai"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="checkout-category">
                      {isSponsorOrBundle
                        ? zh
                          ? "目标分类页（Hub）"
                          : "Target Category Hub"
                        : zh
                          ? "所属分类"
                          : "Primary Hub"}
                    </Label>
                    <select
                      id="checkout-category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className={selectClass}
                    >
                      <option value="">{zh ? "选择分类（可选）" : "Choose a hub (optional)"}</option>
                      {hubs.map((h) => (
                        <option key={h.slug} value={h.slug}>
                          {h.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {isSponsorOrBundle ? (
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="checkout-promo">
                        {zh ? "专属优惠码（可选，展示在卡片上）" : "Partner promo code (optional)"}
                      </Label>
                      <Input
                        id="checkout-promo"
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value)}
                        placeholder="e.g. FRAMESTACK20"
                        maxLength={32}
                      />
                    </div>
                  ) : (
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="checkout-pricing">{zh ? "价格页 URL（可选）" : "Pricing page URL (optional)"}</Label>
                      <Input
                        id="checkout-pricing"
                        type="url"
                        value={pricingUrl}
                        onChange={(e) => setPricingUrl(e.target.value)}
                        placeholder="https://yourtool.ai/pricing"
                      />
                    </div>
                  )}
                </div>

                {!isSponsorOrBundle ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="checkout-mcp">{zh ? "MCP / 文档 URL（可选）" : "MCP / Docs URL (optional)"}</Label>
                      <Input
                        id="checkout-mcp"
                        type="url"
                        value={mcpUrl}
                        onChange={(e) => setMcpUrl(e.target.value)}
                        placeholder="https://docs.yourtool.ai/mcp"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="checkout-demo">{zh ? "官方演示视频 URL（可选）" : "Demo video URL (optional)"}</Label>
                      <Input
                        id="checkout-demo"
                        type="url"
                        value={demoUrl}
                        onChange={(e) => setDemoUrl(e.target.value)}
                        placeholder="https://youtube.com/watch?v=..."
                      />
                    </div>
                  </div>
                ) : null}

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="checkout-tagline">
                    {isSponsorOrBundle
                      ? zh
                        ? "一句话推广卖点（展示在赞助卡片）"
                        : "One-line sponsor tagline (shown on card)"
                      : zh
                        ? "一句话能力简介（可选）"
                        : "One-line tagline / capabilities (optional)"}
                  </Label>
                  <Textarea
                    id="checkout-tagline"
                    rows={2}
                    maxLength={220}
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    placeholder={
                      zh
                        ? "例：面向 Claude Code 与 Premiere 的远程 MCP 视频自动剪辑引擎"
                        : "e.g. Remote MCP server & cloud render API for automated rough cuts and captions"
                    }
                  />
                </div>
              </>
            ) : null}

            {error ? (
              <p className="text-xs font-medium text-destructive" role="alert">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary mt-1 w-full rounded-full text-sm disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                  {zh ? "正在准备 Stripe 安全结账…" : "Preparing Stripe Checkout…"}
                </>
              ) : (
                <>
                  {zh ? `前往 Stripe 安全结账 — ${displayPrice}` : `Continue to Stripe Checkout — ${displayPrice}`}
                  <ArrowRight className="size-4" aria-hidden />
                </>
              )}
            </button>

            <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-muted-foreground">
              <Check className="mt-0.5 size-3.5 shrink-0 text-info-verified" aria-hidden />
              <span>{zh ? plan.guaranteeZh : plan.guarantee}</span>
            </p>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
