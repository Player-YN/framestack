import Link from "next/link";
import { ArrowRight, Briefcase, Code2, FileCheck2, Megaphone } from "lucide-react";
import { Hero20 } from "@/components/blocks/hero-20";
import { CopyButton } from "@/components/copy-button";
import { Crumbs } from "@/components/crumbs";
import { siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/metadata";
import { JsonLd, breadcrumbSchema } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "联系、赞助合作与企业咨询",
  description: "就工具收录与更正、$149 精选赞助位、$49 快速收录或企业视频流水线架构咨询联系 FrameStack 及其运营方 ExGrowth LLC。",
  path: "/zh/contact",
  locale: "zh",
  alt: { en: "/contact", zh: "/zh/contact" },
});

function mailtoHref(email: string, subject: string, bodyLines: string[]) {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join("\n"))}`;
}

export default function ContactPageZh() {
  const { operator } = siteConfig;

  const tracks = [
    {
      icon: Megaphone,
      title: "厂商赞助与新品推广档期",
      description: "首页精选卡片、Trending 第 2/3 位、简报赞助或分类页合作档期咨询。",
      primary: {
        href: mailtoHref(operator.email, "FrameStack 赞助合作咨询", [
          "站点：FrameStack",
          "意向版位（首页轮播 / Trending 第2位 / 第3位 / 组合套餐 / 定制）：",
          "产品名称与官网 URL：",
          "计划上线周期：",
        ]),
        label: "发邮件咨询赞助",
      },
      secondary: { href: "/zh/sponsor", label: "查看版位与规则" },
    },
    {
      icon: FileCheck2,
      title: "免费收录与属性更正",
      description: "提交新工具免费审核，或附上官方文档链接申请核验新上线的 MCP 服务、API 与免费档。",
      primary: {
        href: "/zh/submit",
        label: "打开提交收录表单",
        internal: true,
      },
      secondary: {
        href: mailtoHref(operator.email, "FrameStack 工具属性更正", [
          "工具名称 / FrameStack 链接：",
          "需要更正的字段：",
          "厂商官网原文证据 URL：",
        ]),
        label: "发邮件提交更正",
      },
    },
    {
      icon: Code2,
      title: "48 小时快速收录 + 高权重详情包（$49）",
      description: "48 个工作小时内完成审核与上线，含永久 dofollow 外链、中英双语富媒体卡片、MCP/CLI 配置模块与数据集优先同步。不售卖准入与自然排名。",
      primary: {
        href: "/zh/sponsor#fast-track",
        label: "查看快速收录（$49）",
        internal: true,
      },
      secondary: {
        href: mailtoHref(operator.email, "FrameStack 快速收录咨询", [
          "站点：FrameStack",
          "产品名称与官网 URL：",
          "待核验官方文档 / 定价页 / MCP / CLI 链接：",
        ]),
        label: "发邮件咨询详情",
      },
    },
    {
      icon: Briefcase,
      title: "企业视频流水线与 MCP 架构咨询",
      description: "面向工程与内容团队的视频 API 选型评审、Premiere/达芬奇/FFmpeg MCP 自动化架构咨询。",
      primary: {
        href: mailtoHref(operator.email, "FrameStack 企业视频流水线与 MCP 架构咨询", [
          "公司 / 团队：",
          "当前视频剪辑或渲染场景：",
          "目标技术栈（MCP / 云端渲染 API / NLE 自动化）：",
          "上线时间与核心诉求：",
        ]),
        label: "发起企业架构咨询",
      },
      secondary: { href: "/zh/about#methodology", label: "查看评测方法" },
    },
  ];

  return (
    <article className="mx-auto flex max-w-content flex-col gap-10 px-4 py-10">
      <JsonLd
        data={breadcrumbSchema([
          { name: "目录", path: "/zh" },
          { name: "联系", path: "/zh/contact" },
        ])}
      />
      <Crumbs items={[{ name: "目录", href: "/zh" }, { name: "联系" }]} />

      <Hero20
        eyebrow={`直连团队 · ${operator.legalName}`}
        title="联系 FrameStack"
        description={
          <div className="flex flex-col gap-4">
            <p>
              按需求选择下方通道，所有邮件均直达 FrameStack 运营团队{" "}
              <a className="text-primary underline" href={`mailto:${operator.email}`}>
                {operator.email}
              </a>
              。
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <a href={`mailto:${operator.email}`} className="btn-primary rounded-full px-5 text-sm">
                发邮件至 {operator.email}
                <ArrowRight className="size-4" aria-hidden />
              </a>
              <CopyButton text={operator.email} label="复制邮箱" copiedLabel="已复制邮箱" className="rounded-full" />
            </div>
          </div>
        }
      />

      <section aria-label="联系通道" className="grid gap-4 md:grid-cols-2">
        {tracks.map((track) => {
          const Icon = track.icon;
          return (
            <div key={track.title} className="panel flex flex-col justify-between gap-4 rounded-2xl p-6">
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-border/70 bg-surface-2 text-primary">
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
                    <ArrowRight className="size-3.5" aria-hidden />
                  </Link>
                ) : (
                  <a href={track.primary.href} className="btn-primary rounded-full px-4 py-2 text-sm">
                    {track.primary.label}
                    <ArrowRight className="size-3.5" aria-hidden />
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

      <section aria-labelledby="operator-contact-heading-zh" className="rounded-2xl border border-border/70 bg-surface-1 p-6 text-sm text-muted-foreground">
        <h2 id="operator-contact-heading-zh" className="font-heading text-lg font-semibold text-foreground">
          运营方：{operator.legalName}
        </h2>
        <p className="mt-1">美国怀俄明州有限责任公司（{operator.jurisdiction}）</p>
        <p className="mt-1">主要办公地址：{operator.address.formatted}</p>
        <p className="mt-1">
          母公司网站：{" "}
          <a className="text-primary underline" href={operator.url} target="_blank" rel="noopener noreferrer">
            {operator.url}
          </a>
        </p>
      </section>
    </article>
  );
}
