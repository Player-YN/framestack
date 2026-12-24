import { Navigation15, type NavLinkItem } from "@/components/blocks/navigation-15";
import { SiteRibbon } from "@/components/site-ribbon";
import { tools } from "@/lib/catalog";
import { activeRibbonSponsor } from "@/lib/sponsors";

export function SiteHeader({ locale = "en" }: { locale?: "en" | "zh" }) {
  const zh = locale === "zh";
  const p = zh ? "/zh" : "";
  const ribbonSponsor = activeRibbonSponsor() ?? null;
  const links: NavLinkItem[] = [
    { href: `${p}/tools`, match: `${p}/tools`, label: zh ? "工具" : "Tools" },
    { href: `${p}/#hubs`, match: `${p}/category`, label: zh ? "分类" : "Hubs" },
    { href: `${p}/compare`, match: `${p}/compare`, label: zh ? "对比" : "Compare" },
    { href: `${p}/sponsor`, match: `${p}/sponsor`, label: zh ? "推广" : "Promote" },
  ];
  return (
    <Navigation15
      locale={locale}
      ribbon={<SiteRibbon locale={locale} sponsor={ribbonSponsor} />}
      links={links}
      searchPlaceholder={zh ? `搜索 ${tools.length} 个工具、MCP、API…` : `Search ${tools.length} tools, MCP, APIs…`}
      submit={{ href: `${p}/submit`, label: zh ? "提交收录" : "Submit a listing" }}
    />
  );
}
