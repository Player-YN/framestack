import { MarketToolPage } from "@/components/market/market-view";
import { marketToolMetadata } from "@/lib/market-meta";
import { getMarket } from "@/lib/markets";

export const dynamicParams = false;

export function generateStaticParams() {
  return getMarket("ko").tools.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return marketToolMetadata("ko", slug);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <MarketToolPage locale="ko" slug={slug} />;
}
