import { SponsorView } from "@/components/views/sponsor-view";
import { pageMetadata } from "@/lib/metadata";
import { testStripe } from "@/lib/stripe";

export const metadata = pageMetadata({
  title: "Sponsor a homepage slot", description: "Homepage carousel $59/week or $179/month; Trending #2 $99/week or $299/month; Trending #3 $69/week or $199/month; bundle $329/month.", path: "/sponsor", locale: "en",
  alt: { en: "/sponsor", zh: "/zh/sponsor" },
});
export default async function SponsorPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  return <SponsorView locale="en" success={params.checkout === "success"} stripeConfigured={Boolean(testStripe())} />;
}
