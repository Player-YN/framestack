import { Crumbs } from "@/components/crumbs";
import { NewsletterForm } from "@/components/newsletter-form";
import { pageMetadata } from "@/lib/metadata";
import { JsonLd, breadcrumbSchema } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "订阅",
  description: "留下邮箱加入 FrameStack 订阅列表。邮件尚未开始发送。",
  path: "/zh/newsletter",
  locale: "zh",
  alt: { en: "/newsletter", zh: "/zh/newsletter" },
});

export default function NewsletterPageZh() {
  return (
    <div className="mx-auto flex max-w-reading flex-col gap-6 px-gutter py-10">
      <JsonLd
        data={breadcrumbSchema([
          { name: "目录", path: "/zh" },
          { name: "订阅", path: "/zh/newsletter" },
        ])}
      />
      <Crumbs items={[{ name: "目录", href: "/zh" }, { name: "订阅" }]} />
      <header className="flex flex-col gap-3">
        <h1 className="font-heading text-5xl">机架清单</h1>
        <p className="text-lg text-muted-foreground">
          新模型、费率变动，以及值得安装的技能。邮件即将上线：表单只保存你的地址，不会立刻发信。
        </p>
      </header>
      <NewsletterForm />
    </div>
  );
}
