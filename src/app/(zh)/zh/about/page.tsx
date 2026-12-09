import Link from "next/link";
import { ArrowRight, CheckCircle2, FileSearch, Layers, Scale, ShieldCheck } from "lucide-react";
import { Hero20 } from "@/components/blocks/hero-20";
import { Crumbs } from "@/components/crumbs";
import { siteConfig } from "@/config/site";
import { hubs, tools } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";
import { JsonLd, breadcrumbSchema } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "关于与评测核验方法",
  description:
    "由 ExGrowth LLC 运营的 FrameStack 如何核验 AI Agent 视频剪辑工具：MCP 服务、编辑 API、NLE 导出格式、价格透明度与编辑独立性准则。",
  path: "/zh/about",
  locale: "zh",
  alt: { en: "/about", zh: "/zh/about" },
});

export default function AboutPageZh() {
  const { operator } = siteConfig;
  const evidence = tools.reduce((n, t) => n + Object.keys(t.evidence ?? {}).length, 0);
  const mcpCount = tools.filter((t) => t.controlSurface.includes("mcp")).length;
  const apiCount = tools.filter((t) => t.controlSurface.includes("api")).length;

  const rubric = [
    {
      icon: FileSearch,
      title: "1. 控制面与 MCP 原文核验",
      detail:
        "我们逐一检查厂商首页、API 文档与官方 GitHub README，确认 Agent 能否通过 MCP、REST API、SDK、CLI、NLE 插件或对话驱动工具。人工剔除客服聊天窗口与非官方包装带来的误判。",
    },
    {
      icon: Layers,
      title: "2. 输出格式与 NLE 后期交接",
      detail:
        "工程与剪辑团队最关心 AI 剪辑是否被锁死在成片 MP4 里。Premiere XML、FCPXML、EDL 与直接写入剪辑软件的标签，必须在厂商官方页面找到明确表述才会保留。",
    },
    {
      icon: CheckCircle2,
      title: "3. 自主程度、能力与部署扫描",
      detail:
        "我们记录自主程度（副驾、Agent、全自动）、支持的剪辑操作、输入格式及云端/本地部署方式。来自官网扫描但尚未逐条存档引文的字段，会在页面上明确标注为「官网扫描」。",
    },
    {
      icon: Scale,
      title: "4. 价格与免费档透明度",
      detail:
        "仅当官网价格页或文档以可读文本明示免费档或 API 费率时，才标为已核验。若价格由前端脚本动态渲染、仅限联系销售或未公开，FrameStack 一律显示「未核验」，绝不猜测。",
    },
  ];

  return (
    <article className="mx-auto flex max-w-content flex-col gap-12 px-4 py-10">
      <JsonLd
        data={breadcrumbSchema([
          { name: "目录", path: "/zh" },
          { name: "关于与数据来源", path: "/zh/about" },
        ])}
      />
      <Crumbs items={[{ name: "目录", href: "/zh" }, { name: "关于与评测方法" }]} />

      <Hero20
        eyebrow={`编辑准则 · 最近全量核验 ${siteConfig.verifiedOn}`}
        title="关于 FrameStack 与评测核验方法"
        description={
          <p>
            FrameStack 是面向 AI Agent 视频剪辑工具的独立垂直目录，覆盖对话式剪辑、Premiere/达芬奇 MCP 服务、程序化视频 API、编程 Agent 技能与自动粗剪工具。每项带 ✓ 的属性均对应厂商官网原文证据，未确认字段保持留空。
          </p>
        }
        actions={
          <>
            <Link href="/zh/tools" className="btn-primary rounded-full">
              浏览已核验目录
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link href="/zh/submit" className="btn-secondary rounded-full">
              提交或更新工具
            </Link>
          </>
        }
        metrics={[
          { value: tools.length, label: "已核验工具" },
          { value: evidence, label: "官网原文证据" },
          { value: `${mcpCount} / ${apiCount}`, label: "MCP / API 核验" },
          { value: hubs.length, label: "工作流分类" },
        ]}
      />

      <section id="methodology" aria-labelledby="methodology-heading-zh" className="flex scroll-mt-24 flex-col gap-6">
        <div className="max-w-3xl space-y-2">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-primary">核验维度</p>
          <h2 id="methodology-heading-zh" className="h2">属性如何核验</h2>
          <p className="text-base leading-relaxed text-muted-foreground">
            2026 年 11 月 4 日，我们对目录中全部工具的首页、定价页、文档及官方 README 进行了系统核验；后续新增收录与厂商更正均遵循同一证据标准。
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {rubric.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="panel flex flex-col gap-3 rounded-2xl p-6">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-border/70 bg-surface-2 text-primary">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <h3 className="font-heading text-lg font-semibold text-foreground">{item.title}</h3>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">{item.detail}</p>
              </div>
            );
          })}
        </div>

        <div className="panel grid gap-4 rounded-2xl p-6 md:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <span className="chip chip-control w-fit">
              <span className="tick">✓</span> 逐项核验
            </span>
            <p className="text-sm leading-relaxed text-muted-foreground">
              控制方式、导出格式、自主程度、免费档与 API 定价仅在厂商官网出现明确句子时标 ✓，并存档引文供工具页查验。
            </p>
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="chip chip-ops w-fit">官网扫描</span>
            <p className="text-sm leading-relaxed text-muted-foreground">
              剪辑操作、输入格式、部署方式与计费模式来自同一轮官网扫描，但未逐值复核，页面上会明确区分。
            </p>
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="chip chip-unverified w-fit">未核验</span>
            <p className="text-sm leading-relaxed text-muted-foreground">
              「未核验」表示我们在官网找不到该表述，不等于否定。「Agent 能力起始时间」来自官方发布帖、更新日志或 GitHub 仓库创建日期。
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="firewall-heading-zh" className="grid gap-6 lg:grid-cols-2">
        <div className="panel flex flex-col gap-3 rounded-2xl p-6">
          <div className="flex items-center gap-2 text-info-verified">
            <ShieldCheck className="size-5" aria-hidden />
            <h2 id="firewall-heading-zh" className="font-heading text-2xl font-semibold text-foreground">
              编辑独立性与商业防火墙
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            FrameStack 通过透明的<Link href="/zh/sponsor">首页赞助广告位</Link>、<Link href="/zh/pricing">Agent MCP/API 结构化数据方案</Link>及企业视频流水线架构咨询维持独立运营。我们的编辑红线不可逾越：
          </p>
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
            <li>工具提交收录完全免费，按队列对照官网证据人工审核。</li>
            <li>赞助绝不改变工具属性、核验勾号、自然排序、对比表或 MCP/API 输出数据。</li>
            <li>所有赞助位均标注 <strong className="text-foreground">Sponsored</strong>，使用 <code className="font-mono text-xs">rel=&quot;sponsored noopener&quot;</code>，首屏付费占比不超过 30%，且热门 #1 永不出售。</li>
          </ul>
        </div>

        <div className="panel flex flex-col gap-3 rounded-2xl p-6">
          <h2 className="font-heading text-2xl font-semibold text-foreground">媒体来源与数据更正</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            演示视频为官方 YouTube 上传并采用点击后加载播放器；预览图直接引用厂商服务器并注明来源，FrameStack 不转存厂商媒体。
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            如果你的团队新上线了 MCP 服务器、公开了 API 定价或发现字段更新，请通过
            <Link href="/zh/submit">提交收录表单</Link>或发送邮件至{" "}
            <a href={`mailto:${operator.email}`}>{operator.email}</a> 附上官网链接，我们将在核验原文后更新。
          </p>
          <div className="mt-auto flex flex-wrap gap-2 pt-2">
            <Link href="/zh/sponsor" className="btn-secondary rounded-full px-4 text-sm">
              查看赞助规则与版位
            </Link>
            <Link href="/zh/contact" className="btn-secondary rounded-full px-4 text-sm">
              联系与更正通道
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="operator-heading-zh" className="grid gap-6 border-t border-border/60 pt-8 md:grid-cols-2">
        <div className="flex flex-col gap-2 text-sm text-muted-foreground">
          <h2 id="operator-heading-zh" className="font-heading text-2xl font-semibold text-foreground">运营主体</h2>
          <p>
            FrameStack 由{" "}
            <a className="text-primary underline" href={operator.url} target="_blank" rel="noopener noreferrer">
              {operator.legalName}
            </a>
            （美国怀俄明州有限责任公司，{operator.jurisdiction}）运营。
          </p>
          <p>主要办公地址：{operator.address.formatted}。</p>
          <p>
            联系邮箱：{" "}
            <a className="text-primary underline" href={`mailto:${operator.email}`}>
              {operator.email}
            </a>
          </p>
        </div>

        <div className="flex flex-col gap-2 text-sm text-muted-foreground">
          <h2 className="font-heading text-2xl font-semibold text-foreground">底层开源模板</h2>
          <p>
            本站基于 MIT 许可的{" "}
            <a className="text-primary underline" href="https://github.com/rohanpatriot/nextjs-directory-boilerplate" target="_blank" rel="noopener noreferrer">
              nextjs-directory-boilerplate
            </a>{" "}
            （copyright 2024 huntsyea）起步：Next.js、TypeScript、Tailwind CSS 与 shadcn/ui。
          </p>
        </div>
      </section>
    </article>
  );
}
