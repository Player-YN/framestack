import Link from "next/link";
import { Crumbs } from "@/components/crumbs";
import { JobEntry } from "@/components/job-entry";
import { clampWords, tools, zhSummary } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbSchema, itemListSchema, JsonLd } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "AI Agent 剪辑工具目录",
  description:
    "浏览 FrameStack 收录的全部 AI Agent 视频剪辑工具——MCP 服务、对话式剪辑、剪辑 API、NLE 插件与静音切除。属性均对照厂商官网证据核验。",
  path: "/zh/tools",
  alt: { en: "/tools", zh: "/zh/tools" },
  locale: "zh",
});

export default function ZhToolsIndex() {
  const sorted = [...tools].sort((a, b) => a.name.localeCompare(b.name));
  return (
    <div className="mx-auto flex min-w-0 max-w-content flex-col gap-8 px-4 py-10">
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "目录", path: "/zh" },
            { name: "工具", path: "/zh/tools" },
          ]),
          itemListSchema(
            "AI Agent 剪辑工具目录",
            "/zh/tools",
            sorted.map((t) => ({ name: t.name, path: `/zh/tools/${t.slug}` })),
          ),
        ]}
      />
      <Crumbs items={[{ name: "目录", href: "/zh" }, { name: "工具" }]} />
      <h1 className="font-heading text-4xl font-semibold">工具</h1>
      <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
        共 {sorted.length} 款 AI Agent 剪辑工具。每个属性都来自厂商官网的证据片段；未确认的字段显示为「未核验」。
      </p>
      <JobEntry
        locale="zh"
        title="从任务开始"
        desc="分类按你要做的事分组。下面是全部收录，按名称排列。"
      />
      <h2 className="font-heading text-xl font-semibold">全部收录</h2>
      <ul className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {sorted.map((t) => (
          <li key={t.slug}>
            <Link
              href={`/zh/tools/${t.slug}`}
              className="flex h-full flex-col gap-2 rounded-md border border-border bg-card px-4 py-3 transition-colors hover:border-primary"
            >
              <span className="font-heading text-lg font-semibold leading-tight">{t.name}</span>
              <span className="line-clamp-2 text-sm text-muted-foreground">{clampWords(zhSummary(t), 140)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
