import { PrivacyView } from "@/components/views/static-pages-views";
import { buildHreflangMap } from "@/lib/i18n-indexation";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description: "How ExGrowth LLC (operator of FrameStack) handles listing submissions, newsletter signups, Stripe checkout & Resend order emails, analytics, and affiliate disclosures.",
  path: "/privacy",
  locale: "en",
  languages: buildHreflangMap("en", "privacy"),
});

export default function PrivacyPage() {
  return <PrivacyView locale="en" />;
}
