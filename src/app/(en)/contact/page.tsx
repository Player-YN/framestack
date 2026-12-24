import { ContactView } from "@/components/views/static-pages-views";
import { buildHreflangMap } from "@/lib/i18n-indexation";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Contact, sponsorships & enterprise advisory",
  description:
    "Reach FrameStack and its operator ExGrowth LLC for listing corrections, Launch & Sponsor plans ($19–$299; Featured Sponsor $199/30d), or enterprise pipeline advisory.",
  path: "/contact",
  locale: "en",
  languages: buildHreflangMap("en", "contact"),
});

export default function ContactPage() {
  return <ContactView locale="en" />;
}
