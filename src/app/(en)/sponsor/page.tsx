import { SponsorWithFaq } from "@/components/views/sponsor-with-faq";
import { buildHreflangMap } from "@/lib/i18n-indexation";
import { pageMetadata } from "@/lib/metadata";
import { formatOfferRange } from "@/lib/plans";

export const revalidate = false;

const OFFER_RANGE = formatOfferRange("sponsor-page");

export const metadata = pageMetadata({
  title: `Promote & Launch Your AI Video Tool (${OFFER_RANGE})`,
  description: `Go live in <5 min with permanent dofollow & Ad-Free launch packs (${formatOfferRange("launch")} one-time), exclusive Category Sponsor ($89/30d), Featured Sponsor Slot ($199/30d, max 2 site-wide), Launch Surge Bundle ($299), or 90-day Quarterly Pass ($499).`,
  path: "/sponsor",
  locale: "en",
  languages: buildHreflangMap("en", "sponsor"),
});

export default function SponsorPage() {
  return <SponsorWithFaq locale="en" />;
}
