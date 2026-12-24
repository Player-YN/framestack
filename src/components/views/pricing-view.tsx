"use client";

import { ArrowRight, Briefcase, Check, Code2, Database, FileCheck2, Filter, GitCommitHorizontal } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { CheckoutIntakeModal } from "@/components/checkout-intake-modal";
import { CopyButton } from "@/components/copy-button";
import { Hero20 } from "@/components/blocks/hero-20";
import { siteConfig } from "@/config/site";
import { localePrefix } from "@/i18n/config";
import { plans, type CommercialPlan } from "@/lib/plans";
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
  const zh = locale === "zh";
  const prefix = localePrefix(locale);
  const hasAnyLiveLink = Object.values(paymentLinks).some(Boolean);

  const waitlistSubject = zh
    ? "FrameStack 托管 API 与实时 Webhook 早期访问名单"
    : "FrameStack Hosted Metered API & Webhooks — Early Access Waitlist";
  const waitlistBody = (
    zh
      ? [
          "站点：FrameStack",
          "需求：托管 API / 实时变更 Webhook 早期访问",
          "预计月调用量与使用场景：",
        ]
      : [
          "Site: FrameStack",
          "Request: Hosted Metered API & live webhooks early access",
          "Expected monthly call volume & use case:",
        ]
  ).join("\n");
  const waitlistMailto = `mailto:${siteConfig.operator.email}?subject=${encodeURIComponent(waitlistSubject)}&body=${encodeURIComponent(waitlistBody)}`;

  const advisorySubject = zh
    ? "FrameStack 企业视频流水线与 MCP 架构咨询"
    : "FrameStack Enterprise Video Pipeline & MCP Advisory";
  const advisoryBody = (
    zh
      ? [
          "站点：FrameStack",
          "需求类型（企业视频 API 选型 / 自定义 MCP 架构 / 定制数据交付）：",
          "公司或团队：",
          "目标时间线与关键问题：",
          "",
          "这是咨询，不是结账。",
        ]
      : [
          "Site: FrameStack",
          "Scope (Video API stack selection / Custom MCP server architecture / Custom catalog feed):",
          "Company / Team:",
          "Timeline and technical requirements:",
          "",
          "This message is an inquiry, not a checkout.",
        ]
  ).join("\n");
  const advisoryMailto = `mailto:${siteConfig.operator.email}?subject=${encodeURIComponent(advisorySubject)}&body=${encodeURIComponent(advisoryBody)}`;

  const proPlan = plans[0];
  const annualPlan = plans[1];
  const [modalPlan, setModalPlan] = useState<CommercialPlan | null>(null);
  const isSandboxLinks = Object.values(paymentLinks).some((u) => Boolean(u && /buy\.stripe\.com\/test_/i.test(u)));

  return (
    <div className="mx-auto flex max-w-content flex-col gap-10 px-4 py-10">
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
              ? "当前结账按钮直连 Stripe 沙盒环境，可用测试卡 4242 4242 4242 4242（任意未来有效期与任意 3 位 CVC）测试完整支付、Webhook 回调与确认回信。切换正式 Stripe 链接后本提示自动隐藏。"
              : "Checkout buttons currently target Stripe Sandbox. Test end-to-end payment, webhook callbacks, and Resend email receipts using card 4242 4242 4242 4242 (any future expiry & CVC). This banner hides automatically on live links."}
          </p>
        </div>
      ) : null}
      <Hero20
        eyebrow={heroCopy?.eyebrow ?? (zh ? "开发者数据与本地 MCP · 一次性买断，不自动续费" : "Developer Dataset & Local MCP · One-time purchase, no auto-renew")}
        title={heroCopy?.title ?? (zh ? "Pro 目录数据集与本地 MCP 包" : "Pro Catalog Dataset & Local MCP Pack")}
        description={
          <div className="flex flex-col gap-3">
            <p>
              {heroCopy?.subtitle ??
                (zh
                  ? "目录浏览永久免费。需要离线分析、内部选型表或让 Claude Code / Cursor 无 API 限流直查全部核验数据的团队，可直接获取结构化数据集与本地 framestack-mcp 包。"
                  : "Human directory browsing is always free. Teams building agent workflows or internal vendor evaluations can get the clean verified dataset (JSON/CSV) and local framestack-mcp stdio pack as a simple one-time purchase.")}
            </p>
            <p className="font-mono text-xs text-muted-foreground">
              {heroCopy?.usdBillingNote ??
                (hasAnyLiveLink
                  ? zh
                    ? "支持 Stripe 一次性安全结账并附带 PDF 收据；7 天内如数据与文档 Schema 不符可全额退款。"
                    : "One-time Stripe checkout with automatic PDF invoice; 7-day refund if files don't match the documented schema."
                  : zh
                    ? "当前通过邮件发单交付（一次性买断，不自动续费）；7 天内如数据与文档 Schema 不符可全额退款。"
                    : "Direct email fulfillment while live Stripe Payment Links are wired (one-time purchase, zero auto-renew); 7-day schema-match refund guarantee.")}
            </p>
          </div>
        }
        metrics={[
          { value: toolCount, label: zh ? "核验工具记录" : "Verified tool records" },
          { value: evidenceCount, label: zh ? "官网原文证据" : "Vendor-page receipts" },
          { value: "JSON · CSV", label: zh ? "交付格式" : "Export formats" },
          { value: "$0 / $49 / $129", label: zh ? "一次性方案（无自动续费）" : "One-time (no auto-renew)" },
        ]}
      />

      <div className="grid gap-5 md:grid-cols-3">
        <section className="panel flex min-w-0 flex-col gap-5 rounded-2xl p-6" aria-label={zh ? "免费目录" : "Free Directory"}>
          <div className="space-y-1">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
              {zh ? "公开目录" : "Public web"}
            </p>
            <h2 className="h3 text-xl">{zh ? "目录浏览" : "Directory"}</h2>
          </div>
          <p>
            <span className="font-heading text-4xl font-semibold">$0</span>
            <span className="ms-2 text-sm text-muted-foreground">{zh ? "永久免费" : "always free"}</span>
          </p>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2"><Check className="mt-0.5 size-4 shrink-0 text-info-verified" aria-hidden /><span>{zh ? `浏览全部 ${toolCount} 款 AI 视频与 MCP 工具` : `Browse all ${toolCount} AI video & MCP tools`}</span></li>
            <li className="flex items-start gap-2"><Check className="mt-0.5 size-4 shrink-0 text-info-verified" aria-hidden /><span>{zh ? "查看所有官网原文证据片段与对比表" : "Inspect vendor receipts & comparison tables"}</span></li>
            <li className="flex items-start gap-2"><Check className="mt-0.5 size-4 shrink-0 text-info-verified" aria-hidden /><span>{zh ? "免费提交工具收录与更正" : "Submit new listings & corrections for free"}</span></li>
          </ul>
          <Link href={`${prefix}/tools`} className="btn-secondary mt-auto rounded-full text-center text-sm">
            {zh ? "浏览全部工具" : "Browse all tools"}
          </Link>
        </section>

        <section
          data-plan={proPlan.id}
          data-featured="true"
          className="panel flex min-w-0 flex-col gap-5 rounded-2xl border-primary p-6 shadow-[0_18px_48px_-28px_hsl(40_79%_35%)]"
          aria-label={zh ? proPlan.nameZh : proPlan.name}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-primary">
              {zh ? "推荐 · 一次性买断" : "Most popular · One-time"}
            </span>
          </div>
          <h2 className="h3 text-xl">{zh ? proPlan.nameZh : proPlan.name}</h2>
          <p>
            <span className="font-heading text-4xl font-semibold">${proPlan.amount / 100}</span>
            <span className="ms-2 text-sm text-muted-foreground">{zh ? "一次性" : "one-time"}</span>
          </p>
          <ul className="space-y-2 text-sm text-foreground/85">
            <li className="flex items-start gap-2"><Check className="mt-0.5 size-4 shrink-0 text-info-verified" aria-hidden /><span>{zh ? `完整标准化 tools.json 与 tools.csv（含 ${evidenceCount} 条原文证据）` : `Normalized tools.json & tools.csv (${evidenceCount} verbatim receipts)`}</span></li>
            <li className="flex items-start gap-2"><Check className="mt-0.5 size-4 shrink-0 text-info-verified" aria-hidden /><span>{zh ? "开箱即用的本地 framestack-mcp (stdio) 包，适配 Claude Code 与 Cursor" : "Ready-to-run local framestack-mcp stdio pack for Claude Code & Cursor"}</span></li>
            <li className="flex items-start gap-2"><Check className="mt-0.5 size-4 shrink-0 text-info-verified" aria-hidden /><span>{zh ? "无 API 限流、无订阅扣费、含完整 Schema 文档" : "Zero rate limits, zero recurring billing, full schema docs"}</span></li>
          </ul>
          <button
            type="button"
            onClick={() => setModalPlan(proPlan)}
            className="btn-primary mt-auto rounded-full text-center text-sm"
          >
            {zh ? "立即购买 — $49" : "Get instant access — $49"}
            <ArrowRight className="size-4" aria-hidden />
          </button>
          <p className="text-xs text-muted-foreground">
            {zh ? "一次性买断，无自动续费；7 天 Schema 不符退款保障。" : "One-time purchase, no renewal; 7-day schema-match refund."}
          </p>
        </section>

        <section
          data-plan={annualPlan.id}
          className="panel flex min-w-0 flex-col gap-5 rounded-2xl p-6"
          aria-label={zh ? annualPlan.nameZh : annualPlan.name}
        >
          <div className="space-y-1">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
              {zh ? "团队年度通行证（不自动续费）" : "Annual pass · No auto-renew"}
            </p>
            <h2 className="h3 text-xl">{zh ? annualPlan.nameZh : annualPlan.name}</h2>
          </div>
          <p>
            <span className="font-heading text-4xl font-semibold">${annualPlan.amount / 100}</span>
            <span className="ms-2 text-sm text-muted-foreground">{zh ? "/年（一次性）" : "/year once"}</span>
          </p>
          <ul className="space-y-2 text-sm text-foreground/85">
            <li className="flex items-start gap-2"><Check className="mt-0.5 size-4 shrink-0 text-info-verified" aria-hidden /><span>{zh ? "包含当前完整 Pro 数据集与本地 MCP 包" : "Includes current Pro Dataset & local framestack-mcp pack"}</span></li>
            <li className="flex items-start gap-2"><Check className="mt-0.5 size-4 shrink-0 text-info-verified" aria-hidden /><span>{zh ? "含未来 4 次季度核验快照与变更 Diff 日志" : "4 quarterly verified catalog drops + structured diff changelogs"}</span></li>
            <li className="flex items-start gap-2"><Check className="mt-0.5 size-4 shrink-0 text-info-verified" aria-hidden /><span>{zh ? "团队内部研发与选型商业使用许可" : "Internal commercial team license (no auto-renew)"}</span></li>
          </ul>
          <button
            type="button"
            onClick={() => setModalPlan(annualPlan)}
            className="btn-secondary mt-auto rounded-full text-center text-sm hover:border-primary"
          >
            {zh ? "购买年度通行证 — $129" : "Buy annual pass — $129"}
            <ArrowRight className="size-4" aria-hidden />
          </button>
          <p className="text-xs text-muted-foreground">
            {zh ? "单次年度付费，不会自动扣款续订。" : "One-time annual pass; never auto-renews."}
          </p>
        </section>
      </div>

      <section aria-labelledby="schema-preview-title" className="panel flex flex-col gap-4 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              <Code2 className="size-4" aria-hidden />
              {zh ? "真实数据 Schema 预览" : "Live JSON schema preview"}
            </p>
            <h2 id="schema-preview-title" className="font-heading text-2xl font-semibold text-foreground">
              {zh ? "购买前直接检查真实字段结构" : "Inspect the exact record payload before you buy"}
            </h2>
          </div>
          <CopyButton text={sampleJson} label={zh ? "复制示例 JSON" : "Copy sample JSON"} copiedLabel={zh ? "已复制" : "Copied"} className="rounded-full" />
        </div>
        <pre dir="ltr" lang="en" className="max-h-80 overflow-auto rounded-xl border border-border/60 bg-background/70 p-4 font-mono text-xs leading-relaxed text-foreground/90 [unicode-bidi:isolate]">
          {sampleJson}
        </pre>
      </section>

      <section aria-labelledby="agent-spec-title" className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <h2 id="agent-spec-title" className="sr-only">{zh ? "结构化数据优势" : "Dataset capabilities"}</h2>
        <div className="panel flex flex-col gap-2 rounded-2xl p-5">
          <Database className="size-4 text-primary" aria-hidden />
          <h3 className="font-heading text-base font-semibold text-foreground">{zh ? "统一工具 Schema" : "Normalized tool schema"}</h3>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {zh ? "一致的字段覆盖控制面、自主程度、导出格式、托管方式与计费模式。" : "Consistent fields for control surface, autonomy, export formats, hosting, and pricing model."}
          </p>
        </div>
        <div className="panel flex flex-col gap-2 rounded-2xl p-5">
          <FileCheck2 className="size-4 text-info-verified" aria-hidden />
          <h3 className="font-heading text-base font-semibold text-foreground">{zh ? "附带官网原文引文" : "Verbatim vendor receipts"}</h3>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {zh ? "每个已核验属性均携带官网原文证据片段，让 Agent 选型可追溯。" : "Verified attributes carry archived sentences from official docs so agent reasoning stays auditable."}
          </p>
        </div>
        <div className="panel flex flex-col gap-2 rounded-2xl p-5">
          <Filter className="size-4 text-primary" aria-hidden />
          <h3 className="font-heading text-base font-semibold text-foreground">{zh ? "本地零延迟检索" : "Zero-latency local MCP"}</h3>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {zh ? "无需外部密钥或网络限流，直接在 Claude Code、Cursor 与 CI 中查询。" : "Query directly inside Claude Code, Cursor, or CI without external API keys or rate limits."}
          </p>
        </div>
        <div className="panel flex flex-col gap-2 rounded-2xl p-5">
          <GitCommitHorizontal className="size-4 text-primary" aria-hidden />
          <h3 className="font-heading text-base font-semibold text-foreground">{zh ? "显式核验日期" : "Explicit verification stamps"}</h3>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {zh ? "每条记录自带 verified_at 与空值标记，清楚区分“未核验”与“不支持”。" : "Every record carries verified_at and explicit blanks distinguishing Not verified from No."}
          </p>
        </div>
      </section>

      <section id="hosted-api" className="panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6">
        <div className="max-w-2xl space-y-1">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            {zh ? "即将推出 · 暂不收费" : "Roadmap · Waitlist only"}
          </p>
          <h2 className="h3 text-lg">{zh ? "需要托管计量 API 与实时变更 Webhook？" : "Need a hosted metered API & live change webhooks?"}</h2>
          <p className="text-sm text-muted-foreground">
            {zh
              ? "托管计量 API 与实时 Webhook 仍在开发中，我们不会对未上线功能预收费用。欢迎登记候补名单。"
              : "Hosted API metering and live webhooks are not billed until live. Join the early-access waitlist to be notified at launch."}
          </p>
        </div>
        <a href={waitlistMailto} className="btn-secondary rounded-full px-5 text-sm">
          {zh ? "加入托管 API 候补" : "Join Hosted API waitlist"}
        </a>
      </section>

      <section aria-labelledby="advisory-block-title" className="panel flex flex-col justify-between gap-6 rounded-2xl p-6 lg:flex-row lg:items-center">
        <div className="flex max-w-2xl flex-col gap-2">
          <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            <Briefcase className="size-3.5" aria-hidden />
            {zh ? "企业视频流水线与 MCP 咨询" : "Enterprise video pipeline & MCP advisory"}
          </p>
          <h2 id="advisory-block-title" className="font-heading text-2xl font-semibold text-foreground">
            {zh ? "需要定制 MCP 集成或大规模视频渲染架构评估？" : "Need architecture guidance on AI video APIs or custom MCP pipelines?"}
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {zh
              ? "ExGrowth LLC 面向工程与媒体团队提供独立的技术选型评审、Premiere/达芬奇/FFmpeg MCP 流水线设计与定制数据接入咨询。"
              : "ExGrowth LLC advises technical teams on unbiased video API stack selection, Premiere/Resolve/FFmpeg MCP server architecture, and custom catalog integrations."}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <a href={advisoryMailto} className="btn-primary rounded-full px-5 text-sm">
            {zh ? "发起企业咨询" : "Inquire about advisory"}
            <ArrowRight className="size-4" aria-hidden />
          </a>
          <CopyButton
            text={siteConfig.operator.email}
            label={zh ? "复制邮箱" : "Copy email"}
            copiedLabel={zh ? "已复制" : "Copied"}
            className="rounded-full"
          />
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
        <p>
          {zh ? "提交收录供人工审核始终免费。" : "Submitting a listing for review is always free."}{" "}
          <Link href={`${prefix}/submit`} className="text-primary underline">{zh ? "提交收录" : "Submit a listing"}</Link>
        </p>
        <p>
          {zh ? "想推广你的工具或购买 $49 快速收录详情包？" : "Want to promote your tool or book a $49 Fast-Track profile?"}{" "}
          <Link href={`${prefix}/sponsor`} className="text-primary underline">{zh ? "查看赞助与快速收录" : "View sponsor & Fast-Track slots"}</Link>
        </p>
      </div>
      {faq}
      <CheckoutIntakeModal
        open={Boolean(modalPlan)}
        onOpenChange={(isOpen) => {
          if (!isOpen) setModalPlan(null);
        }}
        plan={modalPlan}
        locale={locale}
        hubs={[]}
        paymentLinks={paymentLinks}
      />
    </div>
  );
}
