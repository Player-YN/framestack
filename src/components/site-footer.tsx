/**
 * Footer adapted from React Bits Pro marketing block `footer-9` ("Full sitemap footer with a giant
 * wordmark"), licensed @reactbits-pro registry. Server-rendered; entrance motion dropped. All prior
 * links, the newsletter form and the third-party listing badges are kept.
 */
import Link from "next/link";
import { CopyrightYear } from "@/components/CopyrightYear";
import { NewsletterForm } from "@/components/newsletter-form";
import { siteConfig } from "@/config/site";
import { hubs } from "@/lib/catalog";
import { marketGuideLinks } from "@/lib/market-guides";

export function SiteFooter({ locale = "en" }: { locale?: "en" | "zh" }) {
  const zh = locale === "zh";
  const p = zh ? "/zh" : "";
  const columns = [
    {
      title: zh ? "分类" : "Hubs",
      links: hubs.slice(0, 6).map((h) => ({ href: `${p}/category/${h.slug}`, label: zh ? h.titleZh : h.title })),
    },
    {
      title: zh ? "更多分类" : "More hubs",
      links: hubs.slice(6).map((h) => ({ href: `${p}/category/${h.slug}`, label: zh ? h.titleZh : h.title })),
    },
    {
      title: "FrameStack",
      links: [
        { href: zh ? "/zh/sponsor" : "/sponsor", label: zh ? "赞助与快速收录" : "Sponsor & Fast-Track" },
        { href: zh ? "/zh/compare" : "/compare", label: zh ? "工具对比" : "Comparisons" },
        { href: zh ? "/zh/alternatives" : "/alternatives", label: zh ? "替代方案" : "Alternatives" },
        { href: zh ? "/zh/about" : "/about", label: zh ? "关于与评测方法" : "About & methodology" },
        { href: zh ? "/zh/submit" : "/submit", label: zh ? "提交收录" : "Submit a listing" },
        { href: zh ? "/zh/terms#review-policy" : "/terms#review-policy", label: zh ? "上架与审核细则" : "Listing & review policy" },
        { href: zh ? "/zh/badge" : "/badge", label: zh ? "收录徽章" : "Verified badge" },
        { href: zh ? "/zh/newsletter" : "/newsletter", label: zh ? "订阅" : "Newsletter" },
        { href: zh ? "/zh/contact" : "/contact", label: zh ? "联系" : "Contact" },
        { href: zh ? "/zh/privacy" : "/privacy", label: zh ? "隐私" : "Privacy" },
        { href: zh ? "/zh/terms" : "/terms", label: zh ? "条款" : "Terms" },
      ],
    },
        {
      title: zh ? "热门对比与工具" : "Popular & Guides",
      links: [
        { href: zh ? "/zh/compare/opus-clip-vs-vizard" : "/compare/opus-clip-vs-vizard", label: "Opus Clip vs Vizard" },
        { href: zh ? "/zh/compare/submagic-vs-captions" : "/compare/submagic-vs-captions", label: "Submagic vs Captions" },
        { href: zh ? "/zh/compare/klap-vs-opus-clip" : "/compare/klap-vs-opus-clip", label: "Klap vs Opus Clip" },
        { href: zh ? "/zh/alternatives/vizard" : "/alternatives/vizard", label: zh ? "Vizard 替代方案" : "Vizard alternatives" },
        { href: zh ? "/zh/alternatives/klap" : "/alternatives/klap", label: zh ? "Klap 替代方案" : "Klap alternatives" },
        { href: zh ? "/zh/tools/klap" : "/tools/klap", label: "Klap" },
        { href: zh ? "/zh/tools/vizard" : "/tools/vizard", label: "Vizard" },
        { href: zh ? "/zh/tools/submagic" : "/tools/submagic", label: "Submagic" },
      ],
    },
  ];
  const networkLinks = [
    { href: "https://exgrowth.tech", label: "ExGrowth LLC" },
    { href: "https://outboundmcp.com", label: zh ? "OutboundMCP (销售与 CRM MCP)" : "OutboundMCP (Sales & CRM MCP)" },
    { href: "https://linkdesk.tools", label: zh ? "LinkDesk (产品发布外链导航)" : "LinkDesk (Launch Directories)" },
    { href: "https://timezonelines.com", label: zh ? "TimeZoneLines (美国时区地图)" : "TimeZoneLines (US Time Zones)" },
  ];
  return (
    <footer className="mt-16 min-w-0 max-w-full overflow-hidden border-t border-border/60 px-4 pb-10 pt-16">
      <div className="mx-auto w-full max-w-content">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12">
          <div className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-4">
            {columns.map((column) => (
              <nav key={column.title} aria-label={column.title} className="min-w-0">
                <h2 className="mb-5 inline-flex rounded-md bg-surface-2 px-2 py-1 text-sm font-medium uppercase tracking-[0.14em] text-muted-foreground">
                  {column.title}
                </h2>
                <ul className="flex flex-col gap-3">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="text-base text-foreground/80 transition-colors duration-200 hover:text-primary">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
          <div className="flex flex-col gap-4">
            <div className="rounded-3xl border border-border/70 bg-surface-1 p-5 sm:p-6">
              <p className="font-heading text-xl font-semibold tracking-tight">FrameStack</p>
              <p className="mt-2 text-base leading-relaxed text-muted-foreground">
                {zh
                  ? "每个属性都来自厂商官网的证据片段；未确认的字段显示为“未核验”。"
                  : "Every attribute comes from an evidence snippet on the vendor's own page. Fields nobody confirmed show as Not verified."}
              </p>
              <div className="mt-4">
                <NewsletterForm compact />
              </div>
            </div>
          </div>
        </div>

        <nav aria-label={zh ? "地区说明" : "Regional guides"} className="mt-12 border-t border-border/60 pt-8">
          <h2 className="mb-2 inline-flex rounded-md bg-surface-2 px-2 py-1 text-sm font-medium uppercase tracking-[0.14em] text-muted-foreground">
            {zh ? "地区说明" : "Regional guides"}
          </h2>
          <p className="mb-4 max-w-reading text-sm text-muted-foreground">
            {zh
              ? "不是本页译文。每个市场单独写，只放核对过的当地工具。"
              : "Not translations of this page. Each market is written on its own, from tools checked for that place."}
          </p>
          <ul className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-x-8">
            {marketGuideLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} hrefLang={link.hrefLang} className="text-base text-foreground/80 transition-colors duration-200 hover:text-primary">
                  <span lang={link.hrefLang}>{link.native}</span>
                  <span className="text-muted-foreground"> · {zh ? link.zh : link.en}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div aria-hidden className="mt-14 select-none sm:mt-16">
          <svg viewBox="0 0 720 120" className="h-auto w-full" focusable="false">
            <text
              x="360"
              y="108"
              textAnchor="middle"
              textLength="712"
              lengthAdjust="spacingAndGlyphs"
              className="fill-[hsl(30_16%_16%)] font-heading"
              style={{ fontSize: "136px", fontWeight: 700, letterSpacing: "-0.04em" }}
            >
              FrameStack
            </text>
          </svg>
        </div>

        <nav aria-label={zh ? "ExGrowth 旗下产品矩阵" : "ExGrowth Network"} className="mt-10 border-t border-border/60 pt-6">
          <h2 className="mb-3 inline-flex rounded-md bg-surface-2 px-2 py-1 text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
            {zh ? "ExGrowth 旗下站点" : "ExGrowth Network"}
          </h2>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-foreground/80">
            {networkLinks.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener"
                  className="transition-colors duration-200 hover:text-primary"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-6 flex min-w-0 flex-col gap-3 border-t border-border/60 pt-6">
          <p className="text-xs leading-relaxed text-muted-foreground">
            {zh
              ? "部分工具外链可能为合作推广链接。赞助广告位与推广链接绝不影响自然排序、属性或官网核验结果。"
              : "Some outbound tool links may be partner/affiliate links. Sponsorships and partner links never affect organic rankings, attributes, or verification."}
          </p>
          <p className="text-sm text-muted-foreground">
            © <CopyrightYear /> FrameStack — {zh ? "由 " : "Operated by "}
            <a
              href={siteConfig.operator.url}
              target="_blank"
              rel="noopener noreferrer"
              className="underline-offset-2 hover:text-foreground hover:underline"
            >
              {siteConfig.operator.legalName}
            </a>
            {zh ? " 运营。" : "."}
          </p>
        </div>
      </div>
    </footer>
  );
}
