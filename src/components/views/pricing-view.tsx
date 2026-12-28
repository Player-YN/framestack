"use client";

import {
  ArrowRight,
  Briefcase,
  Check,
  Code2,
  Database,
  FileCheck2,
  Filter,
  GitCommitHorizontal,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { CopyButton } from "@/components/copy-button";
import { TerminalCodeBlock } from "@/components/terminal-code-block";
import { siteConfig } from "@/config/site";
import { localePrefix } from "@/i18n/config";
import { buildCheckoutHref, isZhLocale } from "@/lib/offer-matrix";
import { plans } from "@/lib/plans";
import type { Locale } from "@/lib/types";

export function PricingView({
  locale,
  toolCount,
  evidenceCount,
  sampleJson,
  paymentLinks,
  heroCopy,
  faq,
}: {
  locale: Locale;
  toolCount: number;
  evidenceCount: number;
  sampleJson: string;
  paymentLinks: Record<string, string | null>;
  heroCopy?: { eyebrow: string; title: string; subtitle: string; usdBillingNote: string };
  faq: ReactNode;
}) {
  const zh = isZhLocale(locale);
  const prefix = localePrefix(locale);
  const hasAnyLiveLink = Object.values(paymentLinks).some(Boolean);

  const waitlistMailto = `mailto:${siteConfig.operator.email}?subject=${encodeURIComponent(
    zh ? "FrameStack 托管 API 与实时 Webhook 早期访问名单" : "FrameStack Hosted Metered API & Webhooks — Early Access Waitlist",
  )}`;
  const advisoryMailto = `mailto:${siteConfig.operator.email}?subject=${encodeURIComponent(
    zh ? "FrameStack 企业视频流水线与 MCP 架构咨询" : "FrameStack Enterprise Video Pipeline & MCP Advisory",
  )}`;

  const proPlan = plans[0];
  const annualPlan = plans[1];
  const isSandboxLinks = Object.values(paymentLinks).some((u) =>
    Boolean(u && /buy\.stripe\.com\/test_/i.test(u)),
  );

  return (
    <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-10 px-4 py-8 sm:px-6 sm:py-10">
      {isSandboxLinks ? (
        <div
          role="status"
          className="rounded-2xl border border-[rgba(185,122,0,0.35)] bg-[#FDF8EC] px-5 py-3 text-[13.5px] font-medium text-[#8F5E00]"
        >
          {zh
            ? "Stripe 沙盒测试模式：无真实扣费，测试卡 4242 4242 4242 4242 可走通完整结账与回执。"
            : "Stripe Sandbox Test Mode: Zero real charge. Test card 4242 4242 4242 4242 completes checkout end-to-end."}
        </div>
      ) : null}

      {/* Bright Daylight Archival Header */}
      <header className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(185,122,0,0.3)] bg-[#FDF8EC] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#8F5E00]">
            <Sparkles className="size-3" aria-hidden />
            {heroCopy?.eyebrow ??
              (zh ? "开发者数据集与本地 MCP · 一次性买断" : "Developer Dataset & Local MCP · One-Time")}
          </span>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[12px] font-semibold text-[#4A4F5A] tabular-nums">
            <span>
              <strong className="text-[#0F1115]">{toolCount}</strong> {zh ? "工具记录" : "tools"}
            </span>
            <span>
              <strong className="text-[#0F1115]">{evidenceCount}</strong> {zh ? "原文证据" : "receipts"}
            </span>
            <span>JSON · CSV · MCP</span>
          </div>
        </div>
        <h1 className="max-w-4xl font-display text-[32px] font-bold leading-[1.06] tracking-[-0.035em] text-[#0F1115] sm:text-[44px]">
          {heroCopy?.title ?? (zh ? "Pro 目录数据集与本地 MCP 包" : "Pro Catalog Dataset & Local MCP Pack")}
        </h1>
        <p className="max-w-3xl text-[16px] leading-relaxed text-[#4A4F5A]">
          {heroCopy?.subtitle ??
            (zh
              ? "目录浏览永久免费。需要离线分析、内部选型表或让 Claude Code / Cursor 无 API 限流直查全部核验数据的团队，可一次性获取 JSON/CSV 数据集与本地 framestack-mcp 包。"
              : "Human directory browsing is always free. Engineering teams can grab the normalized JSON/CSV dataset with verbatim vendor receipts and local framestack-mcp stdio pack as a simple one-time purchase.")}
        </p>
        <p className="font-mono text-[12px] text-[#6B717E]">
          {heroCopy?.usdBillingNote ??
            (hasAnyLiveLink
              ? zh
                ? "一次性 Stripe 安全结账并附 PDF 发票；7 天 Schema 不符全额退款。"
                : "One-time Stripe checkout with PDF receipt; 7-day schema-match refund."
              : zh
                ? "当前通过邮件发单交付（一次性买断，不自动续费）；7 天内如数据与文档 Schema 不符可全额退款。"
                : "Direct email fulfillment while live Stripe Payment Links are wired (one-time purchase, zero auto-renew); 7-day schema-match refund guarantee.")}
        </p>
      </header>

      {/* 3-Column Bright Archival Pricing Cards */}
      <div className="grid gap-5 md:grid-cols-3">
        <section
          className="flex min-w-0 flex-col justify-between gap-5 rounded-3xl border border-[#0F1115]/10 bg-white p-6 shadow-[0_12px_32px_-20px_rgba(15,17,21,0.12)]"
          aria-label={zh ? "免费目录" : "Free Directory"}
        >
          <div className="space-y-4">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#4A4F5A]">
              {zh ? "公开网页" : "Public Web"}
            </span>
            <h2 className="font-display text-[22px] font-bold text-[#0F1115]">
              {zh ? "目录浏览" : "Directory"}
            </h2>
            <p className="flex items-baseline gap-2 border-b border-[#0F1115]/[0.08] pb-4">
              <span className="font-display text-[44px] font-bold leading-none text-[#0F1115] tabular-nums">$0</span>
              <span className="font-mono text-[12px] text-[#6B717E]">{zh ? "永久免费" : "always free"}</span>
            </p>
            <ul className="space-y-2.5 text-[14px] font-semibold text-[#0F1115]">
              {[
                zh ? `浏览全部 ${toolCount} 款 AI 视频与 MCP 工具` : `Browse all ${toolCount} AI video & MCP tools`,
                zh ? "查看所有官网原文证据与对比表" : "Inspect vendor receipts & comparisons",
                zh ? "免费提交工具收录与更正" : "Submit listings & corrections free",
              ].map((t) => (
                <li key={t} className="flex items-start gap-2.5">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#0F8B5F] text-white">
                    <Check className="size-3.5 stroke-[2.75]" aria-hidden />
                  </span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
          <Link
            href={`${prefix}/tools`}
            className="fs-magnetic-btn h-12 w-full border border-[#0F1115] bg-white px-5 text-[14px] font-bold text-[#0F1115] hover:bg-[#0F1115] hover:text-white"
          >
            {zh ? "浏览全部工具" : "Browse all tools"}
          </Link>
        </section>

        <section
          data-plan={proPlan.id}
          data-featured="true"
          className="flex min-w-0 flex-col justify-between gap-5 rounded-3xl border-2 border-[#FF3D1F] bg-[linear-gradient(180deg,#FDF8EC_0%,#FFFFFF_45%)] p-6 shadow-[0_22px_50px_-24px_rgba(255,61,31,0.3)]"
          aria-label={zh ? proPlan.nameZh : proPlan.name}
        >
          <div className="space-y-4">
            <span className="inline-flex rounded-full bg-[#FF3D1F] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-white">
              {zh ? "推荐 · 一次性买断" : "MOST POPULAR · ONE-TIME"}
            </span>
            <h2 className="font-display text-[22px] font-bold text-[#0F1115]">
              {zh ? proPlan.nameZh : proPlan.name}
            </h2>
            <p className="flex items-baseline gap-2 border-b border-[rgba(185,122,0,0.22)] pb-4">
              <span className="font-display text-[48px] font-bold leading-none text-[#0F1115] tabular-nums">
                ${proPlan.amount / 100}
              </span>
              <span className="font-mono text-[14px] text-[#6B717E] line-through">$79</span>
              <span className="font-mono text-[12px] font-semibold text-[#8F5E00]">
                {zh ? "一次性" : "one-time"}
              </span>
            </p>
            <ul className="space-y-2.5 text-[14px] font-semibold text-[#0F1115]">
              {[
                zh ? `标准化 tools.json / CSV（${evidenceCount} 条证据）` : `Normalized tools.json & CSV (${evidenceCount} receipts)`,
                zh ? "本地 framestack-mcp (stdio) 直连 Claude / Cursor" : "Local framestack-mcp stdio for Claude Code & Cursor",
                zh ? "无 API 限流 · 无自动续费" : "Zero rate limits · Zero renewal",
              ].map((t) => (
                <li key={t} className="flex items-start gap-2.5">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#0F8B5F] text-white">
                    <Check className="size-3.5 stroke-[2.75]" aria-hidden />
                  </span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
          <Link
            href={buildCheckoutHref(prefix, { plan: proPlan.id })}
            className="fs-magnetic-btn h-12 w-full bg-[#FF3D1F] px-5 text-[14.5px] font-bold text-white shadow-[0_10px_24px_-10px_rgba(255,61,31,0.55)] hover:bg-[#DF2B10]"
          >
            {zh ? "立即购买 — $49" : "Get instant access — $49"}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </section>

        <section
          data-plan={annualPlan.id}
          className="flex min-w-0 flex-col justify-between gap-5 rounded-3xl border border-[#0F1115]/10 bg-white p-6 shadow-[0_12px_32px_-20px_rgba(15,17,21,0.12)]"
          aria-label={zh ? annualPlan.nameZh : annualPlan.name}
        >
          <div className="space-y-4">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#B97A00]">
              {zh ? "年度通行证 · 无续费" : "Annual Pass · No Auto-Renew"}
            </span>
            <h2 className="font-display text-[22px] font-bold text-[#0F1115]">
              {zh ? annualPlan.nameZh : annualPlan.name}
            </h2>
            <p className="flex items-baseline gap-2 border-b border-[#0F1115]/[0.08] pb-4">
              <span className="font-display text-[44px] font-bold leading-none text-[#0F1115] tabular-nums">
                ${annualPlan.amount / 100}
              </span>
              <span className="font-mono text-[12px] text-[#6B717E]">{zh ? "/ 年一次性" : "/ year once"}</span>
            </p>
            <ul className="space-y-2.5 text-[14px] font-semibold text-[#0F1115]">
              {[
                zh ? "含当前完整 Pro 数据集与 MCP 包" : "Includes full Pro Dataset & MCP pack",
                zh ? "未来 4 次季度核验快照与 Diff 日志" : "4 quarterly verified drops + diff logs",
                zh ? "团队内部研发选型商业许可" : "Internal commercial team license",
              ].map((t) => (
                <li key={t} className="flex items-start gap-2.5">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#0F8B5F] text-white">
                    <Check className="size-3.5 stroke-[2.75]" aria-hidden />
                  </span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
          <Link
            href={buildCheckoutHref(prefix, { plan: annualPlan.id })}
            className="fs-magnetic-btn h-12 w-full bg-[#0F1115] px-5 text-[14px] font-bold text-white hover:bg-[#232730]"
          >
            {zh ? "购买年度通行证 — $129" : "Buy annual pass — $129"}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </section>
      </div>

      {/* Light Archival TerminalCodeBlock JSON Preview */}
      <section aria-labelledby="schema-preview-title" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#B97A00]">
              <Code2 className="size-3.5" aria-hidden />
              {zh ? "真实数据 Schema 预览" : "Live JSON Schema Preview"}
            </p>
            <h2 id="schema-preview-title" className="font-display text-2xl font-bold text-[#0F1115]">
              {zh ? "购买前直接检查真实字段结构" : "Inspect the exact record payload before you buy"}
            </h2>
          </div>
        </div>
        <TerminalCodeBlock
          title="tools.json · verified sample"
          code={sampleJson}
          language="json"
          copyLabel={zh ? "复制 JSON" : "Copy JSON"}
          copiedLabel={zh ? "已复制" : "Copied"}
        />
      </section>

      {/* Capabilities Strip */}
      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          {
            icon: Database,
            color: "text-[#FF3D1F]",
            title: zh ? "统一工具 Schema" : "Normalized schema",
            desc: zh ? "覆盖控制面、自主程度、导出格式与计费模式。" : "Consistent control, autonomy, export & pricing fields.",
          },
          {
            icon: FileCheck2,
            color: "text-[#0F8B5F]",
            title: zh ? "官网原文证据" : "Verbatim receipts",
            desc: zh ? "每条已核验属性均附官方原文引文。" : "Archived official-doc sentences for auditable decisions.",
          },
          {
            icon: Filter,
            color: "text-[#1E4DFF]",
            title: zh ? "本地零延迟 MCP" : "Zero-latency MCP",
            desc: zh ? "无需密钥或限流，直连 Claude Code / Cursor。" : "Query locally in Claude Code, Cursor or CI.",
          },
          {
            icon: GitCommitHorizontal,
            color: "text-[#B97A00]",
            title: zh ? "显式核验日期" : "Explicit stamps",
            desc: zh ? "清楚区分“未核验”与“不支持”。" : "Every record carries verified_at & explicit blanks.",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="rounded-2xl border border-[#0F1115]/10 bg-white p-5 shadow-xs">
              <Icon className={`size-4.5 ${item.color}`} aria-hidden />
              <h3 className="mt-2.5 font-display text-[16px] font-bold text-[#0F1115]">{item.title}</h3>
              <p className="mt-1 text-[13.5px] leading-relaxed text-[#4A4F5A]">{item.desc}</p>
            </div>
          );
        })}
      </section>

      {/* Waitlist & Advisory Row */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section id="hosted-api" className="flex flex-col justify-between gap-4 rounded-3xl border border-[#0F1115]/10 bg-[#F8F6F1] p-6">
          <div className="space-y-1.5">
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#6B717E]">
              {zh ? "路线图 · 暂不收费" : "Roadmap · Waitlist Only"}
            </p>
            <h2 className="font-display text-xl font-bold text-[#0F1115]">
              {zh ? "托管计量 API 与实时 Webhook" : "Hosted Metered API & Webhooks"}
            </h2>
            <p className="text-[14px] text-[#4A4F5A]">
              {zh
                ? "托管计量 API 与实时 Webhook 仍在开发中，我们不会对未上线功能预收费用。欢迎登记候补名单。"
                : "Hosted API metering and live webhooks are not billed until live. Join the early-access waitlist to be notified at launch."}
            </p>
          </div>
          <a
            href={waitlistMailto}
            className="fs-magnetic-btn h-10 w-fit border border-[#0F1115]/20 bg-white px-4 text-[13px] font-semibold text-[#0F1115] hover:border-[#0F1115]"
          >
            {zh ? "加入候补名单" : "Join waitlist"}
          </a>
        </section>

        <section className="flex flex-col justify-between gap-4 rounded-3xl border border-[rgba(185,122,0,0.28)] bg-[#FDF8EC] p-6">
          <div className="space-y-1.5">
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#B97A00]">
              <Briefcase className="size-3.5" aria-hidden />
              {zh ? "企业咨询" : "Enterprise Advisory"}
            </p>
            <h2 className="font-display text-xl font-bold text-[#0F1115]">
              {zh ? "定制 MCP 流水线与视频 API 选型" : "Video API & Custom MCP Advisory"}
            </h2>
            <p className="text-[14px] text-[#4A4F5A]">
              {zh ? "由 ExGrowth LLC 提供独立架构评审与数据集成咨询。" : "Unbiased stack reviews & custom MCP integration by ExGrowth LLC."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={advisoryMailto}
              className="fs-magnetic-btn h-10 bg-[#0F1115] px-4 text-[13px] font-semibold text-white hover:bg-[#232730]"
            >
              {zh ? "发起咨询" : "Inquire"}
              <ArrowRight className="size-3.5" aria-hidden />
            </a>
            <CopyButton
              text={siteConfig.operator.email}
              label={zh ? "复制邮箱" : "Copy email"}
              copiedLabel={zh ? "已复制" : "Copied"}
              className="rounded-full"
            />
          </div>
        </section>
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[14px] text-[#4A4F5A]">
        <p>
          {zh ? "提交收录供人工审核始终免费。" : "Submitting a listing for review is always free."}{" "}
          <Link href={`${prefix}/submit`} className="font-semibold text-[#0F1115] underline underline-offset-4">
            {zh ? "提交收录" : "Submit a listing"}
          </Link>
        </p>
        <p>
          {zh ? "想推广你的工具或购买 $49 快速收录详情包？" : "Want to promote your tool or book a $49 Fast-Track profile?"}{" "}
          <Link href={`${prefix}/sponsor`} className="font-semibold text-[#1E4DFF] underline underline-offset-4">
            {zh ? "查看赞助与快速收录" : "View sponsor & Fast-Track slots"}
          </Link>
        </p>
      </div>

      {faq}
    </div>
  );
}
