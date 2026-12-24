import { SubmitView } from "@/components/views/submit-view";
import { buildHreflangMap } from "@/lib/i18n-indexation";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Submit a listing",
  description:
    "Submit an AI agent video editing tool to FrameStack for free, or go live in <5 min with permanent dofollow, multilingual rich card, and AI GEO citation ($19–$299).",
  path: "/submit",
  locale: "en",
  languages: buildHreflangMap("en", "submit"),
});

export default function SubmitPage() {
  return <SubmitView locale="en" />;
}
