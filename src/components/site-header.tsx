import { Navigation15, type NavLinkItem } from "@/components/blocks/navigation-15";

export function SiteHeader({ locale = "en" }: { locale?: "en" | "zh" }) {
  const zh = locale === "zh";
  const p = zh ? "/zh" : "";
  const links: NavLinkItem[] = [
    { href: `${p}/tools`, match: `${p}/tools`, label: zh ? "工具" : "Tools" },
    { href: `${p}/#hubs`, match: `${p}/category`, label: zh ? "分类" : "Hubs" },
    { href: `${p}/compare`, match: `${p}/compare`, label: zh ? "对比" : "Compare" },
    { href: `${p}/pricing`, match: `${p}/pricing`, label: zh ? "Agent 方案" : "Agent pricing" },
    { href: `${p}/sponsor`, match: `${p}/sponsor`, label: zh ? "赞助" : "Sponsor" },
  ];
  return <Navigation15 locale={locale} links={links} submit={{ href: `${p}/submit`, label: zh ? "提交收录" : "Submit a listing" }} />;
}
