import Link from "next/link";
import { Crumbs } from "@/components/crumbs";
import { comparePairs, compareSlug, getTool } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbSchema, itemListSchema, JsonLd } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "对比 AI Agent 视频剪辑工具",
  description:
    "并排对比 FrameStack 收录的 AI 视频剪辑工具：MCP 服务、对话式剪辑、剪辑 API、NLE 插件与静音切除。",
  path: "/zh/compare",
  alt: { en: "/compare", zh: "/zh/compare" },
  locale: "zh",
});

export default function ZhCompareIndex() {
  return (
    <div className="mx-auto flex max-w-reading flex-col gap-6 px-gutter py-10">
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "目录", path: "/zh" },
            { name: "对比", path: "/zh/compare" },
          ]),
          itemListSchema(
            "AI Agent 视频剪辑工具对比",
            "/zh/compare",
            comparePairs.map((p) => ({
              name: `${getTool(p.a)?.name} vs ${getTool(p.b)?.name}`,
              path: `/compare/${compareSlug(p.a, p.b)}`,
            })),
          ),
        ]}
      />
      <Crumbs items={[{ name: "目录", href: "/zh" }, { name: "对比" }]} />
      <h1 className="font-heading text-4xl font-semibold">工具对比</h1>
      <p className="max-w-2xl text-sm text-muted-foreground">
        并排查看热门工具对。详情页仍使用英文路径；字段以官网核验证据为准。
      </p>
      <ul className="flex flex-col gap-2">
        {comparePairs.map((p) => (
          <li key={compareSlug(p.a, p.b)}>
            <Link
              href={`/compare/${compareSlug(p.a, p.b)}`}
              className="block rounded-md border border-border bg-card px-4 py-3 hover:border-primary"
            >
              {getTool(p.a)?.name} vs {getTool(p.b)?.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
