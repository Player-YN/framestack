import { ToolsIndexView } from "@/components/views/tools-index-view";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "AI Agent 剪辑工具目录",
  description:
    "浏览 FrameStack 收录的全部 AI Agent 视频剪辑工具——MCP 服务、对话式剪辑、剪辑 API、NLE 插件与静音切除。属性均对照厂商官网证据核验。",
  path: "/zh/tools",
  alt: { en: "/tools", zh: "/zh/tools" },
  locale: "zh",
});

export default function ToolsIndex() {
  return <ToolsIndexView locale="zh" />;
}
