import Link from "next/link";
import { ArrowRight, Briefcase, CheckCircle2, FileSearch, Layers, Scale } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { siteConfig } from "@/config/site";
import { localePrefix } from "@/i18n/config";
import { formatTemplate, getDictionary } from "@/i18n/get-dictionary";
import { tools } from "@/lib/catalog";
import type { Locale } from "@/lib/types";

export function MethodologySummary({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const zh = locale === "zh";
  const p = localePrefix(locale);
  const evidenceCount = tools.reduce((sum, t) => sum + Object.keys(t.evidence ?? {}).length, 0);

  const pillars = [
    {
      icon: FileSearch,
      tone: "bg-[#EEF2FF] text-[#1E4DFF] border-[#1E4DFF]/18",
      title: zh ? "控制面与 MCP 原文证据" : "Control Surface & MCP Proof",
      body: zh
        ? "仅在厂商官网、文档或官方 README 明确出现对应语句时标记 ✓，并存档原文片段，人工剔除客服聊天或第三方插件误判。"
        : "Every MCP, API, CLI, SDK, and chat badge is backed by a quoted sentence from official docs or READMEs. False positives are pruned by hand.",
    },
    {
      icon: Layers,
      tone: "bg-[#FFF1EE] text-[#C82C13] border-[#FF3D1F]/18",
      title: zh ? "输出格式与 NLE 交接核验" : "Export & NLE Handoff Fidelity",
      body: zh
        ? "逐项核验是否支持导出至 Premiere XML、FCPXML、DaVinci Resolve 或 EDL，确保工程团队可评估真实后期回流能力。"
        : "Timeline exports (Premiere XML, FCPXML, Resolve, EDL) are checked per value so teams know whether AI edits stay trapped in MP4 or round-trip cleanly.",
    },
    {
      icon: CheckCircle2,
      tone: "bg-[#E9F6F0] text-[#0F8B5F] border-[#0F8B5F]/18",
      title: zh ? "定价与免费档透明度" : "Pricing & Free-Tier Receipts",
      body: zh
        ? "只有官方定价页明示免费方案或 API 费率时才会标注；前端脚本动态渲染或未公开的价格一律标为“未核验”，绝不臆测。"
        : "Free tiers and API rates appear only when explicitly stated on vendor pricing pages. Unconfirmed or JS-hidden figures stay marked Not verified.",
    },
    {
      icon: Scale,
      tone: "bg-[#FDF8EC] text-[#845600] border-[rgba(185,122,0,0.24)]",
      title: zh ? "编辑独立性与商业防火墙" : "Editorial Firewall",
      body: zh
        ? "自然排序、属性核验与 MCP/API 数据永不出售。赞助位仅限于明确标注 Sponsored 的首页版位，且 #1 永不售卖。"
        : "Organic order, verification checkmarks, and MCP/API metadata are never for sale. Sponsored homepage cards carry rel=\"sponsored\" and #1 is permanently off-limits.",
    },
  ];

  return (
    <section
      aria-labelledby="methodology-summary-title"
      className="flex flex-col gap-6 rounded-3xl border border-[rgba(15,17,21,0.08)] bg-white p-6 shadow-[0_12px_32px_-18px_rgba(15,17,21,0.1)] sm:p-8 lg:p-10"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[rgba(15,17,21,0.08)] pb-6">
        <div className="flex max-w-2xl flex-col gap-2">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#0F8B5F]">
            {dict.home.methodEyebrow}
          </p>
          <h2 id="methodology-summary-title" className="font-display text-2xl font-extrabold tracking-[-0.025em] text-[#0F1115] sm:text-3xl">
            {dict.home.methodTitle}
          </h2>
          <p className="text-[15px] leading-relaxed text-[#4A4F5A]">
            {formatTemplate(dict.home.methodDesc, { tools: tools.length, receipts: evidenceCount })}
          </p>
        </div>
        <Link href={`${p}/about#methodology`} className="btn-secondary rounded-full px-5 text-sm">
          {dict.home.methodCta}
          <ArrowRight className="size-4 rtl:rotate-180" aria-hidden />
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {pillars.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <div
              key={pillar.title}
              className="flex flex-col gap-2.5 rounded-2xl border border-[rgba(15,17,21,0.07)] bg-[#F8F6F1] p-5"
            >
              <div className="flex items-center gap-2.5">
                <span className={`grid size-8 shrink-0 place-items-center rounded-lg border ${pillar.tone}`}>
                  <Icon className="size-4" aria-hidden />
                </span>
                <h3 className="font-display text-[17px] font-bold text-[#0F1115]">{pillar.title}</h3>
              </div>
              <p className="text-[13.5px] leading-relaxed text-[#4A4F5A]">{pillar.body}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function EnterpriseAdvisoryCard({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const zh = locale === "zh";
  const p = localePrefix(locale);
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
      className="flex flex-col justify-between gap-6 rounded-3xl border border-[rgba(15,17,21,0.08)] bg-white p-6 shadow-[0_12px_32px_-18px_rgba(15,17,21,0.1)] sm:p-8 lg:flex-row lg:items-center"
    >
      <div className="flex max-w-2xl flex-col gap-2.5">
        <p className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#FF3D1F]">
          <Briefcase className="size-3.5" aria-hidden />
          {dict.home.advisoryEyebrow}
        </p>
        <h2
          id="enterprise-advisory-title"
          className="font-display text-2xl font-extrabold tracking-[-0.025em] text-[#0F1115] sm:text-3xl"
        >
          {dict.home.advisoryTitle}
        </h2>
        <p className="text-[15px] leading-relaxed text-[#4A4F5A]">{dict.home.advisoryDesc}</p>
      </div>
      <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row lg:flex-col">
        <a href={mailto} className="btn-primary rounded-full px-6 text-center text-sm">
          {dict.home.advisoryCta}
          <ArrowRight className="size-4 rtl:rotate-180" aria-hidden />
        </a>
        <div className="flex items-center justify-center gap-2">
          <Link href={`${p}/sponsor`} className="btn-secondary rounded-full px-5 text-sm">
            {dict.home.advisorySponsor}
          </Link>
          <CopyButton
            text={email}
            label={dict.ui.copy}
            copiedLabel={dict.ui.copied}
            className="rounded-full"
          />
        </div>
      </div>
    </section>
  );
}
