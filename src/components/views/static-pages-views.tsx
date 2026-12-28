import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Code2,
  Cpu,
  FileCheck2,
  FileSearch,
  GitCompareArrows,
  Layers,
  Megaphone,
  Scale,
  ShieldCheck,
} from "lucide-react";
import { BadgeBuilder } from "@/components/badge-builder";
import { Hero20 } from "@/components/blocks/hero-20";
import { CopyButton } from "@/components/copy-button";
import { Crumbs } from "@/components/crumbs";
import { NewsletterForm } from "@/components/newsletter-form";
import { siteConfig } from "@/config/site";
import { localePrefix, localizePath } from "@/i18n/config";
import { formatTemplate, getDictionary } from "@/i18n/get-dictionary";
import { hubs, tools } from "@/lib/catalog";
import { JsonLd, breadcrumbSchema } from "@/lib/structured-data";
import type { Locale } from "@/lib/types";

function mailtoHref(email: string, subject: string, bodyLines: string[]) {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join("\n"))}`;
}

export function AboutView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const zh = locale === "zh";
  const p = localePrefix(locale);
  const homePath = localizePath("/", locale);
  const { operator } = siteConfig;
  const evidence = tools.reduce((n, t) => n + Object.keys(t.evidence ?? {}).length, 0);
  const mcpCount = tools.filter((t) => t.controlSurface.includes("mcp")).length;
  const apiCount = tools.filter((t) => t.controlSurface.includes("api")).length;

  const rubric = [
    {
      icon: FileSearch,
      title: zh ? "1. 控制方式与 MCP 原文核验" : "1. Control Surface & MCP Verification",
      detail: zh
        ? "逐一检查厂商官网、API 文档与官方 GitHub README，确认是否真正支持 MCP 服务器、REST API、SDK、CLI、NLE 插件或对话式剪辑，人工剔除客服机器人或第三方非官方封装。"
        : "We inspect each vendor's homepage, API documentation, and official GitHub README to verify whether an agent can drive the tool via MCP server, REST API, SDK, CLI, NLE plugin, or chat interface. Support-chat widgets and unofficial third-party wrappers are removed manually.",
    },
    {
      icon: Layers,
      title: zh ? "2. 输出格式与专业 NLE 交接能力" : "2. Output & NLE Export Fidelity",
      detail: zh
        ? "区分仅导出成品 MP4 与支持回流 Premiere Pro、达芬奇 Resolve 或 Final Cut Pro 的工具。Premiere XML、FCPXML、EDL 与直写工程能力均需官网明确文档支撑。"
        : "Video teams need to know whether edits are locked inside rendered MP4 files or can round-trip into Adobe Premiere Pro, DaVinci Resolve, or Final Cut Pro. Premiere XML, FCPXML, EDL, and direct NLE export badges require explicit official-page confirmation.",
    },
    {
      icon: CheckCircle2,
      title: zh ? "3. 自主程度与官网扫描分层" : "3. Rendering, Autonomy & Architecture Scan",
      detail: zh
        ? "记录自主程度（协同、Agent 驱动、全自动等）、剪辑操作、输入格式与部署方式。来自官网初扫而尚未逐条引文核验的字段在详情页清晰标注“官网扫描”。"
        : "We document autonomy level (copilot vs. agentic vs. autopilot), supported edit operations, input formats, and hosting model (cloud, local, hybrid). Fields drawn from the official-page scan that have not been individually quote-verified are explicitly labeled as official-page scan.",
    },
    {
      icon: Scale,
      title: zh ? "4. 价格与免费档透明度" : "4. Pricing & Free-Tier Transparency",
      detail: zh
        ? "仅当官方价格页或文档以可读文字写明免费档或 API 费率时标记已核验；JS 动态隐藏、仅限销售询价或未写明的一律标注“未核验”，绝不猜测。"
        : "Free tiers and API pricing rates are marked verified only when written in readable text on the vendor's official pricing or docs page. When pricing is rendered dynamically by JavaScript, gated behind sales calls, or omitted, FrameStack displays Not verified rather than guessing.",
    },
  ];

  return (
    <article className="mx-auto flex max-w-content flex-col gap-12 px-4 py-10">
      <JsonLd
        data={breadcrumbSchema([
          { name: dict.ui.directory, path: homePath },
          { name: dict.ui.about, path: `${p}/about` },
        ])}
      />
      <Crumbs items={[{ name: dict.ui.directory, href: homePath }, { name: dict.ui.about }]} />

      <Hero20
        eyebrow={formatTemplate(dict.staticPages.aboutEyebrow, { date: siteConfig.verifiedOn })}
        title={dict.staticPages.aboutTitle}
        description={<p>{dict.staticPages.aboutLead}</p>}
        actions={
          <>
            <Link href={`${p}/tools`} className="btn-primary rounded-full">
              {formatTemplate(dict.home.browseAll, { count: tools.length })}
              <ArrowRight className="size-4 rtl:rotate-180" aria-hidden />
            </Link>
            <Link href={`${p}/submit`} className="btn-secondary rounded-full">
              {dict.nav.submit}
            </Link>
          </>
        }
        metrics={[
          { value: tools.length, label: dict.toolsIndex.toolsListed },
          { value: evidence, label: dict.tool.verifiedReceipts },
          { value: `${mcpCount} / ${apiCount}`, label: "MCP / API" },
          { value: hubs.length, label: dict.ui.hubs },
        ]}
      />

      <section id="methodology" aria-labelledby="methodology-heading" className="flex scroll-mt-24 flex-col gap-6">
        <div className="max-w-3xl space-y-2">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            {zh ? "核验准则" : "Audit rubric"}
          </p>
          <h2 id="methodology-heading" className="h2">
            {zh ? "属性是如何逐项核验的" : "How attributes are verified"}
          </h2>
          <p className="text-base leading-relaxed text-muted-foreground">
            {zh
              ? "我们在 2026 年 11 月 4 日对每款工具的官网首页、价格页、技术文档与官方 README 进行了首轮核验，后续新增工具与厂商更正均遵循同一证据优先准则。"
              : "On 4 November 2026 we audited each listed tool's official homepage, pricing page, documentation, and official README. Subsequent additions and vendor corrections follow the same evidence-first rubric."}
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {rubric.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="panel flex flex-col gap-3 rounded-2xl p-6">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-[rgba(15,17,21,0.08)] bg-[#F8F6F1] text-[#FF3D1F]">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <h3 className="font-heading text-lg font-semibold text-foreground">{item.title}</h3>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">{item.detail}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="firewall-heading" className="grid gap-6 lg:grid-cols-2">
        <div className="panel flex flex-col gap-3 rounded-2xl p-6">
          <div className="flex items-center gap-2 text-info-verified">
            <ShieldCheck className="size-5" aria-hidden />
            <h2 id="firewall-heading" className="font-heading text-2xl font-semibold text-foreground">
              {zh ? "编辑独立性与商业防火墙" : "Editorial independence & commercial firewall"}
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {zh ? (
              <>
                FrameStack 通过透明的 <Link href={`${p}/sponsor`}>极速收录与赞助版位（$19–$299）</Link> 以及企业视频流水线架构咨询维持独立运营。
              </>
            ) : (
              <>
                FrameStack is sustained through transparent <Link href={`${p}/sponsor`}>Launch Packs &amp; Sponsor slots ($19–$299)</Link>, plus enterprise video pipeline advisory. Our editorial firewall is absolute:
              </>
            )}
          </p>
          <ul className="list-disc space-y-2 ps-5 text-sm leading-relaxed text-muted-foreground">
            <li>{zh ? "工具提交收录免费，按队列对照官网证据审核。" : "Submitting a tool to the directory is free and reviewed against official pages in queue order."}</li>
            <li>{zh ? "赞助永不改变工具属性、核验勾号、自然排名、对比表或 MCP/API 数据输出。" : "Sponsorship never alters tool attributes, verification checkmarks, organic ranking, comparison tables, or MCP/API output."}</li>
            <li>{zh ? "所有赞助位均明确标注 Sponsored 并附带 rel=\"sponsored noopener\"，首屏占比不超过 30%，#1 永不售卖。" : "Sponsored placements are explicitly labeled Sponsored, carry rel=\"sponsored noopener\", never exceed 30% of the first screen, and Trending #1 is never for sale."}</li>
          </ul>
        </div>

        <div className="panel flex flex-col gap-3 rounded-2xl p-6">
          <h2 className="font-heading text-2xl font-semibold text-foreground">
            {zh ? "媒体外链与信息更正" : "Media handling & corrections"}
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {zh
              ? "演示视频均使用点击加载的官方 YouTube 嵌入，预览图直接外链厂商官网资源并标注来源，FrameStack 不转存厂商媒体文件。"
              : "Demo videos are official YouTube uploads embedded with a click-to-load player. Preview images are linked directly from the vendor's own servers with source attribution; FrameStack does not rehost vendor media."}
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {zh ? "若需更新 MCP 端点、API 定价或更正字段，请通过 " : "Send official URL updates via the "}
            <Link href={`${p}/submit`}>{dict.nav.submit}</Link>
            {zh ? " 或发邮件至 " : " or email "}
            <a href={`mailto:${operator.email}`}>{operator.email}</a>.
          </p>
          <div className="mt-auto flex flex-wrap gap-2 pt-2">
            <Link href={`${p}/sponsor`} className="btn-secondary rounded-full px-4 text-sm">
              {dict.nav.promote}
            </Link>
            <Link href={`${p}/contact`} className="btn-secondary rounded-full px-4 text-sm">
              {dict.ui.contact}
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="operator-heading" className="grid gap-6 border-t border-[rgba(15,17,21,0.08)] pt-8 md:grid-cols-2">
        <div className="flex flex-col gap-2 text-sm text-[#4A4F5A]">
          <h2 id="operator-heading" className="font-display text-2xl font-bold text-[#0F1115]">
            {zh ? "运营主体" : "Operator"}
          </h2>
          <p>
            FrameStack —{" "}
            <a className="text-[#1E4DFF] underline" href={operator.url} target="_blank" rel="noopener noreferrer">
              {operator.legalName}
            </a>{" "}
            ({operator.jurisdiction}).
          </p>
          <p>{operator.address.formatted}</p>
          <p>
            <a dir="ltr" className="text-[#1E4DFF] underline [unicode-bidi:isolate]" href={`mailto:${operator.email}`}>
              {operator.email}
            </a>
          </p>
        </div>

        <div className="flex flex-col gap-2 text-sm text-[#4A4F5A]">
          <h2 className="font-display text-2xl font-bold text-[#0F1115]">
            {zh ? "开源基础" : "Open-source foundation"}
          </h2>
          <p>
            MIT-licensed{" "}
            <a className="text-[#1E4DFF] underline" href="https://github.com/rohanpatriot/nextjs-directory-boilerplate" target="_blank" rel="noopener noreferrer">
              nextjs-directory-boilerplate
            </a>{" "}
            (Next.js, TypeScript, Tailwind CSS, shadcn/ui).
          </p>
        </div>
      </section>
    </article>
  );
}

export function BadgeView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const p = localePrefix(locale);
  const homePath = localizePath("/", locale);
  const options = tools
    .toSorted((a, b) => a.name.localeCompare(b.name))
    .map((t) => ({ slug: t.slug, name: t.name }));

  return (
    <div className="mx-auto flex max-w-content flex-col gap-10 px-4 py-10">
      <JsonLd
        data={breadcrumbSchema([
          { name: dict.ui.directory, path: homePath },
          { name: dict.ui.badge, path: `${p}/badge` },
        ])}
      />
      <Crumbs items={[{ name: dict.ui.directory, href: homePath }, { name: dict.ui.badge }]} />

      <Hero20
        eyebrow={dict.staticPages.badgeEyebrow}
        title={dict.staticPages.badgeTitle}
        description={<p>{dict.staticPages.badgeLead}</p>}
        actions={
          <>
            <Link href={`${p}/submit`} className="btn-secondary rounded-full px-5 text-sm">
              {dict.hub.submitFree}
            </Link>
            <Link href={`${p}/sponsor`} className="btn-primary rounded-full px-5 text-sm">
              {dict.hub.seeSponsorSlots}
            </Link>
          </>
        }
      />

      <BadgeBuilder tools={options} locale={locale} />
    </div>
  );
}

export function ContactView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const zh = locale === "zh";
  const p = localePrefix(locale);
  const homePath = localizePath("/", locale);
  const { operator } = siteConfig;

  const tracks = [
    {
      icon: Megaphone,
      title: zh ? "赞助与发布推广席位（$89–$299）" : "Vendor sponsorships & launch slots ($89–$299)",
      description: zh
        ? "首页 5 档巨幅精选（$199/30 天）、分类独占赞助（$89/30 天）或 Launch Surge 全案（$299）。"
        : "Homepage Featured Sponsor ($199/30d, max 2), exclusive Category Sponsor ($89/30d), or Launch Surge Bundle ($299).",
      primary: {
        href: mailtoHref(operator.email, "FrameStack Sponsorship Inquiry", [
          "Site: FrameStack",
          "Target placement (Featured $199 / Category $89 / Launch Surge $299 / Custom):",
          "Product name & URL:",
          "Preferred start window:",
        ]),
        label: zh ? "发邮件联系赞助团队" : "Email sponsorship desk",
      },
      secondary: { href: `${p}/sponsor`, label: dict.hub.seeSponsorSlots },
    },
    {
      icon: FileCheck2,
      title: zh ? "工具收录与官网属性更正" : "Tool listings & attribute corrections",
      description: zh
        ? "免费提交新工具，或发送官方文档 URL 以核验新增的 MCP 服务器、API 或免费档。"
        : "Submit a new AI video tool for free review, or send an official documentation URL to verify a newly launched MCP server, API, or free tier.",
      primary: {
        href: `${p}/submit`,
        label: dict.nav.submit,
        internal: true,
      },
      secondary: {
        href: mailtoHref(operator.email, "FrameStack Listing Correction", [
          "Tool name / FrameStack URL:",
          "Attribute to update:",
          "Official vendor page URL confirming the value:",
        ]),
        label: zh ? "发邮件提交更正" : "Email a correction",
      },
    },
    {
      icon: Code2,
      title: zh ? "极速上线与 Launch & GEO 包（$19–$49）" : "Express Dofollow & Launch Pack ($19–$49)",
      description: zh
        ? "5 分钟自动化极速上线、永久 dofollow 外链、永久零广告主页，以及 llms.txt 与 framestack-mcp 优先收录。"
        : "<5 min automated publish, permanent dofollow backlink, permanently Ad-Free profile, multilingual rich card, and priority llms.txt / framestack-mcp sync.",
      primary: {
        href: `${p}/sponsor#launch-packs`,
        label: zh ? "查看 Launch & GEO ($19–$49)" : "View Launch Packs ($19–$49)",
        internal: true,
      },
      secondary: {
        href: mailtoHref(operator.email, "FrameStack Launch Pack Inquiry", [
          "Site: FrameStack",
          "Product name & URL:",
          "Official docs / pricing / MCP / CLI URLs to verify:",
        ]),
        label: zh ? "购买前咨询" : "Ask before booking",
      },
    },
    {
      icon: Briefcase,
      title: zh ? "企业视频流水线与 MCP 架构咨询" : "Enterprise video pipeline & MCP advisory",
      description: zh
        ? "面向工程与媒体团队的视频 API 选型评估，以及 Premiere、达芬奇与 FFmpeg MCP 自动化工作流架构咨询。"
        : "Independent stack evaluation for engineering and media teams selecting video APIs or designing Premiere, Resolve, and FFmpeg MCP workflows.",
      primary: {
        href: mailtoHref(operator.email, "FrameStack Enterprise Video Pipeline & MCP Advisory", [
          "Company / Team:",
          "Current editing or rendering workflow:",
          "Target stack (MCP / Cloud Render API / NLE automation):",
          "Timeline & key questions:",
        ]),
        label: dict.home.advisoryCta,
      },
      secondary: { href: `${p}/about#methodology`, label: dict.home.methodCta },
    },
  ];

  return (
    <article className="mx-auto flex max-w-content flex-col gap-10 px-4 py-10">
      <JsonLd
        data={breadcrumbSchema([
          { name: dict.ui.directory, path: homePath },
          { name: dict.ui.contact, path: `${p}/contact` },
        ])}
      />
      <Crumbs items={[{ name: dict.ui.directory, href: homePath }, { name: dict.ui.contact }]} />

      <Hero20
        eyebrow={formatTemplate(dict.staticPages.contactEyebrow, { legal: operator.legalName })}
        title={dict.staticPages.contactTitle}
        description={
          <div className="flex flex-col gap-4">
            <p>{dict.staticPages.contactLead}</p>
            <div className="flex flex-wrap items-center gap-2">
              <a href={`mailto:${operator.email}`} className="btn-primary rounded-full px-5 text-sm">
                <span dir="ltr" className="[unicode-bidi:isolate]">{operator.email}</span>
                <ArrowRight className="size-4 rtl:rotate-180" aria-hidden />
              </a>
              <CopyButton text={operator.email} label={dict.ui.copy} copiedLabel={dict.ui.copied} className="rounded-full" />
            </div>
          </div>
        }
      />

      <section aria-label="Inquiry tracks" className="grid gap-4 md:grid-cols-2">
        {tracks.map((track) => {
          const Icon = track.icon;
          return (
            <div key={track.title} className="panel flex flex-col justify-between gap-4 rounded-2xl p-6">
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-[rgba(15,17,21,0.08)] bg-[#F8F6F1] text-[#FF3D1F]">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <h2 className="font-heading text-xl font-semibold text-foreground">{track.title}</h2>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">{track.description}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 border-t border-border/50 pt-4">
                {track.primary.internal ? (
                  <Link href={track.primary.href} className="btn-primary rounded-full px-4 py-2 text-sm">
                    {track.primary.label}
                    <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden />
                  </Link>
                ) : (
                  <a href={track.primary.href} className="btn-primary rounded-full px-4 py-2 text-sm">
                    {track.primary.label}
                    <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden />
                  </a>
                )}
                {track.secondary.href.startsWith("mailto:") ? (
                  <a href={track.secondary.href} className="btn-secondary rounded-full px-4 py-2 text-sm">
                    {track.secondary.label}
                  </a>
                ) : (
                  <Link href={track.secondary.href} className="btn-secondary rounded-full px-4 py-2 text-sm">
                    {track.secondary.label}
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </section>

      <section aria-labelledby="operator-contact-heading" className="rounded-2xl border border-[rgba(15,17,21,0.08)] bg-white p-6 text-sm text-[#4A4F5A] shadow-[0_10px_26px_-18px_rgba(15,17,21,0.1)]">
        <h2 id="operator-contact-heading" className="font-display text-lg font-bold text-[#0F1115]">
          {dict.footer.operatedBy} {operator.legalName}
        </h2>
        <p className="mt-1">{operator.jurisdiction}</p>
        <p className="mt-1">{operator.address.formatted}</p>
        <p className="mt-1">
          <a dir="ltr" className="text-[#1E4DFF] underline [unicode-bidi:isolate]" href={operator.url} target="_blank" rel="noopener noreferrer">
            {operator.url}
          </a>
        </p>
      </section>
    </article>
  );
}

export function NewsletterView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const zh = locale === "zh";
  const p = localePrefix(locale);
  const homePath = localizePath("/", locale);

  const pillars = [
    {
      icon: Cpu,
      title: zh ? "新上线的 MCP 服务器与 Agent 技能" : "New MCP servers & agent skills",
      body: zh
        ? "追踪 Premiere Pro、达芬奇 Resolve、剪映、FFmpeg 与云端编辑 API 官方发布的新 MCP 桥接。"
        : "Newly verified MCP bridges for Premiere Pro, DaVinci Resolve, CapCut, FFmpeg, and cloud editing APIs as vendors publish official docs.",
    },
    {
      icon: FileCheck2,
      title: zh ? "定价与能力变更记录" : "Pricing & capability diffs",
      body: zh
        ? "免费档、API 费率与 NLE 时间线导出（XML/FCPXML/EDL）的核验变更，每条均附官网原话链接。"
        : "Verified changes to free tiers, API rate cards, and NLE timeline exports (XML/FCPXML/EDL) — strictly linked to vendor receipts.",
    },
    {
      icon: GitCompareArrows,
      title: zh ? "技术架构拆解与并排对比" : "Stack teardowns & comparisons",
      body: zh
        ? "对比程序化视频框架、云端渲染 API 与对话式剪辑工具，无付费软文偏置。"
        : "Concise architecture notes comparing programmatic frameworks, render APIs, and chat editors without paid editorial bias.",
    },
  ];

  return (
    <div className="mx-auto flex max-w-content flex-col gap-10 px-4 py-10">
      <JsonLd
        data={breadcrumbSchema([
          { name: dict.ui.directory, path: homePath },
          { name: dict.ui.newsletter, path: `${p}/newsletter` },
        ])}
      />
      <Crumbs items={[{ name: dict.ui.directory, href: homePath }, { name: dict.ui.newsletter }]} />

      <Hero20
        eyebrow={dict.staticPages.newsletterEyebrow}
        title={dict.staticPages.newsletterTitle}
        description={<p>{dict.staticPages.newsletterLead}</p>}
        aside={
          <div className="rounded-2xl border border-[rgba(15,17,21,0.08)] bg-[#F8F6F1] p-5">
            <p className="mb-3 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#FF3D1F]">
              {zh ? "加入早期候补名单" : "Reserve your spot"}
            </p>
            <NewsletterForm />
          </div>
        }
      />

      <section aria-label="Newsletter topics" className="grid gap-4 md:grid-cols-3">
        {pillars.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <div key={pillar.title} className="panel flex flex-col gap-2.5 rounded-2xl p-5">
              <span className="grid size-8 place-items-center rounded-lg border border-[rgba(15,17,21,0.08)] bg-[#F8F6F1] text-[#FF3D1F]">
                <Icon className="size-4" aria-hidden />
              </span>
              <h2 className="font-heading text-lg font-semibold text-foreground">{pillar.title}</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">{pillar.body}</p>
            </div>
          );
        })}
      </section>

      <p className="text-sm text-muted-foreground">
        <Link href={`${p}/sponsor`} className="text-primary underline">
          {dict.nav.promote}
        </Link>
      </p>
    </div>
  );
}

export function PrivacyView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const zh = locale === "zh";
  const p = localePrefix(locale);
  const homePath = localizePath("/", locale);
  const { operator } = siteConfig;

  return (
    <article className="mx-auto flex max-w-reading flex-col gap-4 rounded-3xl border border-[rgba(15,17,21,0.08)] bg-white p-6 shadow-[0_12px_32px_-18px_rgba(15,17,21,0.1)] my-8 sm:p-10">
      <JsonLd
        data={breadcrumbSchema([
          { name: dict.ui.directory, path: homePath },
          { name: dict.ui.privacy, path: `${p}/privacy` },
        ])}
      />
      <Crumbs items={[{ name: dict.ui.directory, href: homePath }, { name: dict.ui.privacy }]} />
      <h1 className="font-heading text-4xl font-semibold">{dict.staticPages.privacyTitle}</h1>
      <p>{zh ? "最近更新：2026 年 12 月 11 日。" : "Last updated 11 December 2026."}</p>
      {zh ? (
        <>
          <p>
            FrameStack（framestack.tools）是由 <strong>{operator.legalName}</strong>（{operator.jurisdiction}，办公地址：{operator.address.formatted}，
            <a className="underline" href={operator.url} target="_blank" rel="noopener noreferrer">exgrowth.tech</a>）运营的公开工具目录。浏览目录无需注册账号，基础提交收录免费。
          </p>
          <p>
            通过 <code>/submit</code> 提交收录申请时，表单数据会通过 Resend 发送至编辑收件箱（<code>{operator.email}</code>），仅用于核验官网信息、处理收录与防垃圾过滤，绝不向第三方出售或出租邮箱。
          </p>
          <p>
            所有付费订单（极速 Dofollow、Launch &amp; GEO、分类/全站赞助、组合全案与 Pro 数据集，价格 $19–$499 一次性买断）均由 <a className="underline" href="https://stripe.com/privacy" target="_blank" rel="noopener noreferrer">Stripe</a> 安全处理。{operator.legalName} 不存储任何银行卡信息。
          </p>
          <p>
            我们仅在部分免费目录与对比页底部以手动方式展示 Google AdSense（<code>pub-1268086029305913</code>），首页、推广/提交/数据集与已付费或赞助页面保持无广告；并使用无 Cookie 的 Vercel Web Analytics 统计访问量。
          </p>
          <h2 className="mt-2 font-heading text-2xl font-semibold">隐私请求与联系</h2>
          <p>
            如需查阅、更正或删除相关信息，请致信{" "}
            <a className="text-primary underline" href={`mailto:${operator.email}`}>{operator.email}</a>。
          </p>
        </>
      ) : (
        <>
          <p>
            FrameStack (framestack.tools) is a public directory operated by{" "}
            <strong>{operator.legalName}</strong> ({operator.jurisdiction}), with its principal office at{" "}
            {operator.address.formatted} (
            <a className="underline" href={operator.url} target="_blank" rel="noopener noreferrer">
              exgrowth.tech
            </a>
            ). {operator.legalName} is the data controller for personal information collected through FrameStack. You do not need an account to browse the directory, and vendor listings are free.
          </p>
          <p>
            If you apply for a listing via <code>/submit</code>, your submission payload is dispatched via{" "}
            <a className="underline" href="https://resend.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer">Resend</a> directly to our editorial inbox (<code>{operator.email}</code>). We use these records solely to verify eligibility against public vendor pages under our{" "}
            <Link className="text-primary underline" href={`${p}/terms#review-policy`}>Listing &amp; Editorial Review Policy</Link> and prevent spam. We never sell or rent submission emails to third parties.
          </p>
          <p>
            Paid checkouts (Express Dofollow &amp; Ad-Free, Launch &amp; GEO Pack, Category &amp; Featured Sponsor Slots, Launch Surge Bundle, Quarterly Pass, Agency 5-Pack, and Pro Catalog Dataset &amp; Local MCP) are processed by{" "}
            <a className="underline" href="https://stripe.com/privacy" target="_blank" rel="noopener noreferrer">Stripe</a> under PCI-DSS standards. {operator.legalName} never receives or stores raw card numbers.
          </p>
          <p>
            We use Google AdSense (publisher ID <code>pub-1268086029305913</code>, declared in <code>/ads.txt</code>) exclusively in manual, lower-fold display slots on selected free directory, hub, comparison, and alternatives pages (Auto Ads are disabled). Our homepage, checkout/submission/sponsor/data pages, legal pages, and paid, sponsored, or affiliate-partnered tool profiles are kept ad-free. For visitors in the EEA, UK, and Switzerland, a Google-certified IAB TCF v2.2 CMP manages consent.
          </p>
          <p>
            We use cookieless Vercel Web Analytics to count page views. Selected software vendors carry disclosed affiliate partner links (<code>rel=&quot;sponsored noopener&quot;</code> via <code>/go/[slug]</code>), which never affect organic rankings or verified catalog attributes.
          </p>
          <h2 className="mt-2 font-heading text-2xl font-semibold">Contact &amp; Privacy Requests</h2>
          <p>
            To request access to, correction of, or deletion of your information, contact {operator.legalName} at{" "}
            <a dir="ltr" className="text-primary underline [unicode-bidi:isolate]" href={`mailto:${operator.email}`}>
              {operator.email}
            </a>{" "}
            or by mail at {operator.legalName}, {operator.address.formatted}.
          </p>
        </>
      )}
    </article>
  );
}

export function TermsView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const zh = locale === "zh";
  const p = localePrefix(locale);
  const homePath = localizePath("/", locale);
  const { operator } = siteConfig;

  return (
    <article className="mx-auto flex max-w-reading flex-col gap-4 rounded-3xl border border-[rgba(15,17,21,0.08)] bg-white p-6 shadow-[0_12px_32px_-18px_rgba(15,17,21,0.1)] my-8 sm:p-10">
      <JsonLd
        data={breadcrumbSchema([
          { name: dict.ui.directory, path: homePath },
          { name: dict.ui.terms, path: `${p}/terms` },
        ])}
      />
      <Crumbs items={[{ name: dict.ui.directory, href: homePath }, { name: dict.ui.terms }]} />
      <h1 className="font-heading text-5xl">{dict.staticPages.termsTitle}</h1>
      <p>{zh ? "最近更新：2026 年 12 月 12 日。" : "Last updated 12 December 2026."}</p>
      {zh ? (
        <>
          <p>
            FrameStack（framestack.tools）是由 <strong>{operator.legalName}</strong>（{operator.jurisdiction}，办公地址：{operator.address.formatted}）运营的公开工具参考目录。访问或使用本站即表示你同意本条款。
          </p>
          <p>
            所有名称、Star 数、协议与价格均为页面所示核验日期的公开页面快照，不构成 {operator.legalName} 或厂商的正式报价或背书。
          </p>
          <p>
            免费目录浏览与免费提交收录始终免费。{operator.legalName} 提供的独立商业方案覆盖 $19–$299（及季度/代理组合）：Express Dofollow 与零广告解锁（$29 / 认领特惠 $19）、Launch &amp; GEO 增长包（$49 一次性，不自动续费）、分类独占赞助（$89 / 30 天）、全站精选赞助位（$199 / 30 天，全站限 2 席，不自动续费）、Launch Surge 爆发全案（$299 一次性）以及 Pro 数据集（$49 / $129）。
          </p>
          <h2 id="review-policy" className="mt-4 scroll-mt-24 font-heading text-2xl font-semibold">
            上架与编辑审核细则
          </h2>
          <ul className="list-disc space-y-1.5 ps-5">
            <li>
              <strong>3 项准入标准：</strong>（1）具备可验证的 Agent / 程序化接口（MCP/API/CLI/SDK/Skill/NLE 插件）或专用视频编辑功能；（2）提供免登录公开文档与价格页（或开源协议）支撑至少 3 项官网证据；（3）全部链接有效无 404。
            </li>
            <li>
              <strong>免费队列：</strong>按月批次审核（无 SLA），使用 <code>rel=&quot;nofollow ugc&quot;</code> 外链。
            </li>
            <li>
              <strong>付费方案编辑防火墙：</strong>购买 Launch &amp; GEO（$49）、Express Dofollow（$19/$29）、分类独占（$89/30 天）、全站精选赞助（$199/30 天）或 Launch Surge（$299）均不购买自然排序、虚构核验勾号或不符合准入标准产品的强行通过。
            </li>
          </ul>
          <h2 className="mt-2 font-heading text-2xl font-semibold">计费、退款与取消政策</h2>
          <ul className="list-disc space-y-1.5 ps-5">
            <li>
              <strong>全站精选赞助位（$199 / 30 天）与分类独占赞助（$89 / 30 天）：</strong>素材或产品上线前未通过准入审核 100% 原路退款；已上线期间如发生未展示天数按日比例退款。
            </li>
            <li>
              <strong>Launch &amp; GEO（$49）、Express Dofollow（$19/$29）与 Launch Surge（$299）：</strong>若产品不符合准入标准，3 个工作日内 100% 原路退款。
            </li>
          </ul>
          <p>
            如需退款、更正或下架，请附 Stripe 收据编号致信{" "}
            <a className="text-primary underline" href={`mailto:${operator.email}`}>{operator.email}</a>。
          </p>
        </>
      ) : (
        <>
          <p>
            FrameStack (framestack.tools) is a reference directory operated by{" "}
            <strong>{operator.legalName}</strong> ({operator.jurisdiction}), with its principal office at{" "}
            {operator.address.formatted} (
            <a className="underline" href={operator.url} target="_blank" rel="noopener noreferrer">
              exgrowth.tech
            </a>
            ). By accessing or using FrameStack, you agree to these Terms of Service.
          </p>
          <p>
            Names, star counts, licenses, and prices are snapshots from public pages on the date shown on each listing. Do not treat a figure here as a quote, an invoice, or an offer from {operator.legalName} or the vendor.
          </p>
          <p>
            Listings are not endorsements. Community MCP servers are not the vendor of the desktop app they drive. Open-source licenses apply to those projects, not to FrameStack&apos;s summaries.
          </p>
          <p>
            Vendor submissions and human directory browsing are free. Separate one-time commercial products offered by {operator.legalName} range from $19–$299 (plus multi-month/agency packs) with zero auto-renewal: Express Dofollow &amp; Ad-Free ($29, or $19 claim/OTO), Launch &amp; GEO Pack ($49 one-time), Category Sponsor ($89 for 30 days), Featured Sponsor Slot ($199 for 30 days, max 2 site-wide), Launch Surge Bundle ($299 one-time), Quarterly Pass ($499 / 90 days), Agency 5-Pack ($179), and Developer Dataset packs ($49 / $129). Some outbound links may include disclosed affiliate tracking links that never influence organic rankings or verified attributes.
          </p>
          <h2 id="review-policy" className="mt-4 scroll-mt-24 font-heading text-2xl font-semibold">
            Listing &amp; Editorial Review Policy
          </h2>
          <ul className="list-disc space-y-1.5 ps-5">
            <li>
              <strong>3-Point Eligibility &amp; Rejection Criteria:</strong> Submitted products must (1) expose a verifiable agent/programmatic interface (<code>MCP</code>, <code>API</code>, <code>CLI</code>, <code>SDK</code>, <code>Agent Skill</code>, or <code>NLE plugin</code>) or be a dedicated video editor with publicly documented edit operations and export formats; (2) provide login-free public docs AND a live pricing page (or open-source license) supporting at least 3 primary-source evidence checks; and (3) link only live, non-404 URLs. Closed generic web wrappers, dead URLs, deceptive clones, and off-topic sites are rejected regardless of payment status.
            </li>
            <li>
              <strong>Free Listing Queue:</strong> Free submissions on <code>/submit</code> enter bi-weekly/monthly review batches (2–3 weeks, no guaranteed SLA) and publish with <code>rel=&quot;nofollow ugc&quot;</code>. Adding our optional{" "}
              <Link className="text-primary underline" href={`${p}/badge`}>Listed on FrameStack badge</Link> moves eligible free submissions to the weekly queue without guaranteeing approval.
            </li>
            <li>
              <strong>Editorial Firewall on Paid Plans:</strong> Purchasing Express Dofollow ($19/$29), Launch &amp; GEO Pack ($49), Category Sponsor ($89/30d), Featured Sponsor Slot ($199/30d), or Launch Surge Bundle ($299) delivers automated fulfillment, permanent <code>dofollow</code> links where applicable, Ad-Free profiles, or labeled Sponsored placements (<code>rel=&quot;sponsored noopener&quot;</code>). Payment never buys approval of ineligible tools, fabricated checkmarks, or higher organic rank.
            </li>
            <li>
              <strong>Corrections &amp; Delisting:</strong> Vendors or copyright holders may request factual updates or removal anytime by emailing{" "}
              <a className="text-primary underline" href={`mailto:${operator.email}`}>{operator.email}</a> with public source links.
            </li>
          </ul>
          <h2 className="mt-2 font-heading text-2xl font-semibold">Billing, Refunds &amp; Cancellations</h2>
          <p>
            All paid products are one-time purchases with zero automatic renewal. Payments are processed by Stripe and include a downloadable receipt.
          </p>
          <ul className="list-disc space-y-1.5 ps-5">
            <li>
              <strong>Featured Sponsor Slot ($199 / 30d) &amp; Category Sponsor ($89 / 30d):</strong> 100% refund if submitted creative or tool fails eligibility review before launch; pro-rated refund for any calendar days a paid placement is not displayed.
            </li>
            <li>
              <strong>Launch &amp; GEO Pack ($49), Express Dofollow ($19/$29) &amp; Launch Surge ($299):</strong> 100% refund within 3 business days if the submitted tool does not meet eligibility criteria.
            </li>
          </ul>
          <p>
            To request a refund or invoice adjustment, email{" "}
            <a dir="ltr" className="text-primary underline [unicode-bidi:isolate]" href={`mailto:${operator.email}`}>
              {operator.email}
            </a>{" "}
            with your Stripe receipt number.
          </p>
          <h2 className="mt-2 font-heading text-2xl font-semibold">Governing Law</h2>
          <p>
            These Terms of Service are governed by the laws of the {operator.governingLaw}, without regard to conflict of law principles.
          </p>
        </>
      )}
    </article>
  );
}

export function LocalizedNotFoundView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const homePath = localizePath("/", locale);
  const p = localePrefix(locale);
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">404</p>
      <h1 className="h2">{dict.staticPages.notFoundTitle}</h1>
      <p className="text-sm text-muted-foreground">{dict.staticPages.notFoundDesc}</p>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        <Link href={`${p}/tools`} className="btn-primary rounded-full text-sm">
          {dict.staticPages.backToTools}
        </Link>
        <Link href={`${homePath}#hubs`} className="btn-secondary rounded-full text-sm">
          {dict.staticPages.browseHubs}
        </Link>
      </div>
    </div>
  );
}
