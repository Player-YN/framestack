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
      <SubmitForm
        locale="zh"
        categories={hubs.map(({ slug, titleZh, title }) => ({ slug, name: titleZh || title }))}
      />
      <Faq1 id="faq" title="常见问题" items={faq} />
    </div>
  );
}
