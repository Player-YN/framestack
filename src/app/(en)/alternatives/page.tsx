import { AlternativesIndexView } from "@/components/views/alternatives-index-view";
import { buildHreflangMap } from "@/lib/i18n-indexation";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Alternatives to AI agent video tools",
  description:
    "Find alternatives to every AI agent video editing tool on FrameStack — ranked by shared hub and control surface (MCP, API, CLI, plugin).",
  path: "/alternatives",
  locale: "en",
  languages: buildHreflangMap("en", "alternativesIndex"),
});

export default function AlternativesIndex() {
  return <AlternativesIndexView locale="en" />;
}
