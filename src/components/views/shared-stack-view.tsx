"use client";

import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  GitCompare,
  GitFork,
  Layers,
  Link2,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { AttrBadge } from "@/components/attr-badge";
import { Crumbs } from "@/components/crumbs";
import { HotlinkImage, ToolLogoPad } from "@/components/hotlink-image";
import { StudioPoster } from "@/components/studio-poster";
import { TerminalCodeBlock } from "@/components/terminal-code-block";
import { VerificationRing } from "@/components/verification-ring";
import { localePrefix } from "@/i18n/config";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

const DAYLIGHT_SCOPE =
  "min-w-0 bg-[#F5F3EE] text-[#0F1115] [--background:43_26%_95%] [--foreground:220_18%_7%] [--card:0_0%_100%] [--card-foreground:220_18%_7%] [--muted:40_19%_91%] [--muted-foreground:220_10%_38%] [--border:38_18%_87%] [--primary:8_100%_56%] [--primary-foreground:0_0%_100%]";

export interface SerializedStackNode {
  step: string;
  stage: string;
  role: string;
  handoff?: string;
  slug: string;
  name: string;
  host: string;
  url: string;
  thumb: string | null;
  categories: string[];
  controlSurface: string[];
  exports: string[];
  openSource: boolean;
  freeTier: boolean | null;
  verifiedCount: number;
}

export interface SerializedSharedStack {
  id: string;
  title: string;
  notes: string;
  useCase: string;
  storage: "stateless" | "neon";
  estimatedMonthlyUsd: number | null;
  createdAt?: string;
  nodes: SerializedStackNode[];
  snippets: {
    mcpJson: string;
    cli: string;
    markdown: string;
  };
}

function isZhLocale(locale: Locale): boolean {
  return locale === "zh" || locale === "zh-Hant";
}

