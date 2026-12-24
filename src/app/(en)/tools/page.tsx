import { ToolsIndexView } from "@/components/views/tools-index-view";
import { buildHreflangMap } from "@/lib/i18n-indexation";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "AI agent video editing tools",
  description:
    "Browse every AI agent video editing tool on FrameStack — MCP servers, chat editors, editing APIs, NLE plugins, and silence cutters. Attributes checked against official pages.",
  path: "/tools",
  locale: "en",
  languages: buildHreflangMap("en", "toolsIndex"),
});

export default function ToolsIndex() {
  return <ToolsIndexView locale="en" />;
}
