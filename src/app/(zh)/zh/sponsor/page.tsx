import { SponsorWithFaq } from "@/components/views/sponsor-with-faq";
import { pageMetadata } from "@/lib/metadata";

export const revalidate = 3600;

export const metadata = pageMetadata({
  title: "赞助位与 48 小时快速收录",
  description:
    "FrameStack 48 小时快速收录 + 高权重详情包（$49 一次性）与全站精选赞助位（$149 / 30 天，全站限 2 席，一次性买断不自动续费）。",
  path: "/zh/sponsor",
  locale: "zh",
  alt: { en: "/sponsor", zh: "/zh/sponsor" },
});

export default function SponsorPage() {
  return <SponsorWithFaq locale="zh" />;
}
