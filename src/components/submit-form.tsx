"use client";

import { track } from "@vercel/analytics";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Link2,
  Loader2,
  Mail,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { applyForListing, type ActionErrorCode } from "@/app/actions/submissions";
import { CopyButton } from "@/components/copy-button";
import { ToolLogoPad } from "@/components/hotlink-image";
import { siteConfig } from "@/config/site";
import facetValues from "@/data/facet-values.json";
import { localePrefix } from "@/i18n/config";
import { vl } from "@/lib/labels";
import { DUR_MICRO, SPRING_TACTILE } from "@/lib/motion-tokens";
import {
  OFFER_BENEFITS,
  PLAN_ENTITLEMENTS,
  buildCheckoutHref,
  computeTierDelta,
  extractCleanHost,
  isZhLocale,
  type OfferTierKey,
} from "@/lib/offer-matrix";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

const inputClass =
  "flex h-11 w-full min-w-0 rounded-xl border border-[#0F1115]/14 bg-[#FAF9F6] px-3.5 text-[14.5px] font-medium text-[#0F1115] placeholder:text-[#8E939E] transition-all focus-visible:border-[#0F1115] focus-visible:bg-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[#FF3D1F]/20";

const BACKLINK_TEXT_HTML =
  '<a href="https://framestack.tools" target="_blank" rel="noopener">Listed on FrameStack</a>';
const BACKLINK_BADGE_HTML =
  '<a href="https://framestack.tools" target="_blank" rel="noopener"><img src="https://framestack.tools/badges/listed-on-framestack-dark.svg" alt="Listed on FrameStack" width="180" height="48" /></a>';

type FreeSubmissionPayload = Parameters<typeof applyForListing>[0];
type SubmitTier = "launch-geo-pack" | "instant-skip" | "free";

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

const DIFF_IDS = [
  "auto-publish",
  "dofollow-link",
  "ad-free",
  "no-rival-ads",
  "multilingual",
  "rich-media",
  "geo-sync",
  "compare-inclusion",
] as const;

