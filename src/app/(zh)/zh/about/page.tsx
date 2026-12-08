import { Crumbs } from "@/components/crumbs";
import { siteConfig } from "@/config/site";
import { hubs, tools } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";
import { JsonLd, breadcrumbSchema } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "关于与数据来源",
  description:
    "由 ExGrowth LLC 运营的 FrameStack 如何核验 AI Agent 视频剪辑工具：每个操控面、导出格式、自主程度与免费档，都对应厂商官网上的证据片段。",
  path: "/zh/about",
  locale: "zh",
  alt: { en: "/about", zh: "/zh/about" },
});

export default function AboutPageZh() {
  const { operator } = siteConfig;
  const evidence = tools.reduce((n, t) => n + Object.keys(t.evidence ?? {}).length, 0);
  return (
    <article className="mx-auto flex max-w-reading flex-col gap-6 px-gutter py-10">
      <JsonLd
        data={breadcrumbSchema([
          { name: "目录", path: "/zh" },
          { name: "关于与数据来源", path: "/zh/about" },
        ])}
      />
      <Crumbs items={[{ name: "目录", href: "/zh" }, { name: "关于与数据来源" }]} />
      <h1 className="font-heading text-5xl">关于 FrameStack</h1>
      <p>
        FrameStack 是面向 AI Agent 视频剪辑工具的垂直目录：工具由 AI 完成剪辑——通过对话、API、MCP
        服务、SDK 或 CLI，或自动完成粗剪、字幕、B-roll、画幅重塑。目录收录 {tools.length}{" "}
        款工具、覆盖 {hubs.length} 个分类，并附带 {evidence} 条证据片段。
      </p>
      <h2 className="font-heading text-3xl">属性如何核验</h2>
      <ul className="flex list-disc flex-col gap-2 pl-5 text-muted-foreground">
        <li>2026 年 11 月 4 日，我们抓取了每款工具的首页、定价页，以及文档或官方 README。</li>
        <li>
          操控面、导出格式、自主程度、免费档与 API
          定价，仅在官网上出现对应表述时保留；该句子会存档，并在工具页以 ✓ 证据展示。
        </li>
        <li>人工剔除了误判（例如客服「Chat with us」链接，或第三方「API key」说明）。</li>
        <li>剪辑操作、输入、托管与定价模型来自同一轮官网扫描，但未逐值复核，页面上会标明。</li>
        <li>
          「Agent 能力起始时间」来自官方发布帖、更新日志或发行说明；若项目从第一天就面向
          Agent，则取 GitHub 仓库创建日期。
        </li>
      </ul>
      <h2 className="font-heading text-3xl">媒体</h2>
      <p>
        演示视频为官方 YouTube 上传，采用点击后加载的嵌入播放器。图片为厂商自有预览图，从对方服务器引用并注明来源。FrameStack
        不转存厂商媒体。
      </p>
      <h2 className="font-heading text-3xl">为何留空</h2>
      <p>
        「未核验」表示我们在官网上找不到该值——不等于否定。许多定价页用
        JavaScript 渲染价格，因此 API 定价常为空。目录无赞助、无联盟推广。
      </p>
      <h2 className="font-heading text-3xl">运营主体</h2>
      <p>
        FrameStack 由{" "}
        <a className="text-primary underline" href={operator.url} target="_blank" rel="noopener noreferrer">
          {operator.legalName}
        </a>
        （美国怀俄明州有限责任公司，{operator.jurisdiction}）运营。主要办公地址：{operator.address.formatted}。
      </p>
      <h2 className="font-heading text-3xl">底层模板</h2>
      <p>
        本站基于 MIT 许可的{" "}
        <a className="text-primary" href="https://github.com/rohanpatriot/nextjs-directory-boilerplate">
          nextjs-directory-boilerplate
        </a>{" "}
        （copyright 2024 huntsyea）起步：Next.js、TypeScript、Tailwind 与 shadcn/ui。
      </p>
    </article>
  );
}
