import Link from "next/link";
import { Crumbs } from "@/components/crumbs";
import { siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/metadata";
import { JsonLd, breadcrumbSchema } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "联系",
  description: "就收录、更正或目录相关事宜联系 FrameStack 及其运营方 ExGrowth LLC。",
  path: "/zh/contact",
  locale: "zh",
  alt: { en: "/contact", zh: "/zh/contact" },
});

export default function ContactPageZh() {
  const { operator } = siteConfig;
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
        <a className="text-primary underline" href={`mailto:${operator.email}`}>
          {operator.email}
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
      <div className="mt-4 rounded-xl border border-border/70 bg-surface-1 p-5 text-sm text-muted-foreground">
        <p className="font-medium text-foreground">运营方：{operator.legalName}</p>
        <p className="mt-1">美国怀俄明州有限责任公司（{operator.jurisdiction}）</p>
        <p className="mt-1">主要办公地址：{operator.address.formatted}</p>
        <p className="mt-1">
          母公司网站：{" "}
          <a className="text-primary underline" href={operator.url} target="_blank" rel="noopener noreferrer">
            {operator.url}
          </a>
        </p>
      </div>
    </article>
  );
}
