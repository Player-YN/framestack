import Link from "next/link";
import { Crumbs } from "@/components/crumbs";
import { siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/metadata";
import { JsonLd, breadcrumbSchema } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "隐私政策",
  description: "ExGrowth LLC（FrameStack 运营方）如何处理收录申请、Stripe 支付与 Resend 订单回信、访问统计与联盟外链披露。",
  path: "/zh/privacy",
  locale: "zh",
  alt: { en: "/privacy", zh: "/zh/privacy" },
});

export default function PrivacyPageZh() {
  const { operator } = siteConfig;
  return (
    <article className="mx-auto flex max-w-reading flex-col gap-4 px-gutter py-10">
      <JsonLd
        data={breadcrumbSchema([
          { name: "目录", path: "/zh" },
          { name: "隐私", path: "/zh/privacy" },
        ])}
      />
      <Crumbs items={[{ name: "目录", href: "/zh" }, { name: "隐私" }]} />
      <h1 className="font-heading text-5xl">隐私政策</h1>
      <p>最近更新：2026 年 12 月 11 日。</p>
      <p>
        FrameStack（framestack.tools）是由 <strong>{operator.legalName}</strong>（美国怀俄明州有限责任公司，{operator.jurisdiction}）运营的公开目录，主要办公地址为{" "}
        {operator.address.formatted}（母公司网站：{" "}
        <a className="underline" href={operator.url} target="_blank" rel="noopener noreferrer">
          exgrowth.tech
        </a>
        ）。{operator.legalName} 为通过 FrameStack 收集的个人信息的数据控制方。浏览目录无需账号，厂商收录免费。
      </p>
      <p>
        若你通过 <code>/zh/submit</code> 提交收录申请，你填写的工具名称、官网、分类、定价与演示链接、技术能力、简介及联系邮箱将通过{" "}
        <a className="underline" href="https://resend.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer">Resend</a> 直接投递至我们的审核收件箱（<code>{operator.email}</code>）。上述信息仅用于依据{" "}
        <Link className="text-primary underline" href="/zh/terms#review-policy">上架与审核细则</Link> 对照公开官网完成资质审核、回复补充说明或状态问询，以及防垃圾拦截。若你加入邮件订阅，我们仅保存邮箱以便后续发信。我们绝不向任何第三方出售或出租提交邮箱。
      </p>
      <p>
        付费服务（Express Dofollow、Launch &amp; GEO 增长包、分类与全站精选赞助位、Launch Surge 全案、季度通票、工作室 5 席包以及 Pro 目录数据集与本地 MCP）的支付由{" "}
        <a className="underline" href="https://stripe.com/privacy" target="_blank" rel="noopener noreferrer">Stripe</a> 按 PCI-DSS 合规标准处理。{operator.legalName} 不会接收或存储原始银行卡号，仅通过 Stripe Webhook 接收订单确认元数据（结账会话 ID、付款邮箱、支付状态及所购方案）用于交付、准入复核、开具发票与售后服务。
      </p>
      <p>
        订单确认与交付回信通过{" "}
        <a className="underline" href="https://resend.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer">Resend</a> 由 <code>{operator.email}</code> 发信。你的账单邮箱仅用于订单交付、排期沟通与售后响应，绝不用于未经请求的营销群发。
      </p>
      <p>
        托管本站的服务商可能保留标准请求日志，例如 IP、浏览器与所请求页面。主题偏好若有存储，仅保存在你的浏览器本地。
      </p>
      <p>
        我们仅在部分免费目录页、分类页、对比页、替代方案页与地区指南页的下方手动展示位使用 Google AdSense（发布商编号 <code>pub-1268086029305913</code>，已在 <code>/ads.txt</code> 声明），且严格关闭自动广告（Auto Ads）。首页、提交页、推广/赞助页、数据集页、法律条款页以及所有付费、赞助或合作推广的工具详情页均保持零展示广告。启用广告展示时，Google 及第三方广告合作方可能使用 Cookie 或本地存储投放个性化或非个性化广告。针对欧洲经济区（EEA）、英国及瑞士访客，我们接入经 Google 认证的 IAB 透明度与同意框架（TCF v2.2）同意管理平台（CMP），在写入广告存储或展示个性化广告前征求你的明确选择，且你可随时修改或撤回同意。你也可通过{" "}
        <a className="underline" href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer">
          Google 广告设置
        </a>{" "}
        或{" "}
        <a className="underline" href="https://optout.aboutads.info/" target="_blank" rel="noopener noreferrer">
          Digital Advertising Alliance
        </a>{" "}
        退出个性化广告。
      </p>
      <p>
        我们使用 Vercel Web Analytics 统计页面浏览。该服务无 Cookie：不设置 Cookie，也不跨站追踪。它记录页面、来源、国家、浏览器、操作系统与设备类型，并以每日重置的请求哈希统计访客。详见{" "}
        <a className="underline" href="https://vercel.com/docs/analytics/privacy-policy">
          Vercel Web Analytics 隐私说明
        </a>
        。
      </p>
      <p>
        工具页会链到厂商站点、GitHub 及其他公开来源；这些站点各自有隐私政策。部分合作厂商的外链使用已明确披露的联盟追踪参数（经由 <code>/go/[slug]</code> 并标记 <code>rel=&quot;sponsored noopener&quot;</code>），合作方可能使用返佣来源 Cookie，但绝不影响自然排序或官网核验结果。
      </p>
      <h2 className="mt-2 font-heading text-2xl font-semibold">联系与隐私请求</h2>
      <p>
        如需查询、更正或删除你的个人信息，请通过邮箱{" "}
        <a className="text-primary underline" href={`mailto:${operator.email}`}>
          {operator.email}
        </a>{" "}
        联系 {operator.legalName}，或致函 {operator.legalName}，{operator.address.formatted}。
      </p>
    </article>
  );
}
