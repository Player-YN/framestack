import Link from "next/link";
import { CopyrightYear } from "@/components/CopyrightYear";
import { NewsletterForm } from "@/components/newsletter-form";
import { hubs } from "@/lib/catalog";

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
    <footer className="mt-10 min-w-0 max-w-full border-t border-border">
      <div className="mx-auto grid min-w-0 max-w-content gap-10 px-4 py-section-sm md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="flex flex-col gap-4">
          <p className="font-heading text-2xl">FrameStack</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            {zh
              ? "每个属性都来自厂商官网的证据片段；未确认的字段显示为“未核验”。"
              : "Every attribute comes from an evidence snippet on the vendor's own page. Fields nobody confirmed show as Not verified."}
          </p>
          <NewsletterForm compact />
        </div>
        {columns.map((column) => (
          <div key={column.title} className="flex flex-col gap-3">
            <p className="text-sm font-semibold text-foreground">{column.title}</p>
            <ul className="flex flex-col gap-2">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted-foreground hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex min-w-0 max-w-content flex-col gap-4 px-4 py-4">
          <p className="text-xs text-muted-foreground">
            © <CopyrightYear /> FrameStack. Built on the MIT nextjs-directory-boilerplate.
          </p>
          <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
            <p className="w-full text-xs text-muted-foreground">{zh ? "也被这些目录收录" : "Also listed on"}</p>
            <a href="https://aitop10.tools/" target="_blank" className="text-xs text-muted-foreground">AiTop10 Tools</a>
            <a href="https://twelve.tools" target="_blank" rel="noopener noreferrer" className="text-xs text-muted-foreground underline-offset-2 hover:underline">
              Twelve Tools
            </a>
            <a href="https://startupfa.me/s/framestack?utm_source=framestack.tools" target="_blank" rel="noopener noreferrer" className="w-fit shrink-0">
              {/* Startup Fame free Verified listing badge (homepage requirement). */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://startupfa.me/badges/featured-badge-small.webp"
                alt="FrameStack - Featured on Startup Fame"
                className="h-5 w-auto max-w-full"
              />
            </a>
            <a href="https://fazier.com" target="_blank" rel="noopener noreferrer" className="w-fit shrink-0">
              {/* Preserve Fazier's official external SVG embed. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://fazier.com/api/v1//public/badges/launch_badges.svg?badge_type=launched&theme=light"
                alt="Fazier badge"
                className="h-5 w-auto max-w-full"
              />
            </a>
            <a href="https://findly.tools/framestack?utm_source=framestack" target="_blank" rel="noopener noreferrer" className="w-fit shrink-0">
              {/* Findly.tools free listing badge (required to publish). */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://findly.tools/badges/findly-tools-badge-light.svg"
                alt="Featured on Findly.tools"
                className="h-5 w-auto max-w-full"
              />
            </a>
            <a href="https://www.indietools.app/products/framestack" target="_blank" rel="noopener noreferrer" className="w-fit shrink-0">
              {/* IndieTools free listing badge (required for Free review). */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://www.indietools.app/badges/listed-on-indietools-light.png"
                alt="Listed on IndieTools"
                className="h-5 w-auto max-w-full"
              />
            </a>
            <a href="https://theaitoolsdir.com/product/framestack?ref=badge" target="_blank" rel="dofollow noopener noreferrer" className="w-fit shrink-0">
              {/* TheAIToolsDir free listing badge (required for free review). */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://theaitoolsdir.com/badge/framestack.svg"
                alt="Featured on TheAIToolsDir"
                className="h-5 w-auto max-w-full"
              />
            </a>
            <a href="https://www.launchvault.dev" target="_blank" title="Feature On Launch Vault" className="w-fit shrink-0">
              {/* Launch Vault free-submit feature badge (dofollow; keep valut spelling in SVG URL). */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://www.launchvault.dev/images/badges/launch-valut-badge.svg"
                alt="Feature On Launch Vault"
                className="h-5 w-auto max-w-full"
              />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
