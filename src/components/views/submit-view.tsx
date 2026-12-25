import Link from "next/link";
import { Faq1 } from "@/components/blocks/faq-1";
import { Hero20 } from "@/components/blocks/hero-20";
import { Crumbs } from "@/components/crumbs";
import { SubmitForm } from "@/components/submit-form";
import { localePrefix, localizePath } from "@/i18n/config";
import { getDictionary, getLocalizedHub } from "@/i18n/get-dictionary";
import { hubs } from "@/lib/catalog";
import { submitPageFaq } from "@/lib/page-faq";
import { resolveAllPaymentLinks } from "@/lib/stripe";
import { JsonLd, breadcrumbSchema, faqSchema } from "@/lib/structured-data";
import type { Locale } from "@/lib/types";

export function SubmitView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const zh = locale === "zh";
  const p = localePrefix(locale);
  const homePath = localizePath("/", locale);
  const faq = submitPageFaq(locale);
  const paymentLinks = resolveAllPaymentLinks();

  return (
    <div className="mx-auto flex max-w-reading flex-col gap-8 px-gutter py-10">
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: dict.ui.directory, path: homePath },
            { name: dict.submit.title, path: `${p}/submit` },
          ]),
          faqSchema(faq),
        ]}
      />
      <Crumbs items={[{ name: dict.ui.directory, href: homePath }, { name: dict.submit.title }]} />
      <Hero20
        eyebrow={dict.submit.eyebrow}
        title={dict.submit.title}
        description={<>{dict.submit.subtitle}</>}
        metrics={[
          { value: zh ? "免费 / $9 起" : "Free / $9+", label: dict.submit.feeLabel },
          { value: zh ? "官网证据" : "Vendor pages", label: dict.submit.verifiedAgainst },
          { value: hubs.length, label: dict.ui.hubs },
        ]}
      />
      <aside aria-label="Review criteria and queue options" className="panel flex flex-col gap-3 rounded-2xl p-5 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            {zh
              ? "收录准入标准 · 免费 ($0) vs. 插队 ($9) vs. Launch & GEO ($49) vs. Launch Surge ($299)"
              : "Editorial Eligibility · Free ($0) vs. Instant Skip ($9) vs. Launch Pack ($49) vs. Launch Surge ($299)"}
          </p>
          <Link href={`${p}/terms#review-policy`} className="font-mono text-xs text-primary underline underline-offset-4">
            {dict.submit.policyLink} →
          </Link>
        </div>
        <ul className="list-disc space-y-1.5 ps-5 text-muted-foreground">
          {zh ? (
            <>
              <li>
                <strong className="text-foreground">3 项基本准入标准：</strong>（1）具备可验证的 Agent / 程序化接口（<code>MCP</code>、<code>API</code>、<code>CLI</code>、<code>SDK</code>、<code>Skill</code> 或 <code>NLE 插件</code>）或公开文档记录剪辑操作与导出格式的专用视频工具；（2）提供免登录公开文档与价格页（或开源仓库协议），至少支撑 3 项官网原文证据；（3）链接有效无 404。封闭套壳页与死链一律不予收录。
              </li>
              <li>
                <strong className="text-foreground">免费排队通道（$0 · 需首页 Dofollow 回链）：</strong>提交前需在官网首页添加指向 <code>https://framestack.tools</code> 的 dofollow 链接或{" "}
                <Link href={`${p}/badge`} className="text-primary underline">FrameStack 核验徽章</Link>（防机器人垃圾提交），通过核验后进入批次审核并展示基础档案与 <code>rel=&quot;nofollow ugc&quot;</code> 外链。
              </li>
              <li>
                <strong className="text-foreground">Launch &amp; GEO 包（$49）或 Launch Surge 全案（$299）：</strong>在下方表单直接勾选即可 5 分钟极速上线，解锁永久 <code>dofollow</code> 外链、永久零广告主页、多语种富媒体档案与 <code>llms.txt</code> / <code>framestack-mcp</code> 优先同步（不符准入 100% 退款）。
              </li>
            </>
          ) : (
            <>
              <li>
                <strong className="text-foreground">3-Point Quality Bar:</strong> (1) Verifiable agent/programmatic interface (<code>MCP</code>, <code>API</code>, <code>CLI</code>, <code>SDK</code>, <code>Skill</code>, or <code>NLE plugin</code>) or dedicated video editor with documented edit ops &amp; exports; (2) login-free public docs AND pricing page (or OSS repo license) supporting &ge; 3 evidence checks; (3) working non-404 demo/media links. Thin closed web wrappers and broken links are rejected.
              </li>
              <li>
                <strong className="text-foreground">Free Queue ($0 · Backlink-Gated):</strong> To stop automated spam bots, free listings require a live dofollow link or{" "}
                <Link href={`${p}/badge`} className="text-primary underline">Listed on FrameStack badge</Link> on your homepage (verified on submit). Approved free listings publish a basic English card with <code>rel=&quot;nofollow ugc&quot;</code>.
              </li>
              <li>
                <strong className="text-foreground">Launch &amp; GEO Pack ($49) or Launch Surge ($299):</strong> Select directly in the form below for &lt;5 min automated publish, permanent <code>dofollow</code> link, Ad-Free profile forever, multilingual rich card, and priority <code>llms.txt</code> / <code>framestack-mcp</code> sync (100% refund if ineligible).
              </li>
            </>
          )}
        </ul>
      </aside>
      <SubmitForm
        categories={hubs.map((h) => ({ slug: h.slug, name: getLocalizedHub(h, locale).title }))}
        locale={locale}
        paymentLinks={paymentLinks}
      />
      <Faq1 id="faq" title={dict.home.faqTitle} items={faq} />
    </div>
  );
}
