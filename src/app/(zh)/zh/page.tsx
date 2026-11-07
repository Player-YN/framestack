import { HomeView } from "@/components/views/home-view";
import { siteConfig } from "@/config/site";
import { parseFilters } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "AI Agent 视频剪辑工具目录 — MCP、API、对话式剪辑",
  description: siteConfig.descriptionZh,
  path: "/zh",
  alt: { en: "/", zh: "/zh" },
  locale: "zh",
});

function wantsCatalog(value: string | string[] | undefined) {
  return value === "1" || (Array.isArray(value) && value.includes("1"));
}

export default async function ZhHome({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  return <HomeView locale="zh" state={parseFilters(params)} showCatalog={wantsCatalog(params.catalog)} />;
}
