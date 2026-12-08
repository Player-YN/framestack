import { Crumbs } from "@/components/crumbs";
import { siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/metadata";
import { JsonLd, breadcrumbSchema } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "服务条款",
  description: "使用由 ExGrowth LLC 运营的 FrameStack 目录的服务条款。价格为快照，不构成报价。",
  path: "/zh/terms",
  locale: "zh",
  alt: { en: "/terms", zh: "/zh/terms" },
});

export default function TermsPageZh() {
  const { operator } = siteConfig;
  return (
    <article className="mx-auto flex max-w-reading flex-col gap-4 px-gutter py-10">
      <JsonLd
        data={breadcrumbSchema([
          { name: "目录", path: "/zh" },
          { name: "条款", path: "/zh/terms" },
        ])}
      />
      <Crumbs items={[{ name: "目录", href: "/zh" }, { name: "条款" }]} />
      <h1 className="font-heading text-5xl">服务条款</h1>
      <p>最近更新：2026 年 12 月 8 日。</p>
      <p>
        FrameStack（framestack.tools）是由 <strong>{operator.legalName}</strong>（美国怀俄明州有限责任公司，{operator.jurisdiction}）运营的参考性目录，主要办公地址为{" "}
        {operator.address.formatted}（母公司网站：{" "}
        <a className="underline" href={operator.url} target="_blank" rel="noopener noreferrer">
          exgrowth.tech
        </a>
        ）。访问或使用 FrameStack 即表示你同意本服务条款。
      </p>
      <p>
        名称、星标数、许可证与价格均为各收录页所示日期从公开页面抓取的快照。厂商可在当天更改费率。请勿将此处数字视为报价、账单，或来自 {operator.legalName}、厂商或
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
        厂商收录与人工浏览目录免费。Agent MCP/API 方案为 {operator.legalName} 提供的独立产品：月付 $29、年付 $290，或终身 $599。结账目前运行在
        Stripe 测试模式。试用密钥签发、API 计量与密钥下发尚待实现。
      </p>
      <p>
        目录按「现状」提供，不保证完整、准确或适用于特定目的。若需更正收录，请使用提交页，并附上显示正确数值的公开页面。
      </p>
      <h2 className="mt-2 font-heading text-2xl font-semibold">适用法律</h2>
      <p>
        本服务条款及因使用 FrameStack 产生或与之相关的任何争议，均适用美国怀俄明州（{operator.governingLaw}）法律并依其解释，不考虑冲突法原则。
      </p>
      <h2 className="mt-2 font-heading text-2xl font-semibold">运营方联系信息</h2>
      <p>
        如对本条款有疑问，请发送邮件至{" "}
        <a className="text-primary underline" href={`mailto:${operator.email}`}>
          {operator.email}
        </a>{" "}
        联系 {operator.legalName}，或致函 {operator.address.formatted}。
      </p>
    </article>
  );
}