export function SubmitForm({
  categories,
  locale = "en",
  paymentLinks: _paymentLinks = {},
  studio = false,
}: {
  categories: Array<{ slug: string; name: string }>;
  locale?: Locale;
  paymentLinks?: Record<string, string | null>;
  studio?: boolean;
}) {
  void _paymentLinks;
  const zh = isZhLocale(locale);
  const p = localePrefix(locale);
  const reduced = useReducedMotion();

  const [tier, setTier] = useState<SubmitTier>("launch-geo-pack");
  const [prevTier, setPrevTier] = useState<OfferTierKey | null>(null);
  const [website, setWebsite] = useState("");
  const [toolName, setToolName] = useState("");
  const [email, setEmail] = useState("");
  const [category, setCategory] = useState("");
  const [showOptional, setShowOptional] = useState(false);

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

  const cleanHost = extractCleanHost(website);
  const delta = useMemo(() => computeTierDelta(tier, prevTier), [tier, prevTier]);
  const unlockedSet = useMemo(() => new Set(delta.unlocked), [delta.unlocked]);

  function switchTier(next: SubmitTier) {
    if (next === tier) return;
    setPrevTier(tier);
    setTier(next);
    setError(null);
    setBacklinkGate(null);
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
        `Contact email: ${payload.email}`,
        payload.pitch ? `\nPitch: ${payload.pitch}` : null,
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

    const form = new FormData(event.currentTarget);
    const rawUrl = website.trim();
    const normalizedUrl = rawUrl && !/^https?:\/\//i.test(rawUrl) ? `https://${rawUrl}` : rawUrl;
    const pitchVal = String(form.get("pitch") ?? "").trim();

    if (toolName.trim().length < 2) {
      setError(zh ? "请填写工具名称。" : "Enter the tool name.");
      return;
    }
    if (!/^https?:\/\/[^/\s]+\.[^/\s]+/i.test(normalizedUrl)) {
      setError(zh ? "请输入有效的官网链接（例如 https://yourtool.ai）。" : "Enter a valid website URL (e.g. https://yourtool.ai).");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(zh ? "请输入有效的工作邮箱。" : "Enter a valid work email.");
      return;
    }

    // Paid tiers ($49 / $9) route straight to full-screen luxury /checkout!
    if (tier !== "free") {
      track("submit_route_to_checkout", { plan: tier, locale });
      window.location.assign(
        buildCheckoutHref(p, {
          plan: tier,
          name: toolName.trim(),
          url: normalizedUrl,
          email: email.trim(),
          hub: category || undefined,
        }),
      );
      return;
    }

    if (!category) {
      setError(zh ? "免费队列请选择一个所属分类。" : "Choose a category hub for the free queue.");
      return;
    }

    const fallbackPitch =
      pitchVal.length >= 12
        ? pitchVal
        : `${toolName.trim()} (${normalizedUrl}) submitted for FrameStack review.`;

    const payload: FreeSubmissionPayload = {
      name: toolName.trim(),
      website: normalizedUrl,
      category,
      pricingUrl: String(form.get("pricingUrl") ?? "").trim(),
      demoUrl: String(form.get("demoUrl") ?? "").trim(),
      controlSurface: form.getAll("controlSurface").map(String),
      exports: form.getAll("exports").map(String),
      hosting: form.getAll("hosting").map(String),
      pricingModel: String(form.get("pricingModel") ?? ""),
      freeTier: String(form.get("freeTier") ?? "unknown"),
      pitch: fallbackPitch,
      email: email.trim(),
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

    await runFreeSubmission(payload, brief);
  }

  // Post-Free-Submit Celebration + Real-Favicon Staged Card + Direct /checkout OTO links
  if (done) {
    const { brief } = done;
    const host = extractCleanHost(brief.website);
    return (
      <div className="flex min-w-0 max-w-full flex-col gap-6" role="status">
        <div className="rounded-3xl border border-[#0F8B5F]/30 bg-[#E9F6F0] p-6 text-[#0F1115]">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#0F8B5F]">
            {done.fallback
              ? zh
                ? "✓ 信息已校验（邮件队列通道）"
                : "✓ Details Verified (Email Queue)"
              : zh
                ? "✓ 免费申请已进入队列"
                : "✓ Free Submission Received"}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3.5">
            <ToolLogoPad host={host || undefined} name={brief.name} size={48} />
            <div className="min-w-0">
              <h2 className="font-display text-2xl font-bold text-[#0F1115]">{brief.name}</h2>
              <p className="truncate font-mono text-[12.5px] text-[#4A4F5A]">{brief.website}</p>
            </div>
          </div>
          {done.fallback && done.mailto && done.summaryText ? (
            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={done.mailto}
                className="fs-magnetic-btn h-10 bg-white px-4 text-[13px] font-semibold text-[#0F1115] ring-1 ring-[#0F1115]/14 hover:bg-[#0F1115] hover:text-white"
              >
                <Mail className="size-3.5" aria-hidden />
                {zh ? `发送至 ${siteConfig.operator.email}` : `Email ${siteConfig.operator.email}`}
              </a>
              <CopyButton
                text={done.summaryText}
                label={zh ? "复制申请内容" : "Copy submission"}
                copiedLabel={zh ? "已复制" : "Copied"}
                className="rounded-full"
              />
            </div>
          ) : null}
        </div>

        {/* Bright Champagne-Ivory OTO Card */}
        <section className="rounded-3xl border-2 border-[rgba(185,122,0,0.4)] bg-[linear-gradient(180deg,#FDF8EC_0%,#FFFFFF_55%)] p-6 shadow-[0_18px_46px_-28px_rgba(185,122,0,0.35)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FF3D1F] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
              <Sparkles className="size-3" aria-hidden />
              {zh ? "提交后专属特惠 · 免重填资料" : "Post-Submit OTO · Zero Re-Typing"}
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-[11.5px] font-semibold text-[#0F8B5F]">
              <ShieldCheck className="size-3.5" aria-hidden />
              {zh ? "不符准入 100% 退款" : "100% eligibility refund"}
            </span>
          </div>

          <h3 className="mt-3 font-display text-2xl font-bold text-[#0F1115]">
            {zh
              ? `跳过 2–3 周等待，让 ${brief.name} 在 5 分钟内上线`
              : `Skip the 2–3 week queue: publish ${brief.name} in <5 min`}
          </h3>
          <p className="mt-1.5 text-[14.5px] text-[#4A4F5A]">
            {zh
              ? "以下链接已自动携带你的产品资料直达全屏收款台。"
              : "Your staged card and URL pass straight to the Launch Desk."}
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <Link
              href={buildCheckoutHref(p, {
                plan: "launch-geo-pack",
                oto: true,
                name: brief.name,
                url: brief.website,
                email: brief.email,
                hub: brief.category,
              })}
              className="fs-magnetic-btn h-13 w-full bg-[#FF3D1F] px-5 text-[14.5px] font-bold text-white shadow-[0_10px_24px_-10px_rgba(255,61,31,0.55)] hover:bg-[#DF2B10]"
            >
              <Zap className="size-4 fill-current" aria-hidden />
              {zh ? "升级 Launch & GEO — $39（省 $10）" : "Upgrade Launch & GEO — $39"}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link
              href={buildCheckoutHref(p, {
                plan: "instant-skip",
                name: brief.name,
                url: brief.website,
                email: brief.email,
                hub: brief.category,
              })}
              className="fs-magnetic-btn h-13 w-full border border-[#0F1115] bg-white px-5 text-[14.5px] font-bold text-[#0F1115] hover:bg-[#0F1115] hover:text-white"
            >
              {zh ? "$9 插队上线 + 永久 Dofollow" : "$9 Instant Skip & Dofollow"}
            </Link>
          </div>
          <div className="mt-3 text-center">
            <Link
              href={buildCheckoutHref(p, {
                plan: "express-dofollow",
                oto: true,
                name: brief.name,
                url: brief.website,
                email: brief.email,
                hub: brief.category,
              })}
              className="font-mono text-[12px] font-semibold text-[#8F5E00] underline underline-offset-4"
            >
              {zh ? "或仅需 $19 升级永久零广告 + Dofollow →" : "Or unlock Ad-Free + Dofollow for $19 →"}
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className={cn(
        "relative min-w-0 max-w-full overflow-x-clip",
        studio && "grid gap-6 lg:grid-cols-[minmax(0,55fr)_minmax(0,45fr)] lg:items-start lg:gap-8",
        !studio && "flex flex-col gap-5",
      )}
    >
      {/* Anti-bot honeypot field */}
      <input
        type="text"
        name="companyFax"
        defaultValue=""
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="pointer-events-none absolute -left-[9999px] h-0 w-0 opacity-0"
      />

      {/* LEFT COLUMN (55%): 3-Field Minimal Input + Clean 3-Tier Visual Selector */}
      <div className="flex min-w-0 flex-col gap-5 rounded-3xl border border-[#0F1115]/10 bg-white p-5 shadow-[0_14px_38px_-22px_rgba(15,17,21,0.14)] sm:p-6">
        <fieldset id="tiers" className="min-w-0 scroll-mt-24 space-y-2.5">
          <legend className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#4A4F5A]">
            {zh ? "1. 选择发布速度（右侧实时对比权益）" : "1. Choose Launch Tier (Live Diff on Right)"}
          </legend>
          <div className="grid gap-2.5 sm:grid-cols-3">
            {(
              [
                {
                  id: "launch-geo-pack" as const,
                  price: "$49",
                  label: zh ? "Launch & GEO" : "Launch & GEO",
                  tag: zh ? "推荐 ★" : "BEST ★",
                  sub: zh ? "8/10 权益 · <5m" : "8/10 perks · <5m",
                },
                {
                  id: "instant-skip" as const,
                  price: "$9",
                  label: zh ? "Instant Skip" : "Instant Skip",
                  tag: zh ? "插队" : "SKIP",
                  sub: zh ? "2/10 权益 · <5m" : "2/10 perks · <5m",
                },
                {
                  id: "free" as const,
                  price: "$0",
                  label: zh ? "Free Queue" : "Free Queue",
                  tag: zh ? "需徽章" : "BADGE",
                  sub: zh ? "2–3 周批次审核" : "2–3 wk batch",
                },
              ] as const
            ).map((opt) => {
              const active = tier === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => switchTier(opt.id)}
                  className={cn(
                    "flex min-w-0 cursor-pointer flex-col gap-1 rounded-2xl border p-3.5 text-start transition-all",
                    active
                      ? opt.id === "launch-geo-pack"
                        ? "border-2 border-[#FF3D1F] bg-[#FDF8EC] shadow-[0_10px_22px_-14px_rgba(255,61,31,0.45)]"
                        : "border-2 border-[#0F1115] bg-[#FAF9F6]"
                      : "border-[#0F1115]/10 bg-white hover:border-[#0F1115]/35",
                  )}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-display text-[22px] font-bold leading-none text-[#0F1115] tabular-nums">
                      {opt.price}
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 font-mono text-[9.5px] font-bold uppercase",
                        opt.id === "launch-geo-pack"
                          ? "bg-[#FF3D1F] text-white"
                          : "bg-[#EFECE5] text-[#4A4F5A]",
                      )}
                    >
                      {opt.tag}
                    </span>
                  </div>
                  <p className="truncate text-[13.5px] font-bold text-[#0F1115]">{opt.label}</p>
                  <p className="font-mono text-[11px] text-[#6B717E]">{opt.sub}</p>
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* ONLY 3 Required Inputs + Compact Category Select */}
        <div className="grid min-w-0 gap-4 sm:grid-cols-2">
          <div className="min-w-0 space-y-1.5 sm:col-span-2">
            <label htmlFor="tool-url" className="text-[13.5px] font-semibold text-[#0F1115]">
              {zh ? "官网 URL" : "Website URL"} <span className="text-[#FF3D1F]">*</span>
            </label>
            <div className="relative flex min-w-0 items-center">
              <span className="pointer-events-none absolute start-2.5">
                <ToolLogoPad host={cleanHost || undefined} name={toolName || cleanHost || "AI"} size={32} />
              </span>
              <input
                id="tool-url"
                name="website"
                type="text"
                inputMode="url"
                required
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://yourtool.ai"
                className={cn(inputClass, "ps-13")}
              />
            </div>
          </div>

          <div className="min-w-0 space-y-1.5">
            <label htmlFor="tool-name" className="text-[13.5px] font-semibold text-[#0F1115]">
              {zh ? "工具名称" : "Tool Name"} <span className="text-[#FF3D1F]">*</span>
            </label>
            <input
              id="tool-name"
              name="name"
              type="text"
              required
              minLength={2}
              maxLength={80}
              value={toolName}
              onChange={(e) => setToolName(e.target.value)}
              placeholder="e.g. Northlight"
              className={inputClass}
            />
          </div>

          <div className="min-w-0 space-y-1.5">
            <label htmlFor="contact" className="text-[13.5px] font-semibold text-[#0F1115]">
              {zh ? "工作邮箱" : "Work Email"} <span className="text-[#FF3D1F]">*</span>
            </label>
            <input
              id="contact"
              name="email"
              type="email"
              required
              maxLength={200}
              autoComplete="email"
              spellCheck={false}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="founder@yourtool.ai"
              className={inputClass}
            />
          </div>

          <div className="min-w-0 space-y-1.5 sm:col-span-2">
            <label htmlFor="category" className="text-[13.5px] font-semibold text-[#0F1115]">
              {zh ? "分类 Hub" : "Category Hub"}
              {tier === "free" ? (
                <span className="ms-1 text-[#FF3D1F]">*</span>
              ) : (
                <span className="ms-1.5 font-mono text-[11px] font-normal text-[#6B717E]">
                  {zh ? "（可选，上线后自动归类）" : "(optional)"}
                </span>
              )}
            </label>
            <select
              id="category"
              name="category"
              required={tier === "free"}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputClass}
            >
              <option value="">{zh ? "选择分类" : "Choose a hub"}</option>
              {categories.map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Free ($0) Calm Collapsible Badge Verification Card */}
        {tier === "free" ? (
          <details
            open
            className="min-w-0 overflow-hidden rounded-2xl border border-[rgba(185,122,0,0.28)] bg-[#FDF8EC]"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-4 py-3 text-[13px] font-semibold text-[#0F1115] [&::-webkit-details-marker]:hidden">
              <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
                <Link2 className="size-3.5 shrink-0 text-[#B97A00]" aria-hidden />
                {zh ? "免费队列需挂首页徽章（防机器人）" : "Free queue requires homepage badge"}
              </span>
              <span className="shrink-0 font-mono text-[11px] font-bold text-[#8F5E00]">
                {zh ? "展开代码" : "HTML"}
              </span>
            </summary>
            <div className="min-w-0 space-y-3 border-t border-[rgba(185,122,0,0.2)] p-4">
              <div className="flex flex-wrap items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/badges/listed-on-framestack-light.svg"
                  alt="Listed on FrameStack light badge"
                  width={150}
                  height={40}
                  className="h-auto w-[150px] rounded-md border border-[#0F1115]/10 bg-white"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/badges/listed-on-framestack-dark.svg"
                  alt="Listed on FrameStack dark badge"
                  width={150}
                  height={40}
                  className="h-auto w-[150px] rounded-md"
                />
              </div>
              <div className="min-w-0 space-y-1.5 rounded-xl border border-[#0F1115]/10 bg-white p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold text-[#4A4F5A]">
                    {zh ? "复制 HTML 粘贴到页脚" : "Paste either snippet in footer"}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <CopyButton
                      text={BACKLINK_BADGE_HTML}
                      label={zh ? "徽章 HTML" : "Badge HTML"}
                      copiedLabel={zh ? "已复制" : "Copied"}
                      className="rounded-full"
                    />
                    <CopyButton
                      text={BACKLINK_TEXT_HTML}
                      label={zh ? "文字链接" : "Text Link"}
                      copiedLabel={zh ? "已复制" : "Copied"}
                      className="rounded-full"
                    />
                  </div>
                </div>
                <pre className="max-w-full overflow-x-auto whitespace-pre-wrap break-all rounded-lg bg-[#F8F6F1] p-2.5 font-mono text-[11px] text-[#0F1115]">
                  {BACKLINK_TEXT_HTML}
                </pre>
              </div>
              <button
                type="button"
                onClick={() => switchTier("instant-skip")}
                className="cursor-pointer font-mono text-[11.5px] font-bold text-[#FF3D1F] underline underline-offset-4"
              >
                {zh ? "不想挂徽章？切到 $9 · 5 分钟免徽章直通 →" : "Skip the badge — switch to $9 Instant Skip →"}
              </button>
            </div>
          </details>
        ) : null}

        {/* Optional Fields Strictly Collapsed */}
        <div className="min-w-0 rounded-2xl border border-[#0F1115]/10 bg-[#FAF9F6]">
          <button
            type="button"
            aria-expanded={showOptional}
            onClick={() => setShowOptional((v) => !v)}
            className="flex w-full cursor-pointer items-center justify-between gap-2 px-4 py-3 text-start text-[13px] font-semibold text-[#4A4F5A] hover:text-[#0F1115]"
          >
            <span>
              {zh
                ? "+ 添加选填规格与简介（价格页 / 演示视频 / MCP）"
                : "+ Add optional specs & pitch (pricing / demo / facets)"}
            </span>
            <ChevronDown
              className={cn("size-4 shrink-0 transition-transform", showOptional && "rotate-180")}
              aria-hidden
            />
          </button>
          <AnimatePresence initial={false}>
            {showOptional ? (
              <motion.div
                initial={reduced ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: DUR_MICRO }}
                className="overflow-hidden"
              >
                <div className="grid min-w-0 gap-4 border-t border-[#0F1115]/[0.08] p-4 sm:grid-cols-2">
                  <div className="min-w-0 space-y-1">
                    <label htmlFor="pricing-url" className="text-[12px] font-semibold text-[#4A4F5A]">
                      {zh ? "价格页链接" : "Pricing page URL"}
                    </label>
                    <input
                      id="pricing-url"
                      name="pricingUrl"
                      type="url"
                      placeholder="https://"
                      className="h-10 w-full rounded-lg border border-[#0F1115]/14 bg-white px-3 text-[13.5px] text-[#0F1115]"
                    />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <label htmlFor="demo-url" className="text-[12px] font-semibold text-[#4A4F5A]">
                      {zh ? "官方演示（YouTube/Vimeo 链接）" : "Official demo (YouTube/Vimeo URL)"}
                    </label>
                    <input
                      id="demo-url"
                      name="demoUrl"
                      type="url"
                      placeholder="https://youtube.com/watch?v="
                      className="h-10 w-full rounded-lg border border-[#0F1115]/14 bg-white px-3 text-[13.5px] text-[#0F1115]"
                    />
                  </div>
                  <div className="min-w-0 space-y-1 sm:col-span-2">
                    <label htmlFor="pitch" className="text-[12px] font-semibold text-[#4A4F5A]">
                      {zh ? "简短介绍" : "Short pitch"}
                    </label>
                    <textarea
                      id="pitch"
                      name="pitch"
                      rows={2}
                      maxLength={500}
                      placeholder={
                        zh
                          ? "说明 Agent 能执行的剪辑操作，并附上官网证据页面。"
                          : "What the agent can do with it (cut, caption, reframe…), and the official page that says so."
                      }
                      className="w-full rounded-lg border border-[#0F1115]/14 bg-white px-3 py-2 text-[13.5px] text-[#0F1115]"
                    />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <label htmlFor="pricing-model" className="text-[12px] font-semibold text-[#4A4F5A]">
                      {zh ? "计费方式" : "Pricing model"}
                    </label>
                    <select
                      id="pricing-model"
                      name="pricingModel"
                      defaultValue=""
                      className="h-10 w-full rounded-lg border border-[#0F1115]/14 bg-white px-3 text-[13.5px] text-[#0F1115]"
                    >
                      <option value="">{zh ? "不确定" : "Not sure"}</option>
                      {facetValues.pricing.map((v) => (
                        <option key={v} value={v}>
                          {vl(v, locale)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="min-w-0 space-y-1">
                    <label htmlFor="free-tier" className="text-[12px] font-semibold text-[#4A4F5A]">
                      {zh ? "官网是否提供免费档？" : "Free tier on your pricing page?"}
                    </label>
                    <select
                      id="free-tier"
                      name="freeTier"
                      defaultValue="unknown"
                      className="h-10 w-full rounded-lg border border-[#0F1115]/14 bg-white px-3 text-[13.5px] text-[#0F1115]"
                    >
                      <option value="yes">{zh ? "是" : "Yes"}</option>
                      <option value="no">{zh ? "否" : "No"}</option>
                      <option value="unknown">{zh ? "不确定" : "Not sure"}</option>
                    </select>
                  </div>
                  {(["control", "export", "hosting"] as const).map((key) => {
                    const name = key === "control" ? "controlSurface" : key === "export" ? "exports" : "hosting";
                    return (
                      <fieldset key={key} className="min-w-0 space-y-1.5 sm:col-span-2">
                        <legend className="text-[12px] font-semibold text-[#4A4F5A]">
                          {key === "control"
                            ? zh
                              ? "控制方式"
                              : "Control surface (how an agent or user drives it)"
                            : key === "export"
                              ? zh
                                ? "导出格式"
                                : "Export formats"
                              : zh
                                ? "部署方式"
                                : "Hosting"}
                        </legend>
                        <div className="flex flex-wrap gap-1.5">
                          {facetValues[key].map((v) => (
                            <label
                              key={v}
                              className="flex items-center gap-1 rounded-md border border-[#0F1115]/12 bg-white px-2 py-1 font-mono text-[11px] text-[#0F1115]"
                            >
                              <input type="checkbox" name={name} value={v} />
                              {vl(v, locale)}
                            </label>
                          ))}
                        </div>
                      </fieldset>
                    );
                  })}
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        {/* Calm Zero-Retype 3-Exit BACKLINK_REQUIRED Recovery Card */}
        {backlinkGate ? (
          <section
            role="alert"
            className="min-w-0 space-y-3 rounded-2xl border border-[rgba(185,122,0,0.4)] bg-[#FDF8EC] p-4"
          >
            <div className="space-y-1">
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#B97A00]">
                {zh ? "未检测到首页 Dofollow 回链" : "Homepage Backlink Not Detected"}
              </p>
              <p className="text-[13.5px] font-semibold text-[#0F1115]">{backlinkGate.message}</p>
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              <button
                type="button"
                disabled={pending}
                onClick={() => runFreeSubmission(backlinkGate.payload, backlinkGate.brief)}
                className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#0F1115]/18 bg-white px-3 text-[12.5px] font-semibold text-[#0F1115] hover:border-[#0F1115]"
              >
                <RefreshCw className={cn("size-3.5", pending && "animate-spin")} aria-hidden />
                {zh ? "重试免费" : "Retry Free"}
              </button>
              <Link
                href={buildCheckoutHref(p, {
                  plan: "instant-skip",
                  name: backlinkGate.brief.name,
                  url: backlinkGate.brief.website,
                  email: backlinkGate.brief.email,
                  hub: backlinkGate.brief.category,
                })}
                className="inline-flex h-10 items-center justify-center gap-1 rounded-full bg-[#0F1115] px-3 text-[12.5px] font-bold text-white hover:bg-[#232730]"
              >
                {zh ? "$9 免徽章插队" : "$9 Skip Badge"}
              </Link>
              <Link
                href={buildCheckoutHref(p, {
                  plan: "launch-geo-pack",
                  name: backlinkGate.brief.name,
                  url: backlinkGate.brief.website,
                  email: backlinkGate.brief.email,
                  hub: backlinkGate.brief.category,
                })}
                className="inline-flex h-10 items-center justify-center gap-1 rounded-full bg-[#FF3D1F] px-3 text-[12.5px] font-bold text-white hover:bg-[#DF2B10]"
              >
                {zh ? "$49 全套 GEO" : "$49 Launch & GEO"}
              </Link>
            </div>
          </section>
        ) : null}

        {error ? (
          <div
            role="alert"
            className="rounded-xl border border-[#DF2B10]/30 bg-[#FFF1EE] px-4 py-3 text-[13.5px] font-semibold text-[#C82C13]"
          >
            <p>{error}</p>
            {errorCode === "RATE_LIMITED" ? (
              <div className="mt-1.5 flex flex-wrap gap-3 font-mono text-[12px]">
                <button
                  type="button"
                  onClick={() => {
                    switchTier("instant-skip");
                    setErrorCode(null);
                  }}
                  className="text-[#0F1115] underline"
                >
                  {zh ? "切换 $9 直通 →" : "Use $9 Instant Skip →"}
                </button>
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Primary Action */}
        <button
          type="submit"
          disabled={pending}
          className={cn(
            "fs-magnetic-btn h-13 w-full cursor-pointer px-6 text-[15px] font-bold disabled:opacity-60",
            tier === "free"
              ? "bg-[#0F1115] text-white hover:bg-[#232730]"
              : "bg-[#FF3D1F] text-white shadow-[0_12px_26px_-10px_rgba(255,61,31,0.6)] hover:bg-[#DF2B10]",
          )}
        >
          {pending ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden />
              {zh ? "正在提交核验…" : "Submitting…"}
            </>
          ) : tier === "free" ? (
            <>
              {zh ? "提交免费社区队列" : "Submit to Free Queue"}
              <ArrowRight className="size-4" aria-hidden />
            </>
          ) : tier === "instant-skip" ? (
            <>
              <Zap className="size-4 fill-current" aria-hidden />
              {zh ? "前往收款台 — $9 插队上线" : "Continue to Launch Desk — $9"}
              <ArrowRight className="size-4" aria-hidden />
            </>
          ) : (
            <>
              <Zap className="size-4 fill-current" aria-hidden />
              {zh ? "前往收款台 — $49 Launch & GEO" : "Continue to Launch Desk — $49"}
              <ArrowRight className="size-4" aria-hidden />
            </>
          )}
        </button>
        <p className="text-center font-mono text-[11.5px] leading-relaxed text-[#6B717E]">
          {zh
            ? "必填：官网 URL、工具名称和工作邮箱（免费队列另需选择分类 Hub）。简介、价格页和演示链接均为选填。勾选的属性将根据官网原文逐项审核，确认后才标记为已核验。"
            : "Required: Website URL, Tool Name, and Work Email (Category Hub is required for the free queue). Pitch, pricing page, and demo URL are optional. Every attribute you select is checked against official pages before it appears as verified."}
        </p>
      </div>

      {/* RIGHT COLUMN (45%, sticky on desktop): Loud 14px Benefit-Diff Checklist + Live Waterfall Preview */}
      {studio ? (
        <aside className="flex min-w-0 flex-col gap-5 lg:sticky lg:top-20">
          <div className="rounded-3xl border border-[#0F1115]/10 bg-white p-5 shadow-[0_14px_38px_-22px_rgba(15,17,21,0.14)] sm:p-6">
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-[#0F1115]/[0.08] pb-3">
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#B97A00]">
                  {zh ? "权益实时对比" : "Live Benefit Diff"}
                </p>
                <h2 className="font-display text-[19px] font-bold text-[#0F1115]">
                  {zh ? PLAN_ENTITLEMENTS[tier].shortLabelZh : PLAN_ENTITLEMENTS[tier].shortLabel}
                </h2>
              </div>
              {delta.unlocked.length > 0 && prevTier ? (
                <motion.span
                  key={`${prevTier}-${tier}`}
                  initial={reduced ? false : { scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={SPRING_TACTILE}
                  className="rounded-full bg-[#0F8B5F] px-2.5 py-1 font-mono text-[10.5px] font-bold uppercase text-white"
                >
                  +{delta.unlocked.length} {zh ? "新解锁" : "UNLOCKED"}
                </motion.span>
              ) : null}
            </div>

            <ul className="space-y-2.5">
              {DIFF_IDS.map((id) => {
                const benefit = OFFER_BENEFITS.find((b) => b.id === id)!;
                const included = PLAN_ENTITLEMENTS[tier].perks[id].status === "included";
                const justUnlocked = unlockedSet.has(id);
                return (
                  <li
                    key={id}
                    className={cn(
                      "flex items-center justify-between gap-2.5 rounded-xl px-2.5 py-2",
                      justUnlocked && "bg-[#E9F6F0] ring-1 ring-[#0F8B5F]/30",
                    )}
                  >
                    <span className="flex min-w-0 items-start gap-2.5">
                      <span
                        aria-hidden
                        className={cn(
                          "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full",
                          included ? "bg-[#0F8B5F] text-white" : "bg-[#EFECE5] text-[#9A9FA9]",
                        )}
                      >
                        {included ? <Check className="size-3.5 stroke-[2.75]" /> : <X className="size-3 stroke-[2.25]" />}
                      </span>
                      <span
                        className={cn(
                          "text-[14px] leading-snug",
                          included ? "font-semibold text-[#0F1115]" : "text-[#6B717E]",
                        )}
                      >
                        {zh ? benefit.labelZh : benefit.label}
                      </span>
                    </span>
                    {justUnlocked ? (
                      <span className="shrink-0 rounded-full bg-[#FF3D1F] px-2 py-0.5 font-mono text-[9.5px] font-bold uppercase text-white">
                        + UNLOCKED
                      </span>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Live WYSIWYG Waterfall Card Preview */}
          <div className="rounded-3xl border border-[rgba(185,122,0,0.28)] bg-[linear-gradient(180deg,#FDF8EC_0%,#FFFFFF_55%)] p-5 shadow-[0_14px_32px_-20px_rgba(185,122,0,0.28)]">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#8F5E00]">
                {zh ? "实时目录卡片预览" : "Live Card Preview"}
              </span>
              <span className="rounded-full bg-[#E9F6F0] px-2 py-0.5 font-mono text-[10px] font-bold text-[#0F8B5F]">
                {tier === "free"
                  ? "NOFOLLOW UGC"
                  : tier === "instant-skip"
                    ? "DOFOLLOW"
                    : "AD-FREE · GEO"}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <ToolLogoPad
                host={cleanHost || undefined}
                name={toolName || cleanHost || "AI"}
                size={48}
              />
              <div className="min-w-0">
                <p className="truncate font-display text-[18px] font-bold text-[#0F1115]">
                  {toolName.trim() || (zh ? "你的工具名称" : "Your Tool Name")}
                </p>
                <p className="truncate font-mono text-[12px] text-[#6B717E]">
                  {cleanHost || "yourtool.ai"}
                </p>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-[rgba(185,122,0,0.2)] pt-3">
              <span className="font-mono text-[11px] font-medium text-[#4A4F5A]">
                {tier === "launch-geo-pack"
                  ? zh
                    ? "含双语 + MCP/CLI 块"
                    : "Bilingual + MCP block"
                  : tier === "instant-skip"
                    ? zh
                      ? "标准英文卡片"
                      : "Standard EN card"
                    : zh
                      ? "需回链 · 含展示广告"
                      : "Ad-supported batch"}
              </span>
              <span className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#FF3D1F]">
                {zh ? "访问" : "Visit"}
                <ArrowUpRight className="size-3.5" aria-hidden />
              </span>
            </div>
          </div>
        </aside>
      ) : null}
    </form>
  );
}
