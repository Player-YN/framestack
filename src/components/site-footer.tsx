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
        { href: zh ? "/zh/pricing" : "/pricing", label: zh ? "Agent 方案" : "Agent pricing" },
        { href: zh ? "/zh/sponsor" : "/sponsor", label: zh ? "赞助广告位" : "Sponsor a slot" },
        { href: zh ? "/zh/compare" : "/compare", label: zh ? "工具对比" : "Comparisons" },
        { href: zh ? "/zh/alternatives" : "/alternatives", label: zh ? "替代方案" : "Alternatives" },
        { href: zh ? "/zh/about" : "/about", label: zh ? "关于与数据来源" : "About and sources" },
        { href: zh ? "/zh/submit" : "/submit", label: zh ? "提交收录" : "Submit a listing" },
        { href: zh ? "/zh/newsletter" : "/newsletter", label: zh ? "订阅" : "Newsletter" },
        { href: zh ? "/zh/contact" : "/contact", label: zh ? "联系" : "Contact" },
        { href: zh ? "/zh/privacy" : "/privacy", label: zh ? "隐私" : "Privacy" },
        { href: zh ? "/zh/terms" : "/terms", label: zh ? "条款" : "Terms" },
      ],
    },
  ];
  return (
    <footer className="mt-16 min-w-0 max-w-full overflow-hidden border-t border-border/60 px-4 pb-10 pt-16">
      <div className="mx-auto w-full max-w-content">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-16">
          <div className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-3">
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

        <div className="mt-6 flex min-w-0 flex-col gap-4 border-t border-border/60 pt-6">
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
            {zh ? " 运营。" : "."} Built on the MIT nextjs-directory-boilerplate.
          </p>
          <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
            <p className="w-full text-sm text-muted-foreground">{zh ? "也被这些目录收录" : "Also listed on"}</p>
            <a href="https://aitop10.tools/" target="_blank" className="text-sm text-muted-foreground">AiTop10 Tools</a>
            <a href="https://twelve.tools" target="_blank" rel="noopener noreferrer" className="text-sm text-muted-foreground underline-offset-2 hover:underline">
              Twelve Tools
            </a>
            <a href="https://startupfa.me/s/framestack?utm_source=framestack.tools" target="_blank" rel="noopener noreferrer" className="w-fit shrink-0">
              {/* Startup Fame free Verified listing badge (homepage requirement). */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://startupfa.me/badges/featured-badge-small.webp"
                width={224}
                height={36}
                alt="FrameStack - Featured on Startup Fame"
              />
            </a>
            <a href="https://fazier.com" target="_blank" rel="noopener noreferrer" className="w-fit shrink-0">
              {/* Preserve Fazier's official external SVG embed. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://fazier.com/api/v1//public/badges/launch_badges.svg?badge_type=launched&theme=light"
                width={120}
                alt="Fazier badge"
              />
            </a>
            <a href="https://findly.tools/framestack?utm_source=framestack" target="_blank" rel="noopener noreferrer" className="w-fit shrink-0">
              {/* Findly.tools free listing badge (required to publish). */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://findly.tools/badges/findly-tools-badge-light.svg"
                width={140}
                height={40}
                alt="Featured on Findly.tools"
              />
            </a>
            <a href="https://www.indietools.app/products/framestack" target="_blank" rel="noopener noreferrer" className="w-fit shrink-0">
              {/* IndieTools free listing badge (required for Free review). */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://www.indietools.app/badges/listed-on-indietools-light.png"
                width={176}
                height={56}
                alt="Listed on IndieTools"
              />
            </a>
            <a href="https://theaitoolsdir.com/product/framestack?ref=badge" rel="dofollow noopener noreferrer">
              {/* TheAIToolsDir free listing badge (required for free review). */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://theaitoolsdir.com/badge/framestack.svg"
                alt="Featured on TheAIToolsDir"
                width={182}
                height={46}
              />
            </a>
            <a href="https://www.launchvault.dev" target="_blank" title="Feature On Launch Vault" className="w-fit shrink-0">
              {/* Launch Vault free-submit feature badge (dofollow; keep valut spelling in SVG URL). */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://www.launchvault.dev/images/badges/launch-valut-badge.svg"
                width={195}
                height={40}
                alt="Feature On Launch Vault"
                style={{ width: 195, height: "auto" }}
              />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
