import Link from "next/link";
import { Crumbs } from "@/components/crumbs";
import { pageMetadata } from "@/lib/metadata";
import { JsonLd, breadcrumbSchema } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "联系",
  description: "就收录、更正或目录相关事宜联系 FrameStack。",
  path: "/zh/contact",
  locale: "zh",
  alt: { en: "/contact", zh: "/zh/contact" },
});

export default function ContactPageZh() {
  return (
    <article className="mx-auto flex max-w-reading flex-col gap-4 px-gutter py-10">
      <JsonLd
        data={breadcrumbSchema([
          { name: "目录", path: "/zh" },
          { name: "联系", path: "/zh/contact" },
        ])}
      />
      <Crumbs items={[{ name: "目录", href: "/zh" }, { name: "联系" }]} />
      <h1 className="font-heading text-5xl">联系</h1>
      <p>
        关于收录、更正或目录的问题？请发邮件至{" "}
        <a className="text-primary underline" href="mailto:contact@framestack.tools">
          contact@framestack.tools
        </a>
        。
      </p>
      <p className="text-sm text-muted-foreground">
        想推荐新工具或修正属性，也可使用{" "}
        <Link className="underline" href="/zh/submit">
          提交收录
        </Link>{" "}
        表单。
      </p>
    </article>
  );
}
