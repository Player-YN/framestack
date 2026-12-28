import { BestIndexView } from "@/components/views/best-view";
import { bestHreflangMap, getAllBestCollections } from "@/lib/best-collections";
import { tools } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";

/** Pure static Edge CDN cache; zero timed ISR churn. */
export const revalidate = false;

export const metadata = pageMetadata({
  title: `Best AI Video Editing Tools by Workflow (2026) — ${getAllBestCollections().length} Audited Buyer Guides`,
  description: `Compare ${tools.length} audited AI video editing tools across 12 high-intent 2026 buyer guides: MCP servers, free silence cutters, DaVinci Resolve & Premiere Pro plugins, open-source editors, shorts clippers, and video APIs.`,
  path: "/best",
  locale: "en",
  languages: bestHreflangMap("en"),
});

export default function BestIndexPage() {
  return <BestIndexView locale="en" />;
}
