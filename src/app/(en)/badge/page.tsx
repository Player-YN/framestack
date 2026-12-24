import { BadgeView } from "@/components/views/static-pages-views";
import { buildHreflangMap } from "@/lib/i18n-indexation";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Listed on FrameStack & Live Evidence Badges",
  description:
    "Embed a live dynamic evidence SVG badge (with real-time receipt count and MCP/API surfaces) or a static Listed on FrameStack badge linking to your verified tool profile.",
  path: "/badge",
  locale: "en",
  languages: buildHreflangMap("en", "badge"),
});

export default function BadgePage() {
  return <BadgeView locale="en" />;
}
