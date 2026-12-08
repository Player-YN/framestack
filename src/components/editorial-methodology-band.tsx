import Link from "next/link";
import { ArrowRight, Briefcase, CheckCircle2, FileSearch, Layers, Scale } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { siteConfig } from "@/config/site";
import { tools } from "@/lib/catalog";
import type { Locale } from "@/lib/types";

export function MethodologySummary({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const p = zh ? "/zh" : "";
  const evidenceCount = tools.reduce((sum, t) => sum + Object.keys(t.evidence ?? {}).length, 0);

  const pillars = [
    {
      icon: FileSearch,
      title: zh ? "控制面与 MCP 原文证据" : "Control Surface & MCP Proof",
      body: zh
        ? "仅在厂商官网、文档或官方 README 明确出现对应语句时标记 ✓，并存档原文片段，人工剔除客服聊天或第三方插件误判。"
        : "Every MCP, API, CLI, SDK, and chat badge is backed by a quoted sentence from official docs or READMEs. False positives are pruned by hand.",
    },
    {
      icon: Layers,
      title: zh ? "输出格式与 NLE 交接核验" : "Export & NLE Handoff Fidelity",
      body: zh
        ? "逐项核验是否支持导出至 Premiere XML、FCPXML、DaVinci Resolve 或 EDL，确保工程团队可评估真实后期回流能力。"
        : "Timeline exports (Premiere XML, FCPXML, Resolve, EDL) are checked per value so teams know whether AI edits stay trapped in MP4 or round-trip cleanly.",
    },
    {
      icon: CheckCircle2,
      title: zh ? "定价与免费档透明度" : "Pricing & Free-Tier Receipts",
      body: zh
        ? "只有官方定价页明示免费方案或 API 费率时才会标注；前端脚本动态渲染或未公开的价格一律标为“未核验”，绝不臆测。"
        : "Free tiers and API rates appear only when explicitly stated on vendor pricing pages. Unconfirmed or JS-hidden figures stay marked Not verified.",
    },
    {
      icon: Scale,
      title: zh ? "编辑独立性与商业防火墙" : "Editorial Firewall",
      body: zh
        ? "自然排序、属性核验与 MCP/API 数据永不出售。赞助位仅限于明确标注 Sponsored 的首页版位，且 #1 永不售卖。"
        : "Organic order, verification checkmarks, and MCP/API metadata are never for sale. Sponsored homepage cards carry rel=\"sponsored\" and #1 is permanently off-limits.",
    },
  ];

  return (
    <section
      aria-labelledby="methodology-summary-title"
      className="flex flex-col gap-6 rounded-3xl border border-border/70 bg-surface-1 p-6 sm:p-8 lg:p-10"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border/60 pb-6">
        <div className="flex max-w-2xl flex-col gap-2">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-info-verified">
            {zh ? "编辑与核验基准" : "Editorial & benchmark methodology"}
          </p>
          <h2 id="methodology-summary-title" className="h2">
            {zh ? "为什么工程团队信任 FrameStack 的字段" : "Built like a specification sheet, not a hype list"}
          </h2>
          <p className="text-base leading-relaxed text-muted-foreground">
            {zh
              ? `目录中 ${tools.length} 款工具共附带 ${evidenceCount} 条官网原文片段。找不到原文的字段宁可留空，也不替厂商补写。`
              : `Across ${tools.length} tools and ${evidenceCount} archived vendor quotes, every checkmark traces to an official page — and every blank tells you what the vendor has not documented publicly.`}
          </p>
        </div>
        <Link
          href={`${p}/about#methodology`}
          className="btn-secondary rounded-full px-5 text-sm"
        >
          {zh ? "查看完整评测方法" : "Full methodology & rubric"}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {pillars.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <div
              key={pillar.title}
              className="flex flex-col gap-2.5 rounded-2xl border border-border/60 bg-background/45 p-5"
            >
              <div className="flex items-center gap-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-border/70 bg-surface-2 text-primary">
                  <Icon className="size-4" aria-hidden />
                </span>
                <h3 className="font-heading text-lg font-semibold text-foreground">{pillar.title}</h3>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">{pillar.body}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function EnterpriseAdvisoryCard({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const p = zh ? "/zh" : "";
  const email = siteConfig.operator.email;
  const subject = zh
    ? "FrameStack 企业视频流水线 / MCP 架构咨询"
    : "FrameStack Enterprise Video Pipeline & MCP Advisory Inquiry";
  const body = zh
    ? [
        "公司 / 团队：",
        "当前视频剪辑或渲染场景：",
        "目标技术栈（MCP / API / Premiere / Resolve / 自建渲染）：",
        "预计上线时间与主要诉求：",
      ].join("\n")
    : [
        "Company / Team:",
        "Video pipeline or editing use case:",
        "Target stack (MCP / Cloud Render API / Premiere / Resolve / Custom):",
        "Timeline and key architecture questions:",
      ].join("\n");
  const mailto = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return (
    <section
      aria-labelledby="enterprise-advisory-title"
      className="flex flex-col justify-between gap-6 rounded-3xl border border-border/70 bg-surface-1 p-6 sm:p-8 lg:flex-row lg:items-center"
    >
      <div className="flex max-w-2xl flex-col gap-2.5">
        <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          <Briefcase className="size-3.5" aria-hidden />
          {zh ? "企业咨询与 Agent 数据接入" : "Enterprise pipeline advisory & agent data"}
        </p>
        <h2 id="enterprise-advisory-title" className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          {zh
            ? "正在为团队选型 AI 视频 API、MCP 服务或自动化剪辑流水线？"
            : "Architecting an AI video pipeline or MCP editing workflow for your team?"}
        </h2>
        <p className="text-base leading-relaxed text-muted-foreground">
          {zh
            ? "ExGrowth LLC 提供面向工程团队的视频工具栈选型评审、MCP 集成架构咨询，以及面向 AI Agent 的结构化目录数据接入。"
            : "ExGrowth LLC advises engineering and media teams on video API stack selection, custom Premiere/Resolve/FFmpeg MCP architectures, and structured agent-ready catalog feeds."}
        </p>
      </div>
      <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row lg:flex-col">
        <a href={mailto} className="btn-primary rounded-full px-6 text-center text-sm">
          {zh ? "发起架构咨询" : "Request pipeline advisory"}
          <ArrowRight className="size-4" aria-hidden />
        </a>
        <div className="flex items-center justify-center gap-2">
          <Link href={`${p}/pricing`} className="btn-secondary rounded-full px-5 text-sm">
            {zh ? "查看 Agent MCP/API 方案" : "Agent MCP/API plans"}
          </Link>
          <CopyButton
            text={email}
            label={zh ? "复制邮箱" : "Copy email"}
            copiedLabel={zh ? "已复制" : "Copied"}
            className="rounded-full"
          />
        </div>
      </div>
    </section>
  );
}
