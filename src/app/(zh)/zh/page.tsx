import { HomeView } from "@/components/views/home-view";
import { siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "FrameStack — AI Agent 视频剪辑工具目录（MCP、API、对话式剪辑）",
  description: siteConfig.descriptionZh,
  path: "/zh",
  alt: { en: "/", zh: "/zh" },
  locale: "zh",
});

export default function ZhHome() {
  return <HomeView locale="zh" />;
}

/** Static + ISR: no searchParams, so / and /zh are cacheable. Hourly refresh keeps sponsor windows current. */
export const revalidate = 3600;
