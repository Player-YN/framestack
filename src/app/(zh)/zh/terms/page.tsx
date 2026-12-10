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
      <p>最近更新：2026 年 12 月 9 日。</p>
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
        厂商收录与人工浏览目录免费。{operator.legalName} 提供的独立商业产品包括：Pro 目录数据集与本地 MCP 包（一次性 $49 或不自动续费的年度更新包 $129）、Verified Express 48 小时加急审核与官方配置排版（一次性 $149 或年度维护通行证 $299），以及固定 30 天原生赞助位（一次性 $179–$799，绝不自动续费）。部分指向软件厂商的外链可能包含已明确披露的联盟追踪参数，但绝不影响自然排序或官网核验属性。
      </p>
      <h2 className="mt-2 font-heading text-2xl font-semibold">账单、退款与取消政策</h2>
      <p>
        所有付费产品均为一次性购买，不自动续费。付款由 Stripe 处理并提供可下载收据。
      </p>
      <ul className="list-disc space-y-1.5 pl-5">
        <li>
          <strong>赞助广告位：</strong>若提交素材在上线前审核未通过，全额退款；若投放期间有未展示的日历天数，按天比例退款。
        </li>
        <li>
          <strong>Verified Express 加急核验：</strong>若收到官方文档链接后未能在 48 个工作小时内完成审核与排版，全额退款。加急服务仅加速人工核验与官方配置模块排版，所有属性仍须以公开官网证据为准，自然排名永不出售。
        </li>
        <li>
          <strong>Pro 数据集与本地 MCP 包：</strong>若交付的 JSON/CSV/MCP 文件与定价页公开的 Schema 不一致，7 天内全额退款。
        </li>
      </ul>
      <p>
        如需退款或发票协助，请附 Stripe 收据号致信{" "}
        <a className="text-primary underline" href={`mailto:${operator.email}`}>
          {operator.email}
        </a>
        。
      </p>
      <h2 className="mt-2 font-heading text-2xl font-semibold">售前与售后保障政策</h2>
      <ul className="list-disc space-y-1.5 pl-5">
        <li>
          <strong>售前核验与咨询：</strong>下单前可直接审阅 <code>/zh/pricing</code> 公开 JSON 字段示例、<code>/zh/sponsor</code> 实时档期与 <code>/zh/about</code> 核验标准。发送至{" "}
          <a className="text-primary underline" href={`mailto:${operator.email}`}>{operator.email}</a> 的售前技术或排期咨询将在 24 个工作小时内回复。
        </li>
        <li>
          <strong>售后交付与响应时效：</strong>付款完成后即触发 Stripe 官方收据与 <code>{operator.email}</code> 自动确认回信。Pro 数据集与本地 MCP 订单 15 分钟内邮件交付（人工兜底 24 小时内）；Verified Express 48 个工作小时内完成核验上线；赞助位将在上线前先与买家确认素材及排期。
        </li>
        <li>
          <strong>无自动续费与退款受理：</strong>全部产品均为一次性付款、零自动续费。符合退款条件时，请附 Stripe 收据号致信 <code>{operator.email}</code>，我们将在 3 个工作日内原路退回至原支付方式。
        </li>
      </ul>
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
