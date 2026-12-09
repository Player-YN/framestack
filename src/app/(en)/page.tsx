import { HomeView } from "@/components/views/home-view";
import { pageMetadata } from "@/lib/metadata";
import { siteConfig } from "@/config/site";

export const metadata = pageMetadata({
  title: "FrameStack — AI Agent Video Editing Tools (MCP, APIs & Chat Editors)",
  description: siteConfig.description,
  path: "/",
  alt: { en: "/", zh: "/zh" },
  useRouteOgImage: true,
});

export default function HomePage() {
  return <HomeView locale="en" />;
}

/** Static + ISR: no searchParams, so / and /zh are cacheable. Hourly refresh keeps sponsor windows current. */
export const revalidate = 3600;
