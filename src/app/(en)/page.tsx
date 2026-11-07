import { HomeView } from "@/components/views/home-view";
import { parseFilters } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";
import { siteConfig } from "@/config/site";

export const metadata = pageMetadata({
  title: "AI agent video editing tools — MCP, APIs, chat editors",
  description: siteConfig.description,
  path: "/",
  alt: { en: "/", zh: "/zh" },
});

function wantsCatalog(value: string | string[] | undefined) {
  return value === "1" || (Array.isArray(value) && value.includes("1"));
}

export default async function HomePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  return <HomeView locale="en" state={parseFilters(params)} showCatalog={wantsCatalog(params.catalog)} />;
}
