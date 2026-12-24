/**
 * Footer adapted from React Bits Pro marketing block `footer-9` ("Full sitemap footer with a giant
 * wordmark"), licensed @reactbits-pro registry. Server-rendered; entrance motion dropped.
 */
import Link from "next/link";
import { CopyrightYear } from "@/components/CopyrightYear";
import { NewsletterForm } from "@/components/newsletter-form";
import { siteConfig } from "@/config/site";
import { LOCALE_META, SUPPORTED_LOCALES, localePrefix, localizePath } from "@/i18n/config";
import { getDictionary, getLocalizedHub } from "@/i18n/get-dictionary";
import { hubs } from "@/lib/catalog";
import type { Locale } from "@/lib/types";

export function SiteFooter({ locale = "en" }: { locale?: Locale }) {
  const dict = getDictionary(locale);
  const p = localePrefix(locale);
  const zh = locale === "zh";

  const columns = [
    {
      title: dict.footer.hubs,
      links: hubs.slice(0, 6).map((h) => ({ href: `${p}/category/${h.slug}`, label: getLocalizedHub(h, locale).title })),
    },
    {
      title: dict.footer.moreHubs,
      links: hubs.slice(6).map((h) => ({ href: `${p}/category/${h.slug}`, label: getLocalizedHub(h, locale).title })),
    },
    {
      title: "FrameStack",
      links: [
        { href: `${p}/sponsor`, label: dict.nav.promote },
        { href: `${p}/data`, label: dict.ui.data },
        { href: `${p}/compare`, label: dict.ui.compare },
        { href: `${p}/alternatives`, label: dict.ui.alternatives },
        { href: `${p}/about`, label: dict.ui.about },
        { href: `${p}/submit`, label: dict.nav.submit },
        { href: `${p}/terms#review-policy`, label: dict.submit.policyLink },
        { href: `${p}/badge`, label: dict.ui.badge },
        { href: `${p}/newsletter`, label: dict.ui.newsletter },
        { href: `${p}/contact`, label: dict.ui.contact },
        { href: `${p}/privacy`, label: dict.ui.privacy },
        { href: `${p}/terms`, label: dict.ui.terms },
      ],
    },
    {
      title: dict.footer.popular,
      links: [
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
                {dict.footer.tagline}
              </p>
              <div className="mt-4">
                <NewsletterForm compact />
              </div>
            </div>
          </div>
        </div>

        <nav aria-label={dict.footer.globalDirectory} className="mt-12 border-t border-border/60 pt-8">
          <h2 className="mb-2 inline-flex rounded-md bg-surface-2 px-2 py-1 text-sm font-medium uppercase tracking-[0.14em] text-muted-foreground">
            {dict.footer.globalDirectory}
          </h2>
          <p className="mb-4 max-w-reading text-sm text-muted-foreground">
            {dict.footer.globalDirectoryNote}
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2.5">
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
                        ? "text-sm font-semibold text-primary"
                        : "text-sm text-foreground/80 transition-colors duration-200 hover:text-primary"
                    }
                  >
                    <span>{meta.nativeName}</span>
                    <span dir="ltr" className="ms-1 font-mono text-[11px] text-muted-foreground [unicode-bidi:isolate]">
                      ({meta.hreflang})
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div aria-hidden className="mt-14 select-none sm:mt-16" dir="ltr">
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

        <nav aria-label={dict.footer.network} className="mt-10 border-t border-border/60 pt-6">
          <h2 className="mb-3 inline-flex rounded-md bg-surface-2 px-2 py-1 text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
            {dict.footer.network}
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
            {dict.footer.affiliateDisclosure}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              © <CopyrightYear /> FrameStack — {dict.footer.operatedBy}{" "}
              <a
                href={siteConfig.operator.url}
                target="_blank"
                rel="noopener noreferrer"
                className="underline-offset-2 hover:text-foreground hover:underline"
              >
                {siteConfig.operator.legalName}
              </a>
              .
            </p>
            <a
              href="https://fwfw.app/item/framestack"
              target="_blank"
              rel="noopener"
              className="inline-flex opacity-80 transition-opacity hover:opacity-100"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://fwfw.app/badge-black.svg"
                width={166}
                height={36}
                alt="Featured on FWFW"
                loading="lazy"
                className="h-9 w-auto rounded-md"
              />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
