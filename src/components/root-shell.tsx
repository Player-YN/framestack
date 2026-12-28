import { MotionProvider } from "@/components/motion/motion-provider";
import { SiteAnalytics } from "@/components/site-analytics";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { StudioShell } from "@/components/studio-shell";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Toaster } from "@/components/ui/sonner";
import { getLocaleMeta } from "@/i18n/config";
import { getClientI18n, getLocalizedHub } from "@/i18n/get-dictionary";
import { hubs, tools } from "@/lib/catalog";
import { fontBody, fontDisplay, fontHeading, fontMono, fontSerif } from "@/lib/fonts";
import { JsonLd, organizationSchema, websiteSchema } from "@/lib/structured-data";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

export function RootShell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const meta = getLocaleMeta(locale);
  const hubOptions = hubs.map((h) => ({ slug: h.slug, name: getLocalizedHub(h, locale).title }));
  const clientI18n = getClientI18n(locale);
  return (
    <html
      lang={meta.htmlLang}
      dir={meta.dir}
      className={cn(
        "light",
        fontDisplay.variable,
        fontSerif.variable,
        fontHeading.variable,
        fontBody.variable,
        fontMono.variable,
      )}
      suppressHydrationWarning
    >
      <body
        className={cn(
          "fs-paper-grid flex min-h-screen min-w-0 flex-col overflow-x-clip font-body text-foreground antialiased",
          fontDisplay.variable,
          fontSerif.variable,
          fontHeading.variable,
          fontBody.variable,
          fontMono.variable,
        )}
      >
        <JsonLd data={[organizationSchema(), websiteSchema()]} />
        <ThemeProvider>
          <MotionProvider>
            <StudioShell
              toolCount={tools.length}
              categories={hubOptions}
              locale={locale}
              i18n={clientI18n}
            >
              <SiteHeader locale={locale} />
              <main id="main" tabIndex={-1} className="w-full min-w-0 flex-1 scroll-mt-16 focus-visible:outline-none">
                {children}
              </main>
              <SiteFooter locale={locale} />
              <Toaster />
            </StudioShell>
          </MotionProvider>
        </ThemeProvider>
        <SiteAnalytics />
      </body>
    </html>
  );
}
