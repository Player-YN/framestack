import Link from "next/link";
import { Faq1 } from "@/components/blocks/faq-1";
import { Hero20 } from "@/components/blocks/hero-20";
import { Crumbs } from "@/components/crumbs";
import { SubmitForm } from "@/components/submit-form";
import { hubs } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";
import { submitPageFaq } from "@/lib/page-faq";
import { JsonLd, breadcrumbSchema, faqSchema } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "提交收录",
  description: "免费向 FrameStack 提交 AI Agent 视频剪辑工具。每个属性都会对照官网证据核验。",
  path: "/zh/submit",
  locale: "zh",
  alt: { en: "/submit", zh: "/zh/submit" },
});

export default function SubmitPageZh() {
  const faq = submitPageFaq("zh");
  return (
    <div className="mx-auto flex max-w-reading flex-col gap-8 px-gutter py-10">
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "目录", path: "/zh" },
            { name: "提交收录", path: "/zh/submit" },
          ]),
          faqSchema(faq),
        ]}
      />
      <Crumbs items={[{ name: "目录", href: "/zh" }, { name: "提交收录" }]} />
      <Hero20
        eyebrow={"免费收录"}
        title="提交收录"
        description={<>免费提交 AI Agent 视频剪辑工具。每个属性都会对照官网证据核验后，才会标记为已核验。</>}
        metrics={[{ value: "免费", label: "收录费用" }, { value: "官网证据", label: "核验方式" }, { value: hubs.length, label: "分类" }]}
      />
      <aside aria-label="审核门槛与免费/付费区别" className="panel flex flex-col gap-3 rounded-2xl p-5 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            上架准入条件 · 免费队列 vs. $49 快速收录包
          </p>
          <Link href="/zh/terms#review-policy" className="font-mono text-xs text-primary underline underline-offset-4">
            查看完整上架与审核细则 →
          </Link>
        </div>
        <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
          <li>
            <strong className="text-foreground">准入门槛：</strong>须为真实在运营的视频剪辑、NLE 插件、MCP 服务器、CLI 技能或视频渲染 API 工具，并具备可公开访问的官网与定价/文档；套壳站、死链或无关产品不予通过。
          </li>
          <li>
            <strong className="text-foreground">免费队列：</strong>按月批量人工审核（不承诺上线时效），上线基础英文档案并使用 <code>rel=&quot;nofollow ugc&quot;</code> 外链。在官网或 README 挂上{" "}
            <Link href="/zh/badge" className="text-primary underline">FrameStack 收录徽章</Link> 的符合条件工具，可进入每周优先核验队列。
          </li>
          <li>
            <strong className="text-foreground">需要 48 小时上线与高权重外链？</strong>可选择{" "}
            <Link href="/zh/sponsor#fast-track" className="text-primary underline">快速收录 + 高权重详情包（$49 一次性）</Link>，交付 48 小时内上线、永久 <code>dofollow</code> 外链、中英双语富媒体详情页与 MCP 数据同步。
          </li>
        </ul>
      </aside>
      <SubmitForm
        locale="zh"
        categories={hubs.map(({ slug, titleZh, title }) => ({ slug, name: titleZh || title }))}
      />
      <Faq1 id="faq" title="常见问题" items={faq} />
    </div>
  );
}