export function SharedStackView({
  stack,
  locale,
}: {
  stack: SerializedSharedStack;
  locale: Locale;
}) {
  const zh = isZhLocale(locale);
  const prefix = localePrefix(locale);
  const [copiedMd, setCopiedMd] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const totalReceipts = stack.nodes.reduce((sum, n) => sum + n.verifiedCount, 0);
  const forkHref = `${prefix}/recommend?q=${encodeURIComponent(stack.notes || stack.title)}&fork=${encodeURIComponent(stack.id)}`;
  const compareHref = `${prefix}/compare?tools=${encodeURIComponent(stack.nodes.map((n) => n.slug).join(","))}`;

  async function copyMarkdown() {
    try {
      await navigator.clipboard.writeText(stack.snippets.markdown);
      setCopiedMd(true);
      window.setTimeout(() => setCopiedMd(false), 1800);
    } catch {
      // Clipboard blocked
    }
  }

  async function copyPermalink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // Clipboard blocked
    }
  }

  return (
    <div className={cn(DAYLIGHT_SCOPE, "pb-20 pt-8 sm:pt-12")}>
      <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8">
        <Crumbs
          items={[
            { name: zh ? "首页" : "Home", href: prefix || "/" },
            { name: zh ? "工作流选型器" : "Stack Builder", href: `${prefix}/recommend` },
            { name: stack.title },
          ]}
        />

        {/* Header */}
        <header className="mt-5 flex flex-col gap-5 rounded-3xl border border-[#0F1115]/10 bg-white p-6 shadow-[0_12px_36px_-24px_rgba(15,17,21,0.18)] lg:flex-row lg:items-end lg:justify-between sm:p-8">
          <div className="max-w-2xl space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF3D1F]/25 bg-[#FFF1EE] px-3 py-1 font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#C82C13]">
                <Layers className="size-3" aria-hidden />
                {stack.nodes.length}-{zh ? "步共享工作流" : "Node Shared Stack"}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#0F8B5F]/20 bg-[#E9F6F0] px-2.5 py-1 font-mono text-[10.5px] font-semibold text-[#0F8B5F] tabular-nums">
                ✓ {totalReceipts} {zh ? "条官网证据" : "verified receipts"}
              </span>
              <span className="rounded-full border border-[#0F1115]/10 bg-[#F8F6F1] px-2.5 py-1 font-mono text-[10.5px] font-medium text-[#4A4F5A]">
                {stack.storage === "neon"
                  ? zh
                    ? "永久短链"
                    : "Neon Permalink"
                  : zh
                    ? "便携无状态链接"
                    : "Portable Link"}
              </span>
            </div>

            <h1 className="font-display text-[28px] font-bold leading-[1.1] tracking-[-0.03em] text-[#0F1115] sm:text-[38px]">
              {stack.title}
            </h1>

            {stack.notes ? (
              <p className="text-[15px] leading-relaxed text-[#4A4F5A]">{stack.notes}</p>
            ) : null}

            {stack.estimatedMonthlyUsd !== null ? (
              <p className="font-mono text-[12px] font-semibold text-[#0F1115]">
                {stack.estimatedMonthlyUsd === 0
                  ? zh
                    ? "预估成本：$0/月（开源 / 免费档）"
                    : "Est. cost: $0/mo (OSS / free tiers)"
                  : zh
                    ? `预估成本：约 $${stack.estimatedMonthlyUsd}/月（参考官网计费）`
                    : `Est. cost: ~$${stack.estimatedMonthlyUsd}/mo (directional)`}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={copyMarkdown}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#0F1115]/14 bg-[#F8F6F1] px-4 text-[12.5px] font-semibold text-[#0F1115] transition-colors hover:border-[#0F1115]"
            >
              {copiedMd ? <Check className="size-3.5 text-[#0F8B5F]" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
              <span>{copiedMd ? (zh ? "已复制 MD" : "Copied MD") : zh ? "复制 Markdown" : "Copy Markdown"}</span>
            </button>

            <button
              type="button"
              onClick={copyPermalink}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#0F1115]/14 bg-white px-4 text-[12.5px] font-semibold text-[#0F1115] transition-colors hover:border-[#0F1115]"
            >
              {copiedLink ? <Check className="size-3.5 text-[#0F8B5F]" aria-hidden /> : <Link2 className="size-3.5" aria-hidden />}
              <span>{copiedLink ? (zh ? "已复制链接" : "Copied Link") : zh ? "复制链接" : "Copy Link"}</span>
            </button>

            <Link
              href={forkHref}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#FF3D1F] px-5 text-[12.5px] font-semibold text-white shadow-[0_8px_20px_-10px_rgba(255,61,31,0.55)] transition-colors hover:bg-[#DF2B10]"
            >
              <GitFork className="size-3.5" aria-hidden />
              <span>{zh ? "复刻并自定义 →" : "Fork & Customize →"}</span>
            </Link>
          </div>
        </header>

        {/* Frozen Pipeline Cards */}
        <section
          aria-label={zh ? "工作流节点" : "Pipeline nodes"}
          className={cn(
            "mt-8 grid grid-cols-1 items-stretch gap-3",
            stack.nodes.length === 3
              ? "lg:grid-cols-[1fr_auto_1fr_auto_1fr]"
              : stack.nodes.length === 2
                ? "lg:grid-cols-[1fr_auto_1fr]"
                : "md:grid-cols-2 lg:grid-cols-3",
          )}
        >
          {stack.nodes.map((node, idx) => (
            <div key={`${node.slug}-${idx}`} className="contents">
              <article className="flex flex-col overflow-hidden rounded-3xl border border-[#0F1115]/10 bg-white shadow-[0_6px_24px_-16px_rgba(15,17,21,0.16)]">
                {/* Real 16:10 Cover + StudioPoster fallback */}
                <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#0F1115]/[0.07] bg-[#ECE8DF]">
                  <HotlinkImage
                    src={node.thumb}
                    alt={node.name}
                    width={520}
                    height={325}
                    eager={idx < 3}
                    className="size-full object-cover object-top"
                    fallback={
                      <StudioPoster
                        slug={node.slug}
                        name={node.name}
                        host={node.host}
                        categories={node.categories}
                        controlSurface={node.controlSurface}
                      />
                    }
                  />
                  <span className="absolute start-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.06em] text-[#FF3D1F] shadow-sm">
                    {node.stage}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2.5">
                    <Link
                      href={`${prefix}/tools/${node.slug}`}
                      className="group flex min-w-0 items-center gap-3"
                    >
                      <ToolLogoPad host={node.host} name={node.name} size={48} />
                      <div className="min-w-0">
                        <h2 className="truncate font-display text-[17px] font-bold leading-tight text-[#0F1115] group-hover:text-[#FF3D1F]">
                          {node.name}
                        </h2>
                        <p dir="ltr" className="truncate font-mono text-[11.5px] text-[#6B717E] [unicode-bidi:isolate]">
                          {node.host}
                        </p>
                      </div>
                    </Link>
                    <VerificationRing verified={node.verifiedCount} total={15} size={38} strokeWidth={3.8} />
                  </div>

                  <p className="mt-3 line-clamp-3 text-[13px] leading-[1.55] text-[#4A4F5A]">
                    {node.role}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {node.controlSurface.slice(0, 2).map((ctrl) => (
                      <AttrBadge key={ctrl} value={ctrl} locale={locale} kind="control" />
                    ))}
                    {node.exports.slice(0, 1).map((exp) => (
                      <AttrBadge key={exp} value={exp} locale={locale} kind="export" />
                    ))}
                    {node.openSource ? (
                      <AttrBadge value="free-oss" locale={locale} kind="price" />
                    ) : node.freeTier === true ? (
                      <AttrBadge value={zh ? "免费档" : "Free tier"} locale={locale} kind="price" raw />
                    ) : null}
                  </div>

                  {node.handoff ? (
                    <p className="mt-3 rounded-xl border border-[#0F1115]/[0.07] bg-[#F8F6F1] px-3 py-2 text-[11.5px] text-[#4A4F5A]">
                      <span className="font-mono font-semibold text-[#0F1115]">
                        {zh ? "衔接 → " : "Handoff → "}
                      </span>
                      {node.handoff}
                    </p>
                  ) : null}

                  <div className="mt-auto pt-4">
                    <div className="flex items-center justify-between gap-2 border-t border-[#0F1115]/[0.08] pt-3.5">
                    <Link
                      href={`${prefix}/tools/${node.slug}`}
                      className="inline-flex h-8 items-center gap-1 rounded-full border border-[#0F1115]/12 bg-[#F8F6F1] px-3 text-[11.5px] font-semibold text-[#0F1115] hover:border-[#0F1115]"
                    >
                      <span>{zh ? "查看证据档案" : "View Receipts"}</span>
                    </Link>
                    <a
                      href={`/go/${encodeURIComponent(node.slug)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 items-center gap-1 rounded-full bg-[#0F1115] px-3 text-[11.5px] font-semibold text-white hover:bg-[#FF3D1F]"
                    >
                      <span>{zh ? "访问官网" : "Visit"}</span>
                      <ArrowUpRight className="size-3" aria-hidden />
                    </a>
                    </div>
                  </div>
                </div>
              </article>

              {idx < stack.nodes.length - 1 && (stack.nodes.length === 2 || stack.nodes.length === 3) ? (
                <div aria-hidden className="flex items-center justify-center py-1 lg:px-0.5 lg:py-0">
                  <span className="grid size-8 place-items-center rounded-full border border-[#0F1115]/10 bg-white text-[#FF3D1F] shadow-sm">
                    <ArrowRight className="hidden size-4 lg:block rtl:rotate-180" />
                    <ArrowDown className="size-4 lg:hidden" />
                  </span>
                </div>
              ) : null}
            </div>
          ))}
        </section>

        {/* Recipe Console */}
        <section className="mt-8 space-y-4 rounded-3xl border border-[#0F1115]/10 bg-white p-5 shadow-[0_10px_30px_-20px_rgba(15,17,21,0.16)] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-[20px] font-bold text-[#0F1115]">
                {zh ? "可复制工作流配方" : "Copyable Workflow Recipe"}
              </h2>
              <p className="text-[13px] text-[#4A4F5A]">
                {zh
                  ? "包含已核验官方 MCP 端点、安装命令与 Markdown 文档。"
                  : "Verified endpoints, CLI setup commands, and Markdown documentation for this stack."}
              </p>
            </div>
            <Link
              href={compareHref}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#0F1115]/12 bg-[#F8F6F1] px-4 text-xs font-semibold text-[#0F1115] hover:border-[#0F1115]"
            >
              <GitCompare className="size-3.5" aria-hidden />
              <span>{zh ? "对比这些工具" : "Compare Tools"}</span>
            </Link>
          </div>

          <TerminalCodeBlock
            title={stack.title}
            copyLabel={zh ? "复制" : "Copy"}
            copiedLabel={zh ? "已复制" : "Copied"}
            tabs={[
              { id: "mcp", label: "MCP JSON", code: stack.snippets.mcpJson, language: "json" },
              { id: "cli", label: "CLI / Install", code: stack.snippets.cli, language: "bash" },
              { id: "md", label: "Markdown", code: stack.snippets.markdown, language: "text" },
            ]}
          />
        </section>
      </div>
    </div>
  );
}
