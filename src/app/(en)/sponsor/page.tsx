import { SponsorWithFaq } from "@/components/views/sponsor-with-faq";
import { buildHreflangMap } from "@/lib/i18n-indexation";
import { pageMetadata } from "@/lib/metadata";

export const revalidate = 86400;

export const metadata = pageMetadata({
  title: "Promote & Launch Your AI Video Tool ($19–$299)",
  description:
    "Go live in <5 min with permanent dofollow & Ad-Free profile ($19–$49 one-time), exclusive Category Sponsor ($89/30d), Featured Sponsor Slot ($199/30d, max 2 site-wide), or Launch Surge Bundle ($299).",
  path: "/sponsor",
  locale: "en",
  languages: buildHreflangMap("en", "sponsor"),
});

export default function SponsorPage() {
  return <SponsorWithFaq locale="en" />;
}
