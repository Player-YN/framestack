import { SponsorWithFaq } from "@/components/views/sponsor-with-faq";
import { pageMetadata } from "@/lib/metadata";

export const revalidate = 3600;

export const metadata = pageMetadata({
  title: "Sponsor & Fast-Track Profile",
  description:
    "Fast-Track 48h listing + bilingual SEO/GEO profile ($49 one-time) and Featured Sponsor Slot ($149 for 30 days, max 2 site-wide, zero auto-renew) on FrameStack.",
  path: "/sponsor",
  locale: "en",
  alt: { en: "/sponsor", zh: "/zh/sponsor" },
});

export default function SponsorPage() {
  return <SponsorWithFaq locale="en" />;
}
