import Link from "next/link";
import { BadgeBuilder } from "@/components/badge-builder";
import { Hero20 } from "@/components/blocks/hero-20";
import { Crumbs } from "@/components/crumbs";
import { tools } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";
import { JsonLd, breadcrumbSchema } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "FrameStack 实时证据与收录徽章",
  description: "在官网、文档或 GitHub README 上嵌入实时动态核验证据徽章（展示核验条数与 MCP/API 控制方式）或静态「Listed on FrameStack」徽章。",
  path: "/zh/badge",
  locale: "zh",
  alt: { en: "/badge", zh: "/zh/badge" },
});

export default function BadgePageZh() {
  const options = tools
    .toSorted((a, b) => a.name.localeCompare(b.name))
    .map((t) => ({ slug: t.slug, name: t.name }));

  return (
    <div className="mx-auto flex max-w-content flex-col gap-10 px-4 py-10">
      <JsonLd
        data={breadcrumbSchema([
          { name: "目录", path: "/zh" },
          { name: "收录徽章", path: "/zh/badge" },
        ])}
      />
      <Crumbs items={[{ name: "目录", href: "/zh" }, { name: "收录徽章" }]} />

      <Hero20
        eyebrow="厂商素材 · 实时动态与静态 SVG 徽章"
        title="FrameStack 核验与收录徽章"
        description={
          <p>
            已在 FrameStack 收录并通过核验？选择你的工具即可生成实时动态核验证据徽章（通过 <code className="font-mono text-xs">/api/badge/&lt;slug&gt;</code> 自动展示证据条数与 MCP/API/CLI 控制方式）或经典静态徽章，嵌入官网、文档或 GitHub README。回链欢迎，从不作为收录前提。
          </p>
        }
        actions={
          <>
            <Link href="/zh/submit" className="btn-secondary rounded-full px-5 text-sm">
              免费提交收录
            </Link>
            <Link href="/zh/sponsor" className="btn-primary rounded-full px-5 text-sm">
              查看赞助位
            </Link>
          </>
        }
      />

      <BadgeBuilder tools={options} locale="zh" />
    </div>
  );
}
