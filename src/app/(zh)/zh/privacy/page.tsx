import { Crumbs } from "@/components/crumbs";
import { siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/metadata";
import { JsonLd, breadcrumbSchema } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "隐私政策",
  description: "ExGrowth LLC（FrameStack 运营方）如何处理收录申请、邮件订阅、访问统计与 Agent 访问测试结账。",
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
      <p>最近更新：2026 年 12 月 8 日。</p>
      <p>
        FrameStack（framestack.tools）是由 <strong>{operator.legalName}</strong>（美国怀俄明州有限责任公司，{operator.jurisdiction}）运营的公开目录，主要办公地址为{" "}
        {operator.address.formatted}（母公司网站：{" "}
        <a className="underline" href={operator.url} target="_blank" rel="noopener noreferrer">
          exgrowth.tech
        </a>
        ）。{operator.legalName} 为通过 FrameStack 收集的个人信息的数据控制方。浏览目录无需账号，厂商收录免费。
      </p>
      <p>
        若你申请收录，我们会保存工具名称、网站、分类、简介、联系邮箱以及免费收录提交内容。若你加入订阅，我们会保存该邮箱。这些记录用于审核收录。邮件订阅尚未开始发送。我们不会出售上述信息。
      </p>
      <p>
        Agent 访问结账使用 Stripe 测试模式。支付详情由 Stripe 处理。演示权限记录会保存结账会话、客户与订阅标识、邮箱以及所选方案。API
        密钥下发与事务邮件尚未实现。
      </p>
      <p>
        托管本站的服务商可能保留标准请求日志，例如 IP、浏览器与所请求页面。主题偏好若有存储，仅保存在你的浏览器本地。
      </p>
      <p>
        我们可能使用 Google AdSense 或类似广告合作方在本站展示广告。这些合作方可能使用 Cookie
        或类似技术，根据你对本站或其他网站的既往访问投放广告。你可通过{" "}
        <a className="underline" href="https://www.google.com/settings/ads">
          Google 广告设置
        </a>{" "}
        或行业工具如{" "}
        <a className="underline" href="https://optout.aboutads.info/">
          Digital Advertising Alliance
        </a>{" "}
        退出个性化广告。广告尚未上线；启用后本说明适用。
      </p>
      <p>
        我们使用 Vercel Web Analytics 统计页面浏览。该服务无 Cookie：不设置 Cookie，也不跨站追踪。它记录页面、来源、国家、浏览器、操作系统与设备类型，并以每日重置的请求哈希统计访客。详见{" "}
        <a className="underline" href="https://vercel.com/docs/analytics/privacy-policy">
          Vercel Web Analytics 隐私说明
        </a>
        。
      </p>
      <p>
        工具页会链到厂商站点、GitHub 及其他公开来源；这些站点各自有隐私政策。目录中的联盟标记均未开启。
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
