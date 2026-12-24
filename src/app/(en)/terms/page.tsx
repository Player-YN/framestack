import { TermsView } from "@/components/views/static-pages-views";
import { buildHreflangMap } from "@/lib/i18n-indexation";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Terms of Service",
  description: "Terms of Service for using the FrameStack directory, operated by ExGrowth LLC. Covers free listings, $19–$299 commercial plans ($199/30d Featured Sponsor), and refund policy.",
  path: "/terms",
  locale: "en",
  languages: buildHreflangMap("en", "terms"),
});

export default function TermsPage() {
  return <TermsView locale="en" />;
}
