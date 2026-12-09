import { PricingWithFaq } from "@/components/views/pricing-with-faq";
import { pageMetadata } from "@/lib/metadata";

export const revalidate = 3600;

export const metadata = pageMetadata({
  title: "Pro 数据集与本地 MCP 方案",
  description:
    "目录免费浏览。购买带官网原文证据的 Pro 数据集（JSON/CSV）与本地 framestack-mcp 包（$49 一次性）或团队年度更新包（$129/年，不自动续费）。",
  path: "/zh/pricing",
  locale: "zh",
  alt: { en: "/pricing", zh: "/zh/pricing" },
});

export default function PricingPage() {
  return <PricingWithFaq locale="zh" />;
}
