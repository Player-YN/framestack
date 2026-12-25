"use client";

import { track } from "@vercel/analytics";
import { ArrowRight, Check, ExternalLink, Link2, Loader2, Mail, RefreshCw, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { applyForListing, type ActionErrorCode } from "@/app/actions/submissions";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { siteConfig } from "@/config/site";
import facetValues from "@/data/facet-values.json";
import { localePrefix } from "@/i18n/config";
import { startPreparedCheckout, type CheckoutFlowResult } from "@/lib/checkout-client";
import { vl } from "@/lib/labels";
import type { PlanId } from "@/lib/plans";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

const fieldClass =
  "flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm ring-offset-background focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

const BACKLINK_TEXT_HTML =
  '<a href="https://framestack.tools" target="_blank" rel="noopener">Listed on FrameStack</a>';
const BACKLINK_BADGE_HTML =
  '<a href="https://framestack.tools" target="_blank" rel="noopener"><img src="https://framestack.tools/badges/listed-on-framestack-dark.svg" alt="Listed on FrameStack" width="180" height="48" /></a>';

type FreeSubmissionPayload = Parameters<typeof applyForListing>[0];

type SubmitTier = "free" | "instant-skip" | "launch-geo-pack" | "launch-surge-bundle";

interface SubmittedBrief {
  submissionId?: string;
  name: string;
  website: string;
  category: string;
  pricingUrl: string;
  demoUrl: string;
  pitch: string;
  email: string;
}

export function SubmitForm({
  categories,
  locale = "en",
  paymentLinks = {},
}: {
  categories: Array<{ slug: string; name: string }>;
  locale?: Locale;
  paymentLinks?: Record<string, string | null>;
}) {
  const zh = locale === "zh";
  const p = localePrefix(locale);
  const [tier, setTier] = useState<SubmitTier>("free");
  const [formToken, setFormToken] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<ActionErrorCode | null>(null);
  const [backlinkGate, setBacklinkGate] = useState<{
    message: string;
    detail?: string;
    brief: SubmittedBrief;
    payload: FreeSubmissionPayload;
  } | null>(null);
  const [pending, setPending] = useState(false);
  const [otoPending, setOtoPending] = useState<PlanId | null>(null);
  const [checkoutFallback, setCheckoutFallback] = useState<
    Extract<CheckoutFlowResult, { status: "fallback-mailto" }> | null
  >(null);
  const [done, setDone] = useState<{
    fallback?: boolean;
    mailto?: string;
    summaryText?: string;
    brief: SubmittedBrief;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/form-token", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { token?: string } | null) => {
        if (!cancelled && data?.token) setFormToken(data.token);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const tierOptions: Array<{
    id: SubmitTier;
    badge: string;
    title: string;
    price: string;
    anchor?: string;
    sub: string;
    points: string[];
    featured?: boolean;
  }> = [
    {
      id: "free",
      badge: zh ? "免费 · 需首页回链" : "Free · Backlink-Gated",
      title: zh ? "免费收录" : "Free Listing",
      price: "$0",
      sub: zh ? "需挂 Dofollow 徽章/链接" : "Requires homepage badge",
      points: zh
        ? ["提交前需在官网首页添加 FrameStack Dofollow 链接/徽章", "按周批次人工核验 · 基础英文档案", "rel=\"nofollow ugc\" 外链 · 含展示广告"]
        : ["Requires dofollow 'Listed on FrameStack' link/badge on homepage", "Batch editorial review · Basic English card", "rel=\"nofollow ugc\" link · Ad-supported page"],
    },
    {
      id: "instant-skip",
      badge: zh ? "$9 · 5 分钟插队" : "$9 · Skip Queue",
      title: zh ? "Instant Skip-Queue" : "Instant Skip-Queue",
      price: "$9",
      anchor: "$19",
      sub: zh ? "一次性插队" : "One-time skip",
      points: zh
        ? ["5 分钟极速上线（跳过按月队列）", "1 条永久 dofollow 外链 (rel=\"noopener\")", "IndexNow 搜索引擎秒推（标准英文卡）"]
        : ["<5 min live publish (skip monthly queue)", "1 permanent dofollow link (rel=\"noopener\")", "Instant IndexNow ping (standard EN card)"],
    },
    {
      id: "launch-geo-pack",
      badge: zh ? "推荐 · 5 分钟上线" : "Most Popular · <5 min",
      title: zh ? "Launch & GEO 包" : "Launch & GEO Pack",
      price: "$49",
      anchor: "$79",
      sub: zh ? "一次性买断" : "One-time payment",
      points: zh
        ? ["5 分钟极速上线 + 永久 Dofollow", "永久零广告主页 + 双语富媒体页", "优先同步 llms.txt 与 framestack-mcp"]
        : ["<5 min publish + Permanent Dofollow", "Ad-Free forever + EN/ZH rich card", "Priority llms.txt & framestack-mcp GEO"],
      featured: true,
    },
    {
      id: "launch-surge-bundle",
      badge: zh ? "省 $137 · 霸屏全案" : "Save $137 · Full Surge",
      title: zh ? "Launch Surge 全案" : "Launch Surge Bundle",
      price: "$299",
      anchor: "$436",
      sub: zh ? "含 30 天全站精选" : "Launch + 30d Sponsors",
      points: zh
        ? ["含完整 Launch & GEO 包 ($49)", "30 天首页轮播精选 + 分类独占赞助", "加赠 7 天全站顶部公告栏 ($99 价值)"]
        : ["Full Launch & GEO Pack ($49 value)", "30d Featured Carousel + Category Hub", "Bonus 7d Top Ribbon ($99 value)"],
    },
  ];

  async function triggerOneClickCheckout(sku: PlanId, brief: SubmittedBrief, oto: boolean) {
    setOtoPending(sku);
    setCheckoutFallback(null);
    track("submit_checkout_trigger", { sku, oto, locale });

    const res = await startPreparedCheckout(
      {
        sku,
        oto,
        locale,
        submissionId: brief.submissionId,
        toolName: brief.name,
        website: brief.website,
        pricingUrl: brief.pricingUrl || undefined,
        category: brief.category,
        targetHub: brief.category,
        email: brief.email,
        demoUrl: brief.demoUrl || undefined,
        tagline: brief.pitch,
      },
      paymentLinks,
    );

    setOtoPending(null);

    if (res.status === "redirecting" || res.status === "fallback-link") {
      window.location.assign(res.url);
      return;
    }

    setCheckoutFallback(res);
  }

  async function runFreeSubmission(payload: FreeSubmissionPayload, brief: SubmittedBrief) {
    setPending(true);
    setError(null);
    setErrorCode(null);
    setBacklinkGate(null);
    const result = await applyForListing({
      ...payload,
      formToken: formToken || payload.formToken,
    });
    setPending(false);
    if (!result.ok) {
      if (result.code === "BACKLINK_REQUIRED") {
        setBacklinkGate({
          message: result.error,
          detail: result.detail,
          brief,
          payload,
        });
        track("submit_backlink_gate_hit", { locale });
        return;
      }
      setError(result.error);
      setErrorCode(result.code ?? null);
      return;
    }

    const enrichedBrief: SubmittedBrief = { ...brief, submissionId: result.id };

    if (result.stored === "mailto-fallback") {
      const lines = [
        `Tool: ${payload.name}`,
        `Website: ${payload.website}`,
        `Hub: ${payload.category}`,
        payload.pricingUrl ? `Pricing URL: ${payload.pricingUrl}` : null,
        payload.demoUrl ? `Demo URL: ${payload.demoUrl}` : null,
        payload.controlSurface?.length ? `Control surface: ${payload.controlSurface.join(", ")}` : null,
        payload.exports?.length ? `Exports: ${payload.exports.join(", ")}` : null,
        payload.hosting?.length ? `Hosting: ${payload.hosting.join(", ")}` : null,
        payload.pricingModel ? `Pricing model: ${payload.pricingModel}` : null,
        `Free tier: ${payload.freeTier}`,
        `Contact email: ${payload.email}`,
        "",
        `Pitch: ${payload.pitch}`,
      ].filter((line): line is string => line !== null);
      const body = lines.join("\n");
      const subject = zh ? `FrameStack 工具收录提交：${payload.name}` : `FrameStack listing submission: ${payload.name}`;
      const mailto = `mailto:${siteConfig.operator.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      setDone({ fallback: true, mailto, summaryText: body, brief: enrichedBrief });
      return;
    }

    setDone({ fallback: false, brief: enrichedBrief });
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setErrorCode(null);
    setBacklinkGate(null);
    setCheckoutFallback(null);
    const form = new FormData(event.currentTarget);
    const payload: FreeSubmissionPayload = {
      name: String(form.get("name") ?? "").trim(),
      website: String(form.get("website") ?? "").trim(),
      category: String(form.get("category") ?? "").trim(),
      pricingUrl: String(form.get("pricingUrl") ?? "").trim(),
      demoUrl: String(form.get("demoUrl") ?? "").trim(),
      controlSurface: form.getAll("controlSurface").map(String),
      exports: form.getAll("exports").map(String),
      hosting: form.getAll("hosting").map(String),
      pricingModel: String(form.get("pricingModel") ?? ""),
      freeTier: String(form.get("freeTier") ?? "unknown"),
      pitch: String(form.get("pitch") ?? "").trim(),
      email: String(form.get("email") ?? "").trim(),
      tier: "free",
      companyFax: String(form.get("companyFax") ?? ""),
      formToken,
    };

    const brief: SubmittedBrief = {
      name: payload.name,
      website: payload.website,
      category: payload.category,
      pricingUrl: payload.pricingUrl ?? "",
      demoUrl: payload.demoUrl ?? "",
      pitch: payload.pitch,
      email: payload.email,
    };

    // Paid tier selected -> invoke /api/orders/prepare -> /api/checkout directly!
    if (tier !== "free") {
      if (payload.name.length < 2) {
        setError(zh ? "请填写工具名称。" : "Enter the tool name.");
        return;
      }
      if (!/^https?:\/\//i.test(payload.website)) {
        setError(zh ? "请输入以 https:// 开头的官网链接。" : "Enter a website starting with https://.");
        return;
      }
      if (!payload.category) {
        setError(zh ? "请选择所属分类。" : "Choose a category hub.");
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
        setError(zh ? "请输入有效的联系邮箱。" : "Enter a valid contact email.");
        return;
      }
      if (payload.pitch.length < 12) {
        setError(zh ? "请用一句话简要介绍你的工具能力。" : "Pitch should be at least a short sentence.");
        return;
      }
      setPending(true);
      await triggerOneClickCheckout(tier, brief, false);
      setPending(false);
      return;
    }

    // Free tier -> backlink-gated Server Action with anti-bot shields
    await runFreeSubmission(payload, brief);
  }

  // Post-submit screen (BOTH stored & mailto-fallback show the 1-Click OTO Funnel with zero re-typing!)
  if (done) {
    const { brief } = done;
    return (
      <div className="flex flex-col gap-6" role="status">
        {done.fallback && done.mailto && done.summaryText ? (
          <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6">
            <h2 className="font-heading text-2xl">
              {zh ? "免费申请已校验 — 可直发邮件，或直接一键极速上线" : "Listing details verified — email free queue, or go live in <5 min"}
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {zh
                ? `若选择免费排队，请点击下方按钮发送至 ${siteConfig.operator.email}；或者直接点击下方限时特惠一键极速上线（无需重填任何信息）。`
                : `For the free batch queue, click below to dispatch to ${siteConfig.operator.email} — or skip the queue right now with our one-click founder OTO below (zero re-typing).`}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <a href={done.mailto} className="btn-secondary rounded-full px-5 text-sm">
                <Mail className="size-4" aria-hidden />
                {zh ? `免费排队：发送至 ${siteConfig.operator.email}` : `Send free queue email (${siteConfig.operator.email})`}
              </a>
              <CopyButton
                text={done.summaryText}
                label={zh ? "复制申请内容" : "Copy submission"}
                copiedLabel={zh ? "已复制" : "Copied"}
                className="rounded-full"
              />
            </div>
            <details className="rounded-xl border border-border/60 bg-background/60 p-3 text-xs">
              <summary className="cursor-pointer font-mono text-muted-foreground">
                {zh ? "查看已整理好的提交内容" : "Preview formatted submission"}
              </summary>
              <pre className="mt-2 overflow-x-auto font-mono text-xs text-foreground/85">{done.summaryText}</pre>
            </details>
          </div>
        ) : (
          <div className="flex flex-col gap-2 rounded-2xl border border-info-verified/40 bg-info-verified/10 p-6">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-info-verified">
              {zh ? "✓ 免费申请已进入队列" : "✓ Free submission received"}
            </p>
            <h2 className="font-heading text-2xl text-foreground">
              {zh ? `已收到 ${brief.name} 的收录申请` : `${brief.name} is in the review queue`}
            </h2>
            <p className="text-sm text-muted-foreground">
              {zh
                ? "免费队列按月批量审核并使用 rel=\"nofollow ugc\"。你的工具资料已预填好，可在下方一键跳过等待："
                : "Free listings are reviewed in monthly batches with rel=\"nofollow ugc\". Your details are already loaded below for instant 1-click upgrade:"}
            </p>
          </div>
        )}

        {/* High-Converting 1-Click Post-Submit OTO Screen (Zero re-typing!) */}
        <section
          aria-label={zh ? "限时一键极速上线特惠" : "One-time post-submit instant launch offer"}
          className="flex flex-col gap-5 rounded-3xl border border-primary/60 bg-[linear-gradient(180deg,hsl(36_28%_13%),hsl(30_21%_11%))] p-6 shadow-[0_22px_56px_-30px_hsl(40_79%_35%)] sm:p-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/50 bg-primary/15 px-3 py-1 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-primary">
              <Sparkles className="size-3.5" aria-hidden />
              {zh ? "提交后专属限时特惠 · 无需重填表单" : "Post-Submit Founder OTO · Zero Re-Typing"}
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-xs text-info-verified">
              <ShieldCheck className="size-3.5" aria-hidden />
              {zh ? "不符合准入 100% 全额退款" : "100% refund if ineligible"}
            </span>
          </div>

          <div className="space-y-1.5">
            <h3 className="font-heading text-2xl font-semibold text-foreground sm:text-3xl">
              {zh
                ? `跳过 2–3 周等待：让 ${brief.name} 在 5 分钟内上线`
                : `Skip the 2–3 week queue: publish ${brief.name} in <5 min`}
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {zh
                ? `所有已填信息（${brief.website} · ${brief.email}）将自动直传 Stripe 结账，即刻解锁永久 dofollow 与永久无广告主页。`
                : `Your submitted details (${brief.website} · ${brief.email}) pass straight to Stripe Checkout — zero forms to fill again.`}
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {/* Primary OTO: $39 Instant Launch & GEO Pack (save $10) */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-primary bg-card p-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-primary">
                    {zh ? "推荐 · 立省 $10" : "Best Value · Save $10"}
                  </span>
                  <span className="rounded-full bg-info-verified/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-info-verified">
                    {zh ? "限时 $39" : "OTO $39"}
                  </span>
                </div>
                <h4 className="font-heading text-xl font-semibold text-foreground">
                  {zh ? "Instant Launch & GEO 增长包" : "Instant Launch & GEO Pack"}
                </h4>
                <div className="flex items-baseline gap-2">
                  <span className="font-heading text-3xl font-semibold text-foreground">$39</span>
                  <span className="font-mono text-sm text-muted-foreground line-through">$49</span>
                  <span className="text-xs text-muted-foreground">{zh ? "一次性" : "one-time"}</span>
                </div>
                <ul className="space-y-1.5 text-xs leading-relaxed text-foreground/90">
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-info-verified" aria-hidden />
                    <span>{zh ? "5 分钟自动化上线 + 永久 dofollow 外链" : "<5 min automated publish + permanent dofollow link"}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-info-verified" aria-hidden />
                    <span>{zh ? "永久无广告主页 + 中英双语富媒体详情页（含 MCP 块）" : "Ad-Free forever + bilingual EN/ZH rich card & MCP block"}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-info-verified" aria-hidden />
                    <span>{zh ? "优先同步 llms.txt、framestack-mcp 与 IndexNow 秒推" : "Priority llms.txt, framestack-mcp & IndexNow ping"}</span>
                  </li>
                </ul>
              </div>
              <button
                type="button"
                disabled={otoPending !== null}
                onClick={() => triggerOneClickCheckout("launch-geo-pack", brief, true)}
                className="btn-primary w-full rounded-full text-sm disabled:opacity-60"
              >
                {otoPending === "launch-geo-pack" ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden />
                    {zh ? "正在跳转 Stripe…" : "Opening Stripe…"}
                  </>
                ) : (
                  <>
                    <Zap className="size-4" aria-hidden />
                    {zh ? "一键升级 Launch & GEO ($39)" : "1-Click Upgrade — $39 (Save $10)"}
                  </>
                )}
              </button>
            </div>

            {/* Impulse Downsell OTO: $9 Instant Skip-Queue & Permanent Dofollow */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border/80 bg-background/60 p-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-primary">
                    {zh ? "超低门槛 · 5 分钟上线" : "Impulse Skip · <5 min Live"}
                  </span>
                  <span className="rounded-full border border-primary/40 bg-primary/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-primary">
                    {zh ? "仅 $9" : "Only $9"}
                  </span>
                </div>
                <h4 className="font-heading text-xl font-semibold text-foreground">
                  {zh ? "Instant Skip-Queue + Dofollow" : "Instant Skip-Queue & Dofollow"}
                </h4>
                <div className="flex items-baseline gap-2">
                  <span className="font-heading text-3xl font-semibold text-foreground">$9</span>
                  <span className="font-mono text-sm text-muted-foreground line-through">$19</span>
                  <span className="text-xs text-muted-foreground">{zh ? "一次性" : "one-time"}</span>
                </div>
                <ul className="space-y-1.5 text-xs leading-relaxed text-foreground/90">
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-info-verified" aria-hidden />
                    <span>{zh ? "5 分钟自动化上线（告别 2–3 周等待）" : "<5 min automated publish (skip 2–3 week queue)"}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-info-verified" aria-hidden />
                    <span>{zh ? "1 条永久 dofollow 外链（替换 nofollow ugc）" : "1 permanent dofollow backlink (replaces nofollow ugc)"}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-info-verified" aria-hidden />
                    <span>{zh ? "标准英文核验卡片 + IndexNow 秒推" : "Standard verified EN card + instant IndexNow ping"}</span>
                  </li>
                </ul>
              </div>
              <button
                type="button"
                disabled={otoPending !== null}
                onClick={() => triggerOneClickCheckout("instant-skip", brief, false)}
                className="btn-secondary w-full rounded-full border-primary/45 text-sm hover:border-primary disabled:opacity-60"
              >
                {otoPending === "instant-skip" ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden />
                    {zh ? "正在跳转 Stripe…" : "Opening Stripe…"}
                  </>
                ) : (
                  <>
                    {zh ? "一键 $9 插队上线 + 永久 Dofollow" : "1-Click Skip Queue & Dofollow — $9"}
                    <ArrowRight className="size-4" aria-hidden />
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/60 bg-background/40 px-4 py-3 text-xs">
            <span className="text-muted-foreground">
              {zh
                ? "想要永久零广告主页（无展示广告/无竞品赞助）？限时 $19 解锁 Express Dofollow + Ad-Free："
                : "Want permanent Ad-Free too (zero display ads or rival sponsors)? Unlock Express Dofollow & Ad-Free for $19:"}
            </span>
            <button
              type="button"
              disabled={otoPending !== null}
              onClick={() => triggerOneClickCheckout("express-dofollow", brief, true)}
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-primary/50 bg-primary/10 px-3 py-1.5 font-mono text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground disabled:opacity-60"
            >
              {otoPending === "express-dofollow"
                ? zh
                  ? "正在跳转…"
                  : "Opening…"
                : zh
                  ? "一键 $19 升级无广告"
                  : "Upgrade Ad-Free — $19 →"}
            </button>
          </div>

          {checkoutFallback ? (
            <div className="flex flex-col gap-3 rounded-2xl border border-primary/45 bg-card p-4 text-xs">
              <p className="font-semibold text-foreground">
                {zh ? "订单信息已准备好 — 点击发送邮件立即锁定特惠价" : "OTO brief ready — click to lock your discounted rate via direct desk"}
              </p>
              <div className="flex flex-wrap gap-2">
                <a href={checkoutFallback.mailto} className="btn-primary min-h-9 rounded-full px-4 text-xs">
                  <Mail className="size-3.5" aria-hidden />
                  {zh ? "发送特惠订单邮件" : "Send OTO Order Email"}
                  <ExternalLink className="size-3.5" aria-hidden />
                </a>
                <CopyButton
                  text={checkoutFallback.summary}
                  label={zh ? "复制订单详情" : "Copy order details"}
                  copiedLabel={zh ? "已复制" : "Copied"}
                  className="rounded-full"
                />
              </div>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/50 pt-3 text-xs text-muted-foreground">
            <span>{zh ? "只想保持免费队列？" : "Prefer to stay in the free monthly queue?"}</span>
            <a href={`${p}/badge`} className="font-mono text-primary underline underline-offset-4">
              {zh ? "挂载免费核验徽章进入周审队列 →" : "Embed our free badge for weekly queue →"}
            </a>
          </div>
        </section>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="relative flex flex-col gap-6">
      {/* Anti-bot honeypot field — off-screen and unreachable via keyboard */}
      <input
        type="text"
        name="companyFax"
        defaultValue=""
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="pointer-events-none absolute -left-[9999px] h-0 w-0 opacity-0"
      />
      {/* Interactive 4-Tier Selector */}
      <fieldset id="tiers" className="flex scroll-mt-24 flex-col gap-3">
        <legend className="text-sm font-semibold text-foreground">
          {zh ? "1. 选择发布方式（随时可切换）" : "1. Choose your launch speed"}
        </legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {tierOptions.map((opt) => {
            const active = tier === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setTier(opt.id);
                  setCheckoutFallback(null);
                }}
                className={cn(
                  "flex flex-col justify-between gap-3 rounded-2xl border p-4 text-start transition-all",
                  active
                    ? "border-primary bg-card shadow-[0_14px_34px_-22px_hsl(40_79%_35%)] ring-1 ring-primary/60"
                    : "border-border/70 bg-surface-1/70 hover:border-primary/50",
                )}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider",
                        opt.featured || active
                          ? "bg-primary/15 text-primary"
                          : "bg-surface-2 text-muted-foreground",
                      )}
                    >
                      {opt.badge}
                    </span>
                    <span
                      aria-hidden
                      className={cn(
                        "grid size-4 place-items-center rounded-full border",
                        active ? "border-primary bg-primary text-primary-foreground" : "border-border",
                      )}
                    >
                      {active ? <Check className="size-3" /> : null}
                    </span>
                  </div>
                  <p className="font-heading text-lg font-semibold text-foreground">{opt.title}</p>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-heading text-2xl font-semibold text-foreground">{opt.price}</span>
                    {opt.anchor ? (
                      <span className="font-mono text-xs text-muted-foreground line-through">{opt.anchor}</span>
                    ) : null}
                    <span className="font-mono text-[11px] text-muted-foreground">{opt.sub}</span>
                  </div>
                </div>
                <ul className="space-y-1 text-xs text-muted-foreground">
                  {opt.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-1.5">
                      <Check className="mt-0.5 size-3 shrink-0 text-info-verified" aria-hidden />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Backlink-Gated Free Notice & Copyable HTML Snippets (shown before submit on Free tier) */}
      {tier === "free" ? (
        <section
          aria-label={zh ? "免费队列回链要求" : "Free queue backlink requirement"}
          className="flex flex-col gap-3 rounded-2xl border border-primary/35 bg-surface-1/85 p-4 text-xs sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-primary">
              <Link2 className="size-3.5" aria-hidden />
              {zh ? "免费队列反垃圾校验 · 提交前请添加首页回链" : "Backlink-Gated Free Queue · Add Homepage Link Before Submit"}
            </p>
            <button
              type="button"
              onClick={() => setTier("instant-skip")}
              className="font-mono text-xs font-semibold text-primary underline underline-offset-4 hover:text-foreground"
            >
              {zh ? "不想挂徽章？改用 $9 5 分钟直通 →" : "Skip the badge — $9 Instant Skip-Queue →"}
            </button>
          </div>
          <p className="leading-relaxed text-muted-foreground">
            {zh
              ? "为拦截自动化垃圾站点，免费队列会在提交时自动核验你的官网首页是否包含指向 https://framestack.tools 的 dofollow 链接（不可含 rel=\"nofollow\"）。复制下方任一代码粘贴至官网页脚即可："
              : "To keep AI wrapper spam bots out, the $0 free queue automatically checks your homepage for a dofollow link to https://framestack.tools (no rel=\"nofollow\"). Paste either snippet below into your site footer:"}
          </p>
          <div className="grid gap-3 md:grid-cols-2">
            <div className="flex flex-col gap-2 rounded-xl border border-border/70 bg-background/70 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold text-foreground/90">
                  {zh ? "选项 A · 纯文字链接 HTML" : "Option A · Text Link HTML"}
                </span>
                <CopyButton
                  text={BACKLINK_TEXT_HTML}
                  label={zh ? "复制 HTML" : "Copy HTML"}
                  copiedLabel={zh ? "已复制" : "Copied"}
                  className="rounded-full"
                />
              </div>
              <pre className="overflow-x-auto rounded-lg bg-surface-1 px-2.5 py-2 font-mono text-[11px] text-foreground/85">
                {BACKLINK_TEXT_HTML}
              </pre>
            </div>
            <div className="flex flex-col gap-2 rounded-xl border border-border/70 bg-background/70 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold text-foreground/90">
                  {zh ? "选项 B · 暗色 SVG 徽章 HTML" : "Option B · Dark SVG Badge HTML"}
                </span>
                <CopyButton
                  text={BACKLINK_BADGE_HTML}
                  label={zh ? "复制徽章 HTML" : "Copy Badge HTML"}
                  copiedLabel={zh ? "已复制" : "Copied"}
                  className="rounded-full"
                />
              </div>
              <pre className="overflow-x-auto rounded-lg bg-surface-1 px-2.5 py-2 font-mono text-[11px] text-foreground/85">
                {BACKLINK_BADGE_HTML}
              </pre>
            </div>
          </div>
        </section>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="tool-name">{zh ? "工具名称" : "Tool name"}</Label>
          <Input id="tool-name" name="name" required minLength={2} maxLength={80} placeholder="Northlight" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="tool-url">{zh ? "官网" : "Website"}</Label>
          <Input id="tool-url" name="website" type="url" required placeholder="https://" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="category">{zh ? "分类" : "Category"}</Label>
          <select id="category" name="category" required defaultValue="" className={fieldClass}>
            <option value="" disabled>
              {zh ? "选择分类" : "Choose a hub"}
            </option>
            {categories.map((category) => (
              <option key={category.slug} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="contact">{zh ? "联系邮箱" : "Contact email"}</Label>
          <Input id="contact" name="email" type="email" required maxLength={200} autoComplete="email" spellCheck={false} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="pricing-url">{zh ? "价格页链接" : "Pricing page URL"}</Label>
          <Input id="pricing-url" name="pricingUrl" type="url" placeholder="https://" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="demo-url">{zh ? "官方演示（YouTube/Vimeo 链接）" : "Official demo (YouTube/Vimeo URL)"}</Label>
          <Input id="demo-url" name="demoUrl" type="url" placeholder="https://www.youtube.com/watch?v=" />
        </div>
      </div>

      {(["control", "export", "hosting"] as const).map((key) => {
        const facet = { values: facetValues[key] };
        const name = key === "control" ? "controlSurface" : key === "export" ? "exports" : "hosting";
        const legend =
          key === "control"
            ? zh
              ? "控制方式"
              : "Control surface (how an agent or user drives it)"
            : key === "export"
              ? zh
                ? "导出格式"
                : "Export formats"
              : zh
                ? "部署方式"
                : "Hosting";
        return (
          <fieldset key={key} className="flex flex-col gap-2">
            <legend className="mb-1 text-sm font-medium">{legend}</legend>
            <div className="flex flex-wrap gap-2">
              {facet.values.map((v) => (
                <label key={v} className="flex items-center gap-1.5 rounded-sm border border-border px-2 py-1 font-mono text-xs">
                  <input type="checkbox" name={name} value={v} />
                  {vl(v, locale)}
                </label>
              ))}
            </div>
          </fieldset>
        );
      })}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="pricing-model">{zh ? "计费方式" : "Pricing model"}</Label>
          <select id="pricing-model" name="pricingModel" defaultValue="" className={fieldClass}>
            <option value="">{zh ? "不确定" : "Not sure"}</option>
            {facetValues.pricing.map((v) => (
              <option key={v} value={v}>{vl(v, locale)}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="free-tier">{zh ? "官网是否提供免费档？" : "Free tier on your pricing page?"}</Label>
          <select id="free-tier" name="freeTier" defaultValue="unknown" className={fieldClass}>
            <option value="yes">{zh ? "是" : "Yes"}</option>
            <option value="no">{zh ? "否" : "No"}</option>
            <option value="unknown">{zh ? "不确定" : "Not sure"}</option>
          </select>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="pitch">{zh ? "简短介绍" : "Short pitch"}</Label>
        <Textarea
          id="pitch"
          name="pitch"
          required
          minLength={12}
          maxLength={500}
          placeholder={zh ? "说明 Agent 能执行的剪辑操作，并附上官网证据页面。" : "What the agent can do with it (cut, caption, reframe…), and the official page that says so."}
        />
      </div>

      <p className="text-sm text-muted-foreground">
        {zh ? "勾选的属性将根据官网原文逐项审核，确认后才标记为已核验。" : "Every attribute you select is checked against official pages before it appears as verified."}
      </p>

      {backlinkGate ? (
        <section
          role="alert"
          aria-label={zh ? "免费队列需要首页回链或一键跳过" : "Backlink required for free queue"}
          className="flex flex-col gap-4 rounded-2xl border border-primary/60 bg-[linear-gradient(180deg,hsl(36_28%_13%),hsl(30_21%_11%))] p-5 text-sm shadow-[0_18px_46px_-28px_hsl(40_79%_35%)]"
        >
          <div className="space-y-1">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-primary">
              {zh ? "未检测到官网 Dofollow 回链" : "Homepage Dofollow Link Not Detected"}
            </p>
            <p className="font-medium text-foreground">{backlinkGate.message}</p>
            {backlinkGate.detail ? (
              <p className="font-mono text-xs text-muted-foreground">{backlinkGate.detail}</p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <CopyButton
              text={BACKLINK_BADGE_HTML}
              label={zh ? "复制徽章 HTML" : "Copy Badge HTML"}
              copiedLabel={zh ? "已复制" : "Copied"}
              className="rounded-full"
            />
            <CopyButton
              text={BACKLINK_TEXT_HTML}
              label={zh ? "复制纯文字链接" : "Copy Text Link"}
              copiedLabel={zh ? "已复制" : "Copied"}
              className="rounded-full"
            />
            <button
              type="button"
              disabled={pending}
              onClick={() => runFreeSubmission(backlinkGate.payload, backlinkGate.brief)}
              className="btn-secondary min-h-9 rounded-full px-4 text-xs disabled:opacity-60"
            >
              <RefreshCw className={cn("size-3.5", pending && "animate-spin")} aria-hidden />
              {zh ? "重新核验免费提交" : "Retry Free Verification"}
            </button>
          </div>

          <div className="grid gap-2.5 border-t border-border/60 pt-3.5 sm:grid-cols-2">
            <button
              type="button"
              disabled={otoPending !== null}
              onClick={() => triggerOneClickCheckout("instant-skip", backlinkGate.brief, false)}
              className="btn-primary min-h-11 w-full rounded-full px-4 text-xs font-semibold disabled:opacity-60"
            >
              {otoPending === "instant-skip" ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" aria-hidden />
                  {zh ? "正在跳转 Stripe…" : "Opening Stripe…"}
                </>
              ) : (
                <>
                  <Zap className="size-3.5 shrink-0" aria-hidden />
                  <span>
                    {zh
                      ? "跳过徽章 — 5 分钟极速上线 + 永久 Dofollow ($9)"
                      : "Skip badge — Go live in <5 min + Permanent Dofollow ($9)"}
                  </span>
                </>
              )}
            </button>
            <button
              type="button"
              disabled={otoPending !== null}
              onClick={() => triggerOneClickCheckout("launch-geo-pack", backlinkGate.brief, false)}
              className="btn-secondary min-h-11 w-full rounded-full border-primary/55 px-4 text-xs font-semibold hover:border-primary disabled:opacity-60"
            >
              {otoPending === "launch-geo-pack" ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" aria-hidden />
                  {zh ? "正在跳转 Stripe…" : "Opening Stripe…"}
                </>
              ) : (
                <>
                  <Sparkles className="size-3.5 shrink-0 text-primary" aria-hidden />
                  <span>
                    {zh
                      ? "22 语种 GEO + MCP + 永久无广告增长包 ($49)"
                      : "22-Language GEO + MCP + Ad-Free Launch Pack ($49)"}
                  </span>
                </>
              )}
            </button>
          </div>
        </section>
      ) : null}

      {error ? (
        <div className="flex flex-col gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive" role="alert">
          <p>{error}</p>
          {errorCode === "RATE_LIMITED" ? (
            <div className="flex flex-wrap items-center gap-3 pt-1 font-mono text-xs">
              <button
                type="button"
                onClick={() => {
                  setTier("instant-skip");
                  setError(null);
                  setErrorCode(null);
                }}
                className="text-primary underline underline-offset-4"
              >
                {zh ? "改用 $9 5 分钟直通 →" : "Use $9 Instant Skip-Queue →"}
              </button>
              <a href={`${p}/sponsor#agency-5-pack`} className="text-primary underline underline-offset-4">
                {zh ? "查看 $179 工作室 5 席包 →" : "See $179 Agency 5-Pack →"}
              </a>
            </div>
          ) : null}
        </div>
      ) : null}

      {checkoutFallback ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-primary/45 bg-card p-4 text-xs" role="status">
          <p className="font-semibold text-foreground">
            {zh ? "订单信息已整理好 — 点击发送邮件立即获取结账链接" : "Order brief ready — click below to dispatch and receive your direct checkout link"}
          </p>
          <div className="flex flex-wrap gap-2">
            <a href={checkoutFallback.mailto} className="btn-primary min-h-9 rounded-full px-4 text-xs">
              <Mail className="size-3.5" aria-hidden />
              {zh ? "发送订单预约邮件" : "Send Order Brief"}
              <ExternalLink className="size-3.5" aria-hidden />
            </a>
            <CopyButton
              text={checkoutFallback.summary}
              label={zh ? "复制订单详情" : "Copy brief"}
              copiedLabel={zh ? "已复制" : "Copied"}
              className="rounded-full"
            />
          </div>
        </div>
      ) : null}

      <Button type="submit" disabled={pending} aria-describedby="apply-disabled-reason" className="h-11 rounded-full text-sm font-semibold">
        {pending ? (
          <>
            <Loader2 className="me-2 size-4 animate-spin" aria-hidden />
            {tier === "free"
              ? zh
                ? "正在保存…"
                : "Saving application…"
              : zh
                ? "正在准备 Stripe 安全结账…"
                : "Preparing Stripe Checkout…"}
          </>
        ) : tier === "free" ? (
          zh ? "免费提交收录" : "Submit a listing"
        ) : tier === "instant-skip" ? (
          zh ? "继续 Stripe 结账 — 5 分钟插队上线 ($9)" : "Continue to Stripe Checkout — Instant Skip-Queue ($9)"
        ) : tier === "launch-geo-pack" ? (
          zh ? "继续 Stripe 结账 — Launch & GEO ($49)" : "Continue to Stripe Checkout — Launch Pack ($49)"
        ) : (
          zh ? "继续 Stripe 结账 — Launch Surge ($299)" : "Continue to Stripe Checkout — Launch Surge ($299)"
        )}
      </Button>

      <p id="apply-disabled-reason" className="text-sm text-muted-foreground">
        {zh ? "必填：工具名称、官网、分类、联系邮箱和简介。" : "Required: tool name, website, hub, contact email, and pitch."}
      </p>
    </form>
  );
}
