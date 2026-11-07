import { Crumbs } from "@/components/crumbs";
import { SubmitForm } from "@/components/submit-form";
import { hubs } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";
import { JsonLd, breadcrumbSchema } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "提交收录",
  description: "免费向 FrameStack 提交 AI Agent 视频剪辑工具。每个属性都会对照官网证据核验。",
  path: "/zh/submit",
  locale: "zh",
  alt: { en: "/submit", zh: "/zh/submit" },
});

export default function SubmitPageZh() {
  return (
    <div className="mx-auto flex max-w-reading flex-col gap-8 px-gutter py-10">
      <JsonLd
        data={breadcrumbSchema([
          { name: "目录", path: "/zh" },
          { name: "提交收录", path: "/zh/submit" },
        ])}
      />
      <Crumbs items={[{ name: "目录", href: "/zh" }, { name: "提交收录" }]} />
      <header className="flex flex-col gap-3">
        <h1 className="font-heading text-5xl">提交收录</h1>
        <p className="text-lg text-muted-foreground">
          免费提交 AI Agent 视频剪辑工具。每个属性都会对照官网证据核验后，才会标记为已核验。
        </p>
      </header>
      <SubmitForm
        locale="zh"
        categories={hubs.map(({ slug, titleZh, title }) => ({ slug, name: titleZh || title }))}
      />
    </div>
  );
}
