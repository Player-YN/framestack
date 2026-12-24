import { AboutView } from "@/components/views/static-pages-views";
import { buildHreflangMap } from "@/lib/i18n-indexation";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "About, editorial standards & benchmark methodology",
  description:
    "How FrameStack (operated by ExGrowth LLC) audits AI agent video editing tools: official-page verification criteria for MCP servers, editing APIs, NLE exports, pricing transparency, and editorial independence.",
  path: "/about",
  locale: "en",
  languages: buildHreflangMap("en", "about"),
});

export default function AboutPage() {
  return <AboutView locale="en" />;
}
