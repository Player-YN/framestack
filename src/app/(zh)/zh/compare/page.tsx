import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Faq1 } from "@/components/blocks/faq-1";
import { ComparePicker } from "@/components/compare-picker";
import { Crumbs } from "@/components/crumbs";
import { JobEntry } from "@/components/job-entry";
import { compareIndexSections, comparePairs, compareSlug, getTool, score, toCompact, tools } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";
import { compareIndexPageFaq } from "@/lib/page-faq";
import { breadcrumbSchema, faqSchema, itemListSchema, JsonLd } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "对比 AI Agent 视频剪辑工具",
  description:
    "并排对比 FrameStack 收录的 AI 视频剪辑工具：MCP 服务、对话式剪辑、剪辑 API、NLE 插件与静音切除。",
  path: "/zh/compare",
  alt: { en: "/compare", zh: "/zh/compare" },
  locale: "zh",
});

export default function ZhCompareIndex() {
  const { sections, rest } = compareIndexSections();
  const faq = compareIndexPageFaq("zh");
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
          faqSchema(faq),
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
      <ComparePicker
        tools={tools.map((t) => toCompact(t, "zh"))}
        locale="zh"
        pairSlugs={comparePairs.map((p) => compareSlug(p.a, p.b))}
      />
      {sections.map(({ hub, pairs }) => (
        <section key={hub.slug} className="flex min-w-0 flex-col gap-3">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-heading text-xl font-semibold">
              <Link href={`/zh/category/${hub.slug}`} className="hover:text-primary">{hub.titleZh}</Link>
            </h2>
            <span className="font-mono text-xs text-muted-foreground">{pairs.length} 组</span>
          </div>
          <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {pairs.map((pair) => {
              const ta = getTool(pair.a);
              const tb = getTool(pair.b);
              const receipts = (ta ? score(ta) : 0) + (tb ? score(tb) : 0);
              return (
                <li key={compareSlug(pair.a, pair.b)}>
                  <Link
                    href={`/compare/${compareSlug(pair.a, pair.b)}`}
                    className="panel flex h-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm transition-colors hover:border-primary/70"
                  >
                    <div className="flex flex-col gap-0.5">
                      <span className="font-heading font-semibold text-foreground">
                        {ta?.name} vs {tb?.name}
                      </span>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {receipts} 条证据 · EN
                      </span>
                    </div>
                    <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {rest.length ? (
        <section className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-heading text-xl font-semibold">其他对比</h2>
            <span className="font-mono text-xs text-muted-foreground">{rest.length} 组</span>
          </div>
          <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((pair) => {
              const ta = getTool(pair.a);
              const tb = getTool(pair.b);
              return (
                <li key={compareSlug(pair.a, pair.b)}>
                  <Link
                    href={`/compare/${compareSlug(pair.a, pair.b)}`}
                    className="panel flex h-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm transition-colors hover:border-primary/70"
                  >
                    <span className="font-heading font-semibold text-foreground">
                      {ta?.name} vs {tb?.name}
                    </span>
                    <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
      <Faq1 id="faq" title="常见问题" items={faq} />
    </div>
  );
}
