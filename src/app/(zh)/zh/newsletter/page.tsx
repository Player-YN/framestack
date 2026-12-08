import Link from "next/link";
import { Cpu, FileCheck2, GitCompareArrows } from "lucide-react";
import { Hero20 } from "@/components/blocks/hero-20";
import { Crumbs } from "@/components/crumbs";
import { NewsletterForm } from "@/components/newsletter-form";
import { pageMetadata } from "@/lib/metadata";
import { JsonLd, breadcrumbSchema } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "FrameStack 观察简报 — 订阅",
  description: "加入 FrameStack 简报候补名单，追踪已核验的 AI 视频 MCP 服务、编辑 API 费率变动与工具对比拆解。邮件尚未开始发送。",
  path: "/zh/newsletter",
  locale: "zh",
  alt: { en: "/newsletter", zh: "/zh/newsletter" },
});

export default function NewsletterPageZh() {
  const pillars = [
    {
      icon: Cpu,
      title: "新上线 MCP 服务与技能",
      body: "追踪 Premiere Pro、DaVinci Resolve、CapCut、FFmpeg 及云端编辑 API 官方文档新确认的 MCP 能力。",
    },
    {
      icon: FileCheck2,
      title: "免费档与 API 费率变更",
      body: "聚焦官网价格页与文档可查证的费率、免费额度及 XML/FCPXML 导出格式更新。",
    },
    {
      icon: GitCompareArrows,
      title: "工作流架构对比拆解",
      body: "围绕程序化视频框架、云端渲染 API 与对话式剪辑器做简洁、无软文偏见的工程选型复盘。",
    },
  ];

  return (
    <div className="mx-auto flex max-w-content flex-col gap-10 px-4 py-10">
      <JsonLd
        data={breadcrumbSchema([
          { name: "目录", path: "/zh" },
          { name: "订阅", path: "/zh/newsletter" },
        ])}
      />
      <Crumbs items={[{ name: "目录", href: "/zh" }, { name: "订阅" }]} />

      <Hero20
        eyebrow="FrameStack 观察简报 · 预热候补"
        title="面向 AI 视频开发者的机架清单"
        description={
          <p>
            已核验的 MCP 新能力、编辑 API 费率变动与值得安装的 Agent 视频技能。邮件即将上线：表单目前只保存你的邮箱，不会立刻发信。
          </p>
        }
        aside={
          <div className="rounded-2xl border border-border/70 bg-background/60 p-5">
            <p className="mb-3 font-mono text-xs uppercase tracking-[0.14em] text-primary">加入早期名单</p>
            <NewsletterForm />
          </div>
        }
      />

      <section aria-label="简报内容方向" className="grid gap-4 md:grid-cols-3">
        {pillars.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <div key={pillar.title} className="panel flex flex-col gap-2.5 rounded-2xl p-5">
              <span className="grid size-8 place-items-center rounded-lg border border-border/70 bg-surface-2 text-primary">
                <Icon className="size-4" aria-hidden />
              </span>
              <h2 className="font-heading text-lg font-semibold text-foreground">{pillar.title}</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">{pillar.body}</p>
            </div>
          );
        })}
      </section>

      <p className="text-sm text-muted-foreground">
        想咨询简报赞助合作？请查看我们的{" "}
        <Link href="/zh/sponsor" className="text-primary underline">
          赞助规则与版位说明
        </Link>
        。
      </p>
    </div>
  );
}
