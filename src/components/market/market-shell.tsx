import Link from "next/link";
import { Menu } from "lucide-react";
import { CopyrightYear } from "@/components/CopyrightYear";
import { SiteAnalytics } from "@/components/site-analytics";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ThemeProvider } from "@/components/ThemeProvider";
import { siteConfig } from "@/config/site";
import { fontBody, fontHeading, fontMono } from "@/lib/fonts";
import { JsonLd, organizationSchema, websiteSchema } from "@/lib/structured-data";
import { getMarket, marketComparePath, marketToolPath, markets, type MarketLocale } from "@/lib/markets";
import { cn } from "@/lib/utils";

/** Latin body face, then the regional faces these markets actually need. */
const marketFontFamily =
  'var(--font-body), "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", "PingFang TC", "Microsoft JhengHei", "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans Devanagari", "Nirmala UI", "Noto Sans Arabic", "Geeza Pro", "Tahoma", sans-serif';

const directories = [
  { href: "/", hrefLang: "en", labelKey: "directoryEn" as const },
  { href: "/zh", hrefLang: "zh-CN", labelKey: "directoryZh" as const },
];

export function MarketShell({ locale, children }: { locale: MarketLocale; children: React.ReactNode }) {
  const market = getMarket(locale);
  const links = [
    { href: market.path, label: market.ui.home },
    ...market.tools.map((tool) => ({ href: marketToolPath(locale, tool.slug), label: tool.brand })),
    { href: marketComparePath(locale), label: market.ui.choose },
  ];
  return (
    <html lang={market.htmlLang} dir={market.dir ?? "ltr"} className="dark" suppressHydrationWarning>
      <body
        className={cn("market-root flex min-h-screen flex-col bg-background text-foreground antialiased", fontHeading.variable, fontBody.variable, fontMono.variable)}
        style={{ fontFamily: marketFontFamily }}
      >
        <JsonLd data={[organizationSchema(), websiteSchema()]} />
        <ThemeProvider>
          <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
            <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:font-semibold focus:text-primary-foreground">
              {market.nativeName}
            </a>
            <div className="mx-auto flex h-14 max-w-content items-center gap-2 px-4">
              <Link href={market.path} className="flex shrink-0 items-center gap-2">
                <span aria-hidden className="grid size-7 place-items-center rounded-sm border border-primary">
                  <span className="size-2.5 bg-primary" />
                </span>
                <span className="font-heading text-sm font-semibold tracking-tight">FrameStack</span>
              </Link>
              <nav className="hidden min-w-0 flex-1 items-center gap-1 overflow-x-auto xl:flex" aria-label={market.nativeName}>
                {links.map((link) => (
                  <Button key={link.href} variant="ghost" size="sm" asChild>
                    <Link href={link.href} className="shrink-0">{link.label}</Link>
                  </Button>
                ))}
              </nav>
              <div className="ms-auto flex items-center gap-2">
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="outline" size="icon" className="xl:hidden" aria-label={market.ui.menu}>
                      <Menu />
                    </Button>
                  </SheetTrigger>
                  <SheetContent side={market.dir === "rtl" ? "left" : "right"}>
                    <SheetHeader>
                      <SheetTitle className="font-heading">FrameStack</SheetTitle>
                    </SheetHeader>
                    <nav className="mt-6 flex flex-col gap-1">
                      {links.map((link) => (
                        <SheetClose key={link.href} asChild>
                          <Button variant="ghost" className="justify-start" asChild>
                            <Link href={link.href}>{link.label}</Link>
                          </Button>
                        </SheetClose>
                      ))}
                    </nav>
                  </SheetContent>
                </Sheet>
              </div>
            </div>
          </header>
          <main id="main" className="flex-1">{children}</main>
          <footer className="mt-10 border-t border-border">
            <div className="mx-auto flex max-w-content flex-col gap-6 px-4 py-8">
              <p className="max-w-reading text-sm text-muted-foreground">{market.ui.review}</p>
              <nav className="flex flex-col gap-3" aria-label={market.ui.otherLocales}>
                <p className="text-xs uppercase tracking-wide text-primary">{market.ui.otherLocales}</p>
                <p className="text-sm text-muted-foreground">{market.ui.otherLocalesNote}</p>
                <ul className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                  {markets.map((item) => (
                    <li key={item.locale}>
                      <Link href={item.path} hrefLang={item.htmlLang} lang={item.htmlLang} className="text-sm underline-offset-2 hover:underline" aria-current={item.locale === locale ? "page" : undefined}>
                        {item.nativeName}
                      </Link>
                    </li>
                  ))}
                  {directories.map((item) => (
                    <li key={item.href}>
                      <Link href={item.href} hrefLang={item.hrefLang} className="text-sm underline-offset-2 hover:underline">
                        {market.ui[item.labelKey]}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <p className="text-xs text-muted-foreground">{market.ui.checked}</p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border/60 pt-4 text-xs text-muted-foreground">
                <span>
                  © <CopyrightYear /> FrameStack — Operated by{" "}
                  <a
                    href={siteConfig.operator.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline-offset-2 hover:text-foreground hover:underline"
                  >
                    {siteConfig.operator.legalName}
                  </a>
                </span>
                <Link href="/privacy" className="underline-offset-2 hover:text-foreground hover:underline">
                  Privacy
                </Link>
                <Link href="/terms" className="underline-offset-2 hover:text-foreground hover:underline">
                  Terms
                </Link>
                <Link href="/contact" className="underline-offset-2 hover:text-foreground hover:underline">
                  Contact
                </Link>
              </div>
            </div>
          </footer>
        </ThemeProvider>
        <SiteAnalytics />
      </body>
    </html>
  );
}
