import Link from "next/link";
import GradientText from "@/components/GradientText";
import ShinyText from "@/components/ShinyText";
import { FacetDirectory } from "@/components/facet-directory";
import { FirstScreenPicks } from "@/components/sponsored-blocks";
import { HubNav } from "@/components/hub-nav";
import { SectionHeader } from "@/components/section-header";
import { hubs, tools, type FilterState } from "@/lib/catalog";
import { JsonLd, itemListSchema } from "@/lib/structured-data";
import type { Locale } from "@/lib/types";

export function HomeView({ locale, state }: { locale: Locale; state: FilterState }) {
  const zh = locale === "zh";
  const p = zh ? "/zh" : "";
  const mcp = tools.filter((t) => t.controlSurface.includes("mcp")).length;
  const evidence = tools.reduce((n, t) => n + Object.keys(t.evidence ?? {}).length, 0);
  const steps = zh
    ? [
        ["选分类", "从 11 个分类进入"],
        ["按属性筛选", "MCP、导出格式、免费档…"],
        ["看证据", "每个 ✓ 都有官网原文"],
      ]
    : [
        ["Pick a hub", "11 hubs, by job to be done"],
        ["Filter", "MCP, export format, free tier…"],
        ["Check the receipt", "every ✓ quotes the vendor page"],
      ];
  const stats: Array<[string, string]> = [
    [String(tools.length), zh ? "个工具" : "tools"],
    [String(mcp), zh ? "支持 MCP" : "with MCP"],
    [String(evidence), zh ? "条官网证据" : "evidence snippets"],
    [String(hubs.length), zh ? "个分类" : "hubs"],
  ];
  return (
    <div className="mx-auto flex max-w-content flex-col gap-14 px-4 py-10">
      <JsonLd
        data={itemListSchema(zh ? "AI Agent 视频剪辑工具" : "AI agent video editing tools", zh ? "/zh" : "/", tools.map((t) => ({ name: t.name, path: `${p}/tools/${t.slug}` })))}
      />

      {/* 1 · Hero */}
      <section className="grid items-center gap-8 lg:grid-cols-[1.15fr_1fr]">
        <div className="flex flex-col gap-5">
          <p className="meta">
            <ShinyText text={zh ? "AI Agent 视频剪辑 · 2026-11-04 核验" : "AI agent video editing · verified 2026-11-04"} color="#8B8B9A" shineColor="#22D3EE" speed={3} delay={4} />
          </p>
          <h1 className="h1">
            {zh ? (
              <>
                让 AI 剪片的工具，
                <br />
                <GradientText colors={["#A78BFA", "#22D3EE", "#A78BFA"]} animationSpeed={10}>每项都有官网证据</GradientText>
              </>
            ) : (
              <>
                AI agent video editing tools,{" "}
                <GradientText colors={["#A78BFA", "#22D3EE", "#A78BFA"]} animationSpeed={10}>with receipts.</GradientText>
              </>
            )}
          </h1>
          <p className="max-w-xl text-base text-muted-foreground sm:text-lg">
            {zh
              ? "对话式剪辑、Premiere/达芬奇/剪映 MCP、剪辑 API、自动粗剪、字幕与切片。没确认的字段就留空。"
              : "Chat editors, MCP servers for Premiere, Resolve and CapCut, editing APIs, auto rough cut, captions and clipping. If the vendor's page doesn't say it, we leave it blank."}
          </p>
          <div className="flex flex-wrap gap-3">
            <a href="#hubs" className="btn-primary">{zh ? "按分类浏览" : "Browse hubs"} ↓</a>
            <a href="#tools" className="btn-secondary">{zh ? "筛选全部工具" : "Filter all tools"}</a>
          </div>
          <dl className="grid max-w-xl grid-cols-4 gap-2 pt-2">
            {stats.map(([n, label]) => (
              <div key={label} className="flex flex-col">
                <dt className="sr-only">{label}</dt>
                <dd className="font-heading text-2xl font-semibold tabular-nums">{n}</dd>
                <span className="text-[11px] text-muted-foreground">{label}</span>
              </div>
            ))}
          </dl>
        </div>
        <figure aria-labelledby="howto" className="panel flex flex-col gap-3 p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={zh ? "/how-to-zh.webp" : "/how-to.webp"}
            width={640}
            height={400}
            alt={zh ? "FrameStack 使用演示：选择分类、勾选 MCP 筛选、打开工具页查看证据" : "FrameStack walkthrough: open a hub, tick the MCP filter, open a tool page with evidence"}
            className="w-full rounded-lg border border-border"
          />
          <figcaption>
            <p id="howto" className="sr-only">{zh ? "如何使用 FrameStack" : "How to use FrameStack"}</p>
            <ol className="grid grid-cols-3 gap-2">
              {steps.map(([title, body], i) => (
                <li key={title} className="flex flex-col gap-0.5 rounded-md bg-surface-2 p-2">
                  <span className="font-mono text-[10px] text-primary">0{i + 1}</span>
                  <span className="text-xs font-semibold">{title}</span>
                  <span className="text-[11px] leading-snug text-muted-foreground">{body}</span>
                </li>
              ))}
            </ol>
          </figcaption>
        </figure>
      </section>

      <FirstScreenPicks locale={locale} />

      {/* 2 · Hubs */}
      <section className="flex flex-col gap-5">
        <SectionHeader eyebrow={zh ? "第一步" : "Step 1"} title={zh ? "按分类浏览" : "Browse by hub"} desc={zh ? "每个分类有简答、对比表和常见问题。" : "Each hub opens with a short answer, a comparison table and an FAQ."} />
        <HubNav locale={locale} />
      </section>

      {/* 3 · Filters + results */}
      <section id="tools" className="flex scroll-mt-20 flex-col gap-5">
        <SectionHeader eyebrow={zh ? "第二步" : "Step 2"} title={zh ? "筛选全部工具" : "Filter all tools"} desc={zh ? "筛选条件保存在链接里，可直接分享。" : "Filters live in the URL, so any view is shareable."} />
        <FacetDirectory list={tools} state={state} basePath={zh ? "/zh" : "/"} locale={locale} />
      </section>

      <section className="panel flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1">
          <h2 className="h3 text-lg">{zh ? "收录你的工具" : "List your tool"}</h2>
          <p className="text-sm text-muted-foreground">
            {zh ? "免费提交工具，所有属性按官网证据审核。" : "Submit your tool for free. Every attribute is reviewed against official sources."}
          </p>
        </div>
        <Link href={zh ? "/zh/submit" : "/submit"} className="btn-secondary">
          {zh ? "提交收录" : "Submit a listing"} →
        </Link>
      </section>
    </div>
  );
}
