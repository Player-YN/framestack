import Link from "next/link";
import { CopyrightYear } from "@/components/CopyrightYear";
import { FrameStackBrandMark } from "@/components/blocks/navigation-15";
import { NewsletterForm } from "@/components/newsletter-form";
import { siteConfig } from "@/config/site";
import { LOCALE_META, SUPPORTED_LOCALES, localePrefix, localizePath } from "@/i18n/config";
import { getDictionary, getLocalizedHub } from "@/i18n/get-dictionary";
import { hubs } from "@/lib/catalog";
import type { Locale } from "@/lib/types";

export function SiteFooter({ locale = "en" }: { locale?: Locale }) {
  const dict = getDictionary(locale);
  const p = localePrefix(locale);
  const zh = locale === "zh" || locale === "zh-Hant";

  const columns = [
    {
      title: dict.footer.hubs,
      links: hubs.slice(0, 6).map((h) => ({
        href: `${p}/category/${h.slug}`,
        label: getLocalizedHub(h, locale).title,
      })),
    },
    {
      title: dict.footer.moreHubs,
      links: hubs.slice(6).map((h) => ({
        href: `${p}/category/${h.slug}`,
        label: getLocalizedHub(h, locale).title,
      })),
    },
    {
      title: "FrameStack",
      links: [
        { href: `${p}/best`, label: zh ? "精选榜单" : "Best Collections" },
        { href: `${p}/recommend`, label: zh ? "Stack 选型器" : "Stack Builder" },
        { href: `${p}/dashboard`, label: zh ? "创始人控制台" : "Dashboard" },
        { href: `${p}/sponsor`, label: dict.nav.promote },
        { href: `${p}/checkout?plan=launch-geo-pack`, label: zh ? "极速收录结账" : "Checkout" },
        { href: `${p}/submit`, label: dict.nav.submit },
        { href: `${p}/data`, label: dict.ui.data },
        { href: `${p}/compare`, label: dict.ui.compare },
        { href: `${p}/alternatives`, label: dict.ui.alternatives },
        { href: `${p}/badge`, label: dict.ui.badge },
        { href: `${p}/newsletter`, label: dict.ui.newsletter },
        { href: `${p}/about`, label: dict.ui.about },
        { href: `${p}/contact`, label: dict.ui.contact },
        { href: `${p}/privacy`, label: dict.ui.privacy },
        { href: `${p}/terms`, label: dict.ui.terms },
      ],
    },
    {
      title: dict.footer.popular,
      links: [
        { href: `${p}/best/best-mcp-servers-for-video-editing`, label: zh ? "最佳视频 MCP" : "Best Video MCP Servers" },
        { href: `${p}/best/best-open-source-ai-video-editors`, label: zh ? "最佳开源剪辑" : "Best Open-Source Editors" },
        { href: `${p}/compare/opus-clip-vs-vizard`, label: "Opus Clip vs Vizard" },
        { href: `${p}/compare/submagic-vs-captions`, label: "Submagic vs Captions" },
        { href: `${p}/compare/klap-vs-opus-clip`, label: "Klap vs Opus Clip" },
        { href: `${p}/alternatives/vizard`, label: `Vizard · ${dict.ui.alternatives}` },
        { href: `${p}/alternatives/klap`, label: `Klap · ${dict.ui.alternatives}` },
        { href: `${p}/tools/klap`, label: "Klap" },
        { href: `${p}/tools/vizard`, label: "Vizard" },
        { href: `${p}/tools/submagic`, label: "Submagic" },
      ],
    },
  ];

  const networkLinks = [
    { href: "https://exgrowth.tech", label: "ExGrowth LLC" },
    {
      href: "https://outboundmcp.com",
      label: zh ? "OutboundMCP (销售与 CRM MCP)" : "OutboundMCP (Sales & CRM MCP)",
    },
    {
      href: "https://linkdesk.tools",
      label: zh ? "LinkDesk (产品发布外链导航)" : "LinkDesk (Launch Directories)",
    },
    {
      href: "https://timezonelines.com",
      label: zh ? "TimeZoneLines (美国时区地图)" : "TimeZoneLines (US Time Zones)",
    },
  ];

  return (
    <footer className="mt-16 min-w-0 max-w-full overflow-hidden border-t border-[rgba(15,17,21,0.08)] bg-[#EFECE5] px-4 pb-8 pt-12">
      <div className="mx-auto w-full max-w-[1440px] px-0 sm:px-3">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12">
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-4">
            {columns.map((column) => (
              <nav key={column.title} aria-label={column.title} className="min-w-0">
                <h2 className="fs-overline mb-3.5 text-[#6B717E]">
                  {column.title}
                </h2>
                <ul className="flex flex-col gap-2">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-[13px] font-medium leading-snug text-[#4A4F5A] transition-colors duration-150 hover:text-[#FF3D1F]"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>

          <div className="flex flex-col gap-3">
            <div className="fs-card-gallery rounded-2xl p-5">
              <FrameStackBrandMark compact />
              <p className="mt-2.5 text-[13px] leading-relaxed text-[#4A4F5A]">
                {dict.footer.tagline}
              </p>
              <div className="mt-4">
                <NewsletterForm compact />
              </div>
            </div>
          </div>
        </div>

        <nav aria-label={dict.footer.globalDirectory} className="mt-10 border-t border-[rgba(15,17,21,0.08)] pt-6">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="fs-overline text-[#6B717E]">
              {dict.footer.globalDirectory}
            </h2>
            <p className="text-xs text-[#6B717E]">{dict.footer.globalDirectoryNote}</p>
          </div>
          <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
            {SUPPORTED_LOCALES.map((code) => {
              const meta = LOCALE_META[code];
              const href = localizePath("/", code);
              const isCurrent = code === locale;
              return (
                <li key={code}>
                  <Link
                    href={href}
                    hrefLang={meta.hreflang}
                    lang={meta.htmlLang}
                    dir={meta.dir}
                    aria-current={isCurrent ? "page" : undefined}
                    className={
                      isCurrent
                        ? "text-xs font-semibold text-[#FF3D1F]"
                        : "text-xs text-[#4A4F5A] transition-colors duration-150 hover:text-[#0F1115]"
                    }
                  >
                    <span>{meta.nativeName}</span>
                    <span
                      dir="ltr"
                      className="ms-1 font-mono text-[10.5px] text-[#6B717E] [unicode-bidi:isolate]"
                    >
                      ({meta.hreflang})
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Soft warm-linen architectural display wordmark */}
        <div aria-hidden className="mt-10 select-none overflow-hidden" dir="ltr">
          <svg viewBox="0 0 720 112" className="h-auto w-full" focusable="false">
            <text
              x="360"
              y="102"
              textAnchor="middle"
              textLength="712"
              lengthAdjust="spacingAndGlyphs"
              className="fill-[#E2DDD1] font-display"
              style={{ fontSize: "130px", fontWeight: 800, letterSpacing: "-0.045em" }}
            >
              FrameStack
            </text>
          </svg>
        </div>

        <nav aria-label={dict.footer.network} className="mt-6 border-t border-[rgba(15,17,21,0.08)] pt-5">
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#4A4F5A]">
            <li className="fs-overline me-1 text-[#6B717E]">{dict.footer.network}</li>
            {networkLinks.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener"
                  className="font-medium transition-colors duration-150 hover:text-[#FF3D1F]"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-5 flex min-w-0 flex-col gap-3 border-t border-[rgba(15,17,21,0.08)] pt-5">
          <p className="text-xs leading-relaxed text-[#6B717E]">
            {dict.footer.affiliateDisclosure}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-[#6B717E]">
              © <CopyrightYear /> FrameStack — {dict.footer.operatedBy}{" "}
              <a
                href={siteConfig.operator.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#4A4F5A] underline-offset-2 hover:text-[#0F1115] hover:underline"
              >
                {siteConfig.operator.legalName}
              </a>
              .
            </p>

            {/* Local inline SVG badge — crisp warm archival card, zero broken external SVGs */}
            <a
              href="https://fwfw.app/item/framestack"
              target="_blank"
              rel="noopener"
              aria-label="Featured on FWFW"
              className="group inline-flex h-8 items-center gap-2 rounded-lg border border-[rgba(15,17,21,0.12)] bg-white px-2.5 text-[#4A4F5A] shadow-[0_1px_2px_rgba(15,17,21,0.03)] transition-colors hover:border-[#0F1115]/40 hover:text-[#0F1115]"
            >
              <svg viewBox="0 0 16 16" className="size-3.5 text-[#FF3D1F]" aria-hidden>
                <rect x="1.5" y="1.5" width="13" height="13" rx="3" fill="none" stroke="currentColor" strokeWidth="1.5" />
                <path d="M5 10.5L8 5.2L11 10.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="flex flex-col leading-none">
                <span className="font-mono text-[8px] uppercase tracking-[0.08em] text-[#6B717E]">
                  Featured on
                </span>
                <span className="font-mono text-[11px] font-semibold tracking-tight text-[#0F1115]">
                  FWFW
                </span>
              </span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
