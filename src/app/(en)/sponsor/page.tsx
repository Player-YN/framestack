import { SponsorWithFaq } from "@/components/views/sponsor-with-faq";
import { pageMetadata } from "@/lib/metadata";

export const revalidate = 3600;

export const metadata = pageMetadata({
  title: "Sponsor & Verified Express",
  description:
    "Fixed 30-day native sponsor slots ($249–$799, Founding-3 launch pricing $179–$599, one-time, no auto-renew) and $149 Verified Express 48h official setup on FrameStack.",
  path: "/sponsor",
  locale: "en",
  alt: { en: "/sponsor", zh: "/zh/sponsor" },
});

export default function SponsorPage() {
  return <SponsorWithFaq locale="en" />;
}
