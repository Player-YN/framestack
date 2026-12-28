import { HomeView } from "@/components/views/home-view";
import { siteConfig } from "@/config/site";
import { buildHreflangMap } from "@/lib/i18n-indexation";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "FrameStack — AI Agent Video Editing Tools (MCP, APIs & Chat Editors)",
  description: siteConfig.description,
  path: "/",
  locale: "en",
  languages: buildHreflangMap("en", "home"),
  useRouteOgImage: true,
});

export default function HomePage() {
  return <HomeView locale="en" />;
}

/** Static + ISR: hourly refresh keeps sponsor windows current. */
export const revalidate = 86400;
