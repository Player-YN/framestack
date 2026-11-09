import { ToolsIndexView } from "@/components/views/tools-index-view";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "AI agent video editing tools",
  description:
    "Browse every AI agent video editing tool on FrameStack — MCP servers, chat editors, editing APIs, NLE plugins, and silence cutters. Attributes checked against official pages.",
  path: "/tools",
  alt: { en: "/tools", zh: "/zh/tools" },
});

export default function ToolsIndex() {
  return <ToolsIndexView locale="en" />;
}
