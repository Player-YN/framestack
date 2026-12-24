import Link from "next/link";
import { Faq1 } from "@/components/blocks/faq-1";
import { Hero20 } from "@/components/blocks/hero-20";
import { Crumbs } from "@/components/crumbs";
import { SubmitForm } from "@/components/submit-form";
import { hubs } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";
import { submitPageFaq } from "@/lib/page-faq";
import { resolveAllPaymentLinks } from "@/lib/stripe";
import { JsonLd, breadcrumbSchema, faqSchema } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "提交收录",
  description: "免费向 FrameStack 提交 AI Agent 视频剪辑工具，或选择 $49 Launch & GEO 包 5 分钟极速上线并解锁永久 dofollow 与零广告主页。",
  path: "/zh/submit",
  locale: "zh",
  alt: { en: "/submit", zh: "/zh/submit" },
});

export default function SubmitPageZh() {
  const faq = submitPageFaq("zh");
  const paymentLinks = resolveAllPaymentLinks();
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
        eyebrow={"免费收录 · 或 5 分钟极速上线"}
        title="提交收录"
        description={<>免费提交 AI Agent 视频剪辑工具，或选择 Launch &amp; GEO 包 5 分钟极速上线并解锁永久 dofollow 与零广告主页。每个属性都会对照官网证据核验后，才会标记为已核验。</>}
        metrics={[
          { value: "免费 / $49", label: "收录费用" },
          { value: "官网证据", label: "核验方式" },
          { value: hubs.length, label: "分类" },
        ]}
      />
      <aside aria-label="审核门槛与免费/付费区别" className="panel flex flex-col gap-3 rounded-2xl p-5 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            上架准入条件 · 免费 ($0) vs. Launch 包 ($49) vs. Launch Surge ($299)
          </p>
          <Link href="/zh/terms#review-policy" className="font-mono text-xs text-primary underline underline-offset-4">
            查看完整上架与审核细则 →
          </Link>
        </div>
        <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
          <li>
            <strong className="text-foreground">3 项硬准入门槛：</strong>(1) 须具备可验证的 Agent/程序化接口（<code>MCP</code>、<code>API</code>、<code>CLI</code>、<code>SDK</code>、<code>Skill</code> 或 <code>NLE 插件</code>）或明确文档写明剪辑能力与导出格式的剪辑器；(2) 免登录可公开访问的产品文档与价格页（或开源仓库协议），满足至少 3 条官网原文核验；(3) 演示链接真实有效。封闭套壳站与无价格/文档页面直接拒收。
          </li>
          <li>
            <strong className="text-foreground">免费队列（$0 · 约 2–3 周）：</strong>按月/双周批量审核（不承诺上线时效），上线基础英文档案并使用 <code>rel=&quot;nofollow ugc&quot;</code> 外链。在官网或 README 挂上{" "}
            <Link href="/zh/badge" className="text-primary underline">FrameStack 收录徽章</Link> 的符合条件工具，可进入每周优先核验队列。
          </li>
          <li>
            <strong className="text-foreground">Launch &amp; GEO 包（$49）或 Launch Surge 全案（$299）：</strong>直接在下方选择即可进入 5 分钟极速上线通道，交付永久 <code>dofollow</code> 外链、永久零广告主页、中英双语富媒体详情页及 <code>llms.txt</code> / MCP 优先同步（不符合准入 100% 退款）。
          </li>
        </ul>
      </aside>
      <SubmitForm
        locale="zh"
        categories={hubs.map(({ slug, titleZh, title }) => ({ slug, name: titleZh || title }))}
        paymentLinks={paymentLinks}
      />
      <Faq1 id="faq" title="常见问题" items={faq} />
    </div>
  );
}
