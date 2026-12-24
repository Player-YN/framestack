import { NewsletterView } from "@/components/views/static-pages-views";
import { buildHreflangMap } from "@/lib/i18n-indexation";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "FrameStack Dispatch — Newsletter",
  description:
    "Join the FrameStack Dispatch waitlist for verified AI video MCP server releases, editing API pricing changes, and side-by-side workflow teardowns. Mail is not sent yet.",
  path: "/newsletter",
  locale: "en",
  languages: buildHreflangMap("en", "newsletter"),
});

export default function NewsletterPage() {
  return <NewsletterView locale="en" />;
}
