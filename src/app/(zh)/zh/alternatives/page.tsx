import Link from "next/link";
import { Faq1 } from "@/components/blocks/faq-1";
import { Crumbs } from "@/components/crumbs";
import { clampWords, tools, zhSummary } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";
import { alternativesIndexPageFaq } from "@/lib/page-faq";
import { breadcrumbSchema, faqSchema, itemListSchema, JsonLd } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "AI Agent 剪辑工具替代方案",
  description:
    "查找 FrameStack 收录的每一款 AI Agent 视频剪辑工具的替代方案——按共享枢纽与控制面（MCP、API、CLI、插件）排序。",
  path: "/zh/alternatives",
  alt: { en: "/alternatives", zh: "/zh/alternatives" },
  locale: "zh",
});

export default function ZhAlternativesIndex() {
  const sorted = [...tools].sort((a, b) => a.name.localeCompare(b.name));
  const faq = alternativesIndexPageFaq("zh");
  return (
    <div className="mx-auto flex max-w-content flex-col gap-6 px-gutter py-10">
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "目录", path: "/zh" },
            { name: "替代方案", path: "/zh/alternatives" },
          ]),
          itemListSchema(
            "AI Agent 剪辑工具替代方案",
            "/zh/alternatives",
            sorted.map((t) => ({ name: `${t.name} 替代方案`, path: `/alternatives/${t.slug}` })),
          ),
          faqSchema(faq),
        ]}
      />
      <Crumbs items={[{ name: "目录", href: "/zh" }, { name: "替代方案" }]} />
      <h1 className="font-heading text-4xl font-semibold">替代方案</h1>
      <p className="max-w-2xl text-sm text-muted-foreground">
        想换掉当前工具栈？打开任意一款我们收录的 AI Agent 视频剪辑工具的替代方案页。
      </p>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {sorted.map((t) => (
          <li key={t.slug}>
            <Link
              href={`/alternatives/${t.slug}`}
              className="flex h-full flex-col gap-2 rounded-md border border-border bg-card px-4 py-3 transition-colors hover:border-primary"
            >
              <span className="font-heading text-lg font-semibold leading-tight">{t.name} 替代方案</span>
              <span className="line-clamp-2 text-sm text-muted-foreground">{clampWords(zhSummary(t), 140)}</span>
            </Link>
          </li>
        ))}
      </ul>
      <Faq1 id="faq" title="常见问题" items={faq} />
    </div>
  );
}
