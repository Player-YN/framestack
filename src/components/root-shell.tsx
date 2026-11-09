import { SiteAnalytics } from "@/components/site-analytics";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { StudioShell } from "@/components/studio-shell";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Toaster } from "@/components/ui/sonner";
import { hubs, tools } from "@/lib/catalog";
import { fontBody, fontHeading, fontMono } from "@/lib/fonts";
import { JsonLd, organizationSchema, websiteSchema } from "@/lib/structured-data";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

const hits = tools.map((tool) => ({ slug: tool.slug, name: tool.name, category: tool.categories[0] ?? "" }));

export function RootShell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const hubOptions = hubs.map((h) => ({ slug: h.slug, name: locale === "zh" ? h.titleZh : h.title }));
  return (
    <html lang={locale === "zh" ? "zh-CN" : "en"} className="dark" suppressHydrationWarning>
      <body className={cn("flex min-h-screen min-w-0 flex-col overflow-x-clip bg-background font-body text-foreground antialiased", fontHeading.variable, fontBody.variable, fontMono.variable)}>
        <JsonLd data={[organizationSchema(), websiteSchema()]} />
        <ThemeProvider>
          <StudioShell hits={hits} categories={hubOptions} locale={locale}>
            <SiteHeader locale={locale} />
            <main id="main" tabIndex={-1} className="w-full min-w-0 flex-1 scroll-mt-20 focus-visible:outline-none">
              {children}
            </main>
            <SiteFooter locale={locale} />
            <Toaster />
          </StudioShell>
        </ThemeProvider>
        <SiteAnalytics />
      </body>
    </html>
  );
}
