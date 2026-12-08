import Link from "next/link";
import { ArrowRight, Code2, Cpu, Film, ShieldCheck } from "lucide-react";
import { siteConfig } from "@/config/site";
import { hubs, tools } from "@/lib/catalog";
import type { Locale } from "@/lib/types";

const NLE_EXPORT_KEYS = new Set(["xml-premiere", "fcpxml", "edl", "xml", "premiere", "resolve", "fcp"]);

export function WorkflowTracks({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const p = zh ? "/zh" : "";

  const mcpCount = tools.filter((t) => t.controlSurface.includes("mcp")).length;
  const apiCount = tools.filter((t) => t.controlSurface.includes("api")).length;
  const cliCount = tools.filter((t) => t.controlSurface.includes("cli")).length;
  const nleCount = tools.filter(
    (t) =>
      t.controlSurface.includes("plugin") ||
      t.controlSurface.includes("chat") ||
      t.exports.some((e) => NLE_EXPORT_KEYS.has(e)),
  ).length;
  const evidenceCount = tools.reduce((sum, t) => sum + Object.keys(t.evidence ?? {}).length, 0);

  const tracks = [
    {
      index: "01",
      icon: Cpu,
      badge: zh ? `${mcpCount} 个已核验 MCP` : `${mcpCount} MCP-verified`,
      title: zh ? "MCP Agent 自动化流水线" : "MCP Agent Pipeline",
      bestFor: zh
        ? "适合 Claude Code、Codex、Cursor 等编程与多步 Agent，通过标准工具调用驱动剪辑时间线。"
        : "Built for Claude Code, Codex, Cursor, and autonomous agents driving timelines via typed tool calls.",
      tradeoff: zh
        ? "关注点：本地 vs 远程托管、Premiere/达芬奇/FFmpeg 控制粒度、错误可恢复性。"
        : "Verify first: local vs. hosted MCP endpoints, NLE bridge reliability, and deterministic tool schemas.",
      primary: {
        href: `${p}/tools?control=mcp#directory`,
        label: zh ? "筛选全部 MCP 工具" : "Filter MCP tools",
      },
      secondary: {
        href: `${p}/category/mcp-servers`,
        label: zh ? "MCP 服务器分类" : "MCP servers hub",
      },
    },
    {
      index: "02",
      icon: Code2,
      badge: zh ? `${apiCount} 个 API · ${cliCount} 个 CLI` : `${apiCount} APIs · ${cliCount} CLIs`,
      title: zh ? "程序化渲染 API 与代码框架" : "Programmatic API & Code",
      bestFor: zh
        ? "适合后端批量生成视频、SaaS 自动化渲染、以及用 React / HTML / Python 将视频视为代码管理的团队。"
        : "Built for headless batch rendering, SaaS video pipelines, and engineering teams treating video as code.",
      tradeoff: zh
        ? "关注点：云端并发渲染、开源许可边界、以及官方价格页是否明示按量计费。"
        : "Verify first: cloud vs. self-hosted render workers, license terms, and published per-minute API pricing.",
      primary: {
        href: `${p}/tools?control=api#directory`,
        label: zh ? "筛选全部编辑 API" : "Filter editing APIs",
      },
      secondary: {
        href: `${p}/category/code-frameworks`,
        label: zh ? "程序化框架分类" : "Code frameworks hub",
      },
    },
    {
      index: "03",
      icon: Film,
      badge: zh ? `${nleCount} 个工作室与 NLE 工具` : `${nleCount} Studio & NLE tools`,
      title: zh ? "工作室与 NLE 混合剪辑" : "Studio & NLE Hybrid Editing",
      bestFor: zh
        ? "适合希望先由 AI 完成对话式粗剪、去静音与字幕，再无损交回 Premiere / 达芬奇 / FCP 精修的创作者。"
        : "Built for editors who want AI rough cuts, silence removal, and captions with clean handoff back to Premiere, Resolve, or FCP.",
      tradeoff: zh
        ? "关注点：XML / FCPXML / EDL 导出完整性、字幕准确度、以及免费档试用门槛。"
        : "Verify first: XML/FCPXML/EDL timeline export fidelity, caption accuracy, and confirmed free tiers.",
      primary: {
        href: `${p}/category/nle-plugins`,
        label: zh ? "浏览 NLE 插件与工具" : "Browse NLE plugins",
      },
      secondary: {
        href: `${p}/category/chat-editors`,
        label: zh ? "对话式剪辑分类" : "Chat editors hub",
      },
    },
  ];

  return (
    <section aria-labelledby="workflow-architecture-title" className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex max-w-2xl flex-col gap-2">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            {zh ? "架构选型指南" : "Decision architecture"}
          </p>
          <h2 id="workflow-architecture-title" className="h2">
            {zh ? "按你的视频工作流架构选型" : "Choose by workflow architecture"}
          </h2>
          <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
            {zh
              ? "先确定由谁驱动时间线（Agent、后端 API 还是剪辑师），再看官网原文核验过的工具清单。"
              : "Start from how your stack drives the timeline — autonomous MCP agent, programmatic render API, or studio NLE round-trip."}
          </p>
        </div>
        <Link
          href={`${p}/compare`}
          className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-primary underline-offset-4 hover:underline"
        >
          {zh ? "查看并排技术对比" : "Side-by-side comparisons"}
          <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {tracks.map((track) => {
          const Icon = track.icon;
          return (
            <article
              key={track.index}
              className="bay-card flex min-w-0 flex-col justify-between gap-5 rounded-2xl border border-border/75 bg-surface-1 p-6"
            >
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground">
                    <span className="grid size-8 place-items-center rounded-lg border border-border/70 bg-surface-2 text-primary">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <span>{track.index}</span>
                  </span>
                  <span className="rounded-full border border-primary/40 bg-primary/10 px-2.5 py-0.5 font-mono text-xs font-medium text-primary">
                    {track.badge}
                  </span>
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className="font-heading text-xl font-semibold tracking-tight text-foreground">
                    {track.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-foreground/85">{track.bestFor}</p>
                </div>
                <p className="rounded-xl border border-border/60 bg-background/50 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
                  {track.tradeoff}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 border-t border-border/50 pt-4">
                <Link
                  href={track.primary.href}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground transition-transform hover:-translate-y-px"
                >
                  {track.primary.label}
                  <ArrowRight className="size-3.5" aria-hidden />
                </Link>
                <Link
                  href={track.secondary.href}
                  className="inline-flex min-h-9 items-center rounded-full border border-border bg-surface-2 px-3.5 py-1.5 text-sm text-foreground/85 transition-colors hover:border-primary/70 hover:text-foreground"
                >
                  {track.secondary.label}
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/70 bg-surface-2/60 px-5 py-3.5 text-sm">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-foreground/85">
          <span className="inline-flex items-center gap-2 font-medium text-foreground">
            <ShieldCheck className="size-4 text-info-verified" aria-hidden />
            {zh ? "零猜测核验标准" : "Zero-guesswork audit standard"}
          </span>
          <span className="font-mono text-xs text-muted-foreground">
            {zh
              ? `${tools.length} 款工具 · ${hubs.length} 个分类 · ${evidenceCount} 条官网原文证据 · 核验于 ${siteConfig.verifiedOn}`
              : `${tools.length} tools · ${hubs.length} hubs · ${evidenceCount} vendor-page receipts · audited ${siteConfig.verifiedOn}`}
          </span>
        </div>
        <Link
          href={`${p}/about#methodology`}
          className="font-mono text-xs font-medium text-primary underline-offset-4 hover:underline"
        >
          {zh ? "阅读核验与评测方法 →" : "Read audit methodology →"}
        </Link>
      </div>
    </section>
  );
}
