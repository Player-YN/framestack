import Link from "next/link";
import { Crumbs } from "@/components/crumbs";
import { JobEntry } from "@/components/job-entry";
import { comparePairs, compareSlug, getTool, hubs } from "@/lib/catalog";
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
  const grouped = new Set<string>();
  const sections = hubs
    .map((hub) => {
      const pairs = comparePairs.filter((pair) => {
        const slug = compareSlug(pair.a, pair.b);
        if (grouped.has(slug)) return false;
        if (getTool(pair.a)?.categories[0] !== hub.slug) return false;
        grouped.add(slug);
        return true;
      });
      return { hub, pairs };
    })
    .filter((section) => section.pairs.length > 0);
  const rest = comparePairs.filter((pair) => !grouped.has(compareSlug(pair.a, pair.b)));
  return (
    <div className="mx-auto flex min-w-0 max-w-content flex-col gap-8 px-4 py-10">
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
      <header className="flex max-w-2xl flex-col gap-3">
        <h1 className="font-heading text-4xl font-semibold">工具对比</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          并排查看工具。详情页仍使用英文路径；字段以官网核验证据为准，没确认的留空。
        </p>
      </header>
      <JobEntry
        locale="zh"
        title="在分类里对比"
        desc="打开分类查看完整对比表，或在下面选择一对工具。工具对按第一个工具所属分类分组。"
      />
      {sections.map(({ hub, pairs }) => (
        <section key={hub.slug} className="flex min-w-0 flex-col gap-3">
          <h2 className="font-heading text-xl font-semibold">
            <Link href={`/zh/category/${hub.slug}`} className="hover:text-primary">{hub.titleZh}</Link>
          </h2>
          <ul className="flex flex-col gap-2">
            {pairs.map((pair) => (
              <li key={compareSlug(pair.a, pair.b)}>
                <Link href={`/compare/${compareSlug(pair.a, pair.b)}`} className="block rounded-md border border-border bg-card px-4 py-3 hover:border-primary">
                  {getTool(pair.a)?.name} vs {getTool(pair.b)?.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {rest.length ? (
        <section className="flex flex-col gap-3">
          <h2 className="font-heading text-xl font-semibold">其他对比</h2>
          <ul className="flex flex-col gap-2">
            {rest.map((pair) => (
              <li key={compareSlug(pair.a, pair.b)}>
                <Link href={`/compare/${compareSlug(pair.a, pair.b)}`} className="block rounded-md border border-border bg-card px-4 py-3 hover:border-primary">
                  {getTool(pair.a)?.name} vs {getTool(pair.b)?.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
