import { CompareIndexView } from "@/components/views/compare-index-view";
import { buildHreflangMap } from "@/lib/i18n-indexation";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Compare AI agent video editing tools",
  description: "Side-by-side comparisons of AI video editing tools: MCP servers, chat editors, editing APIs, NLE plugins and silence cutters.",
  path: "/compare",
  locale: "en",
  languages: buildHreflangMap("en", "compareIndex"),
});

export default function CompareIndex() {
  return <CompareIndexView locale="en" />;
}
