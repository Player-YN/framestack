import { SponsorView } from "@/components/views/sponsor-view";
import { pageMetadata } from "@/lib/metadata";
import { testStripe } from "@/lib/stripe";

export const metadata = pageMetadata({
  title: "赞助首页广告位", description: "首页轮播 $59/周或 $179/月；Trending 第 2 位 $99/周或 $299/月；第 3 位 $69/周或 $199/月；套餐 $329/月。", path: "/zh/sponsor", locale: "zh",
  alt: { en: "/sponsor", zh: "/zh/sponsor" },
});
export default async function SponsorPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  return <SponsorView locale="zh" success={params.checkout === "success"} stripeConfigured={Boolean(testStripe())} />;
}
