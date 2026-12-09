import { SponsorWithFaq } from "@/components/views/sponsor-with-faq";
import { pageMetadata } from "@/lib/metadata";

export const revalidate = 3600;

export const metadata = pageMetadata({
  title: "赞助广告位与 48 小时加急核验",
  description:
    "FrameStack 固定 30 天原生赞助位（一次性买断不自动续费，创始三席特惠 $179–$599）与 $149 加急 48 小时官方配置核验。",
  path: "/zh/sponsor",
  locale: "zh",
  alt: { en: "/sponsor", zh: "/zh/sponsor" },
});

export default function SponsorPage() {
  return <SponsorWithFaq locale="zh" />;
}
