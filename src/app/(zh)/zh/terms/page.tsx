import { Crumbs } from "@/components/crumbs";
import { pageMetadata } from "@/lib/metadata";
import { JsonLd, breadcrumbSchema } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "条款",
  description: "使用 FrameStack 目录的条款。价格为快照，不构成报价。",
  path: "/zh/terms",
  locale: "zh",
  alt: { en: "/terms", zh: "/zh/terms" },
});

export default function TermsPageZh() {
  return (
    <article className="mx-auto flex max-w-reading flex-col gap-4 px-gutter py-10">
      <JsonLd
        data={breadcrumbSchema([
          { name: "目录", path: "/zh" },
          { name: "条款", path: "/zh/terms" },
        ])}
      />
      <Crumbs items={[{ name: "目录", href: "/zh" }, { name: "条款" }]} />
      <h1 className="font-heading text-5xl">条款</h1>
      <p>最近更新：2026 年 11 月 3 日。</p>
      <p>
        FrameStack 是参考性目录。名称、星标数、许可证与价格均为各收录页所示日期从公开页面抓取的快照。厂商可在当天更改费率。请勿将此处数字视为报价、账单，或来自厂商或
        Runway 的要约。
      </p>
      <p>
        已填写的按秒费率，除非收录另有说明，均来自 Runway
        开发者定价指南；也可能是转售价。积分起售、参考图、输入视频与税费在备注说明时为额外费用，计算器不会自动加算。
      </p>
      <p>
        收录不代表背书。社区 MCP 服务器并非其所驱动桌面应用的厂商。开源许可证适用于那些项目本身，而非
        FrameStack 的摘要。在上线前请核对上游许可证。
      </p>
      <p>
        厂商收录与人工浏览目录免费。Agent MCP/API 方案为独立产品：月付 $29、年付 $290，或终身 $599。结账目前运行在
        Stripe 测试模式。试用密钥签发、API 计量与密钥下发尚待实现。
      </p>
      <p>
        目录按现状提供，不保证完整。若需更正收录，请使用提交页，并附上显示正确数值的公开页面。
      </p>
    </article>
  );
}
