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
      <p>最近更新：2026 年 12 月 12 日。</p>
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
        厂商收录与人工浏览目录免费。{operator.legalName} 提供的独立商业产品包括：Fast-Track 快速收录与高权重详情包（一次性 $49，绝不自动续费），以及固定 30 天精选赞助位（一次性 $149，全站限 2 席，绝不自动续费）。部分指向软件厂商的外链可能包含已明确披露的联盟追踪参数，但绝不影响自然排序或官网核验属性。
      </p>
      <h2 id="review-policy" className="mt-4 scroll-mt-24 font-heading text-2xl font-semibold">
        上架与审核细则
      </h2>
      <ul className="list-disc space-y-1.5 pl-5">
        <li>
          <strong>三项硬性准入门槛与拒收标准：</strong>提交产品须同时满足：(1) 具备可验证的 Agent/程序化控制面（<code>MCP</code>、<code>API</code>、<code>CLI</code>、<code>SDK</code>、<code>Skill</code> 或 <code>NLE 插件</code>），或为文档明确写明剪辑操作与导出格式的专用视频编辑器；(2) 提供免登录可访问的公开产品文档与价格页（或 GitHub 开源协议），足以支持不少于 3 条官网原文核验；(3) 官网与演示链接均真实有效无 404。无公开接口与价格页的封闭网页套壳站、死链、仿冒站及无关产品无论是否付费均直接拒收。
        </li>
        <li>
          <strong>免费收录队列机制：</strong>通过 <code>/zh/submit</code> 提交的免费申请进入约 2–3 周/按月批量人工审核队列（不承诺上线 SLA）；通过后上线基础英文档案，外链标记 <code>rel=&quot;nofollow ugc&quot;</code>。在官网或 GitHub README 挂载{" "}
          <a className="text-primary underline" href="/zh/badge">FrameStack 收录徽章</a> 的符合条件产品，可进入每周优先审核队列（不改变内容审核标准）。
        </li>
        <li>
          <strong>付费产品的编辑防火墙：</strong>购买 $49 快速收录详情包可获得 48 个工作小时内上线保障、永久 <code>dofollow</code> 外链（<code>rel=&quot;noopener&quot;</code>）、中英双语富媒体卡片、MCP/CLI 配置模块，以及优先同步至 <code>framestack-mcp</code> 与开源 AI 数据集（含 1 年内 1 次免费规格更新）。购买 $149 / 30 天精选赞助位可在首页、1 个核心分类及对应替代页获得带 Sponsored 标识的曝光（<code>rel=&quot;sponsored noopener&quot;</code>）。任何付费均不售卖不合格工具的准入权、虚构核验勾号或自然排名。
        </li>
        <li>
          <strong>信息更正与下架权利：</strong>工具厂商或权利人随时可附公开一手证据链接发信至{" "}
          <a className="text-primary underline" href={`mailto:${operator.email}`}>{operator.email}</a> 申请更新规格、纠错或撤下条目。
        </li>
      </ul>
      <h2 className="mt-2 font-heading text-2xl font-semibold">账单、退款与取消政策</h2>
      <p>
        所有付费产品均为一次性购买，不自动续费。付款由 Stripe 处理并提供可下载收据。
      </p>
      <ul className="list-disc space-y-1.5 pl-5">
        <li>
          <strong>精选赞助位（$149 / 30 天）：</strong>若提交素材或产品在上线前未通过准入审核，全额退款；若投放期间有未展示的日历天数，按天比例退款。
        </li>
        <li>
          <strong>Fast-Track 快速收录包（$49）：</strong>若工具不符合收录条件，或未能在收到公开官网/文档链接后的 48 个工作小时内完成审核上线，3 个工作日内全额退款。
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
          <strong>售前核验与咨询：</strong>下单前可直接审阅 <code>/zh/sponsor</code> 实时档期、上述上架与审核细则，以及 <code>/zh/about</code> 核验标准。发送至{" "}
          <a className="text-primary underline" href={`mailto:${operator.email}`}>{operator.email}</a> 的售前咨询将在 24 个工作小时内回复。
        </li>
        <li>
          <strong>售后交付与响应时效：</strong>付款完成后即触发 Stripe 官方收据与 <code>{operator.email}</code> 自动确认回信。$49 快速收录包在 48 个工作小时内完成上线并附 1 年内 1 次免费更正；$149 赞助位在上线前先与买家确认素材及排期。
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
