import { Navigation15, type NavLinkItem } from "@/components/blocks/navigation-15";
import { SiteRibbon } from "@/components/site-ribbon";
import { localePrefix } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { tools } from "@/lib/catalog";
import { activeRibbonSponsor } from "@/lib/sponsors";
import type { Locale } from "@/lib/types";

export function SiteHeader({ locale = "en" }: { locale?: Locale }) {
  const dict = getDictionary(locale);
  const p = localePrefix(locale);
  const ribbonSponsor = activeRibbonSponsor() ?? null;
  const mcpCount = tools.filter((t) => t.controlSurface.includes("mcp")).length;
  const zh = locale === "zh" || locale === "zh-Hant";

  const links: NavLinkItem[] = [
    { href: `${p}/tools`, match: `${p}/tools`, label: dict.nav.tools },
    { href: `${p}/compare`, match: `${p}/compare`, label: dict.nav.compare },
    { href: `${p}/best`, match: `${p}/best`, label: zh ? "榜单" : "Best" },
    {
      href: `${p}/recommend`,
      match: `${p}/recommend`,
      label: zh ? "选型器" : "Stack Builder",
    },
    { href: `${p}/sponsor`, match: `${p}/sponsor`, label: dict.nav.promote },
    {
      href: `${p}/dashboard`,
      match: `${p}/dashboard`,
      label: zh ? "控制台" : "Dashboard",
    },
  ];

  const searchPlaceholder = zh
    ? `搜索 ${tools.length} 款工具、MCP、Resolve...`
    : `Search ${tools.length} tools, MCP, Resolve...`;

  return (
    <Navigation15
      locale={locale}
      ribbon={<SiteRibbon locale={locale} sponsor={ribbonSponsor} />}
      links={links}
      telemetry={{ tools: tools.length, mcp: mcpCount }}
      searchPlaceholder={searchPlaceholder}
      submit={{
        href: `${p}/checkout?plan=launch-geo-pack`,
        label: zh ? "收录 · $49" : "Feature · $49",
      }}
    />
  );
}
