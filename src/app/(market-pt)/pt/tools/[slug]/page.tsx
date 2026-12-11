import { MarketToolPage } from "@/components/market/market-view";
import { marketToolMetadata } from "@/lib/market-meta";
import { getMarket } from "@/lib/markets";

export const dynamicParams = false;

export function generateStaticParams() {
  return getMarket("pt").tools.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return marketToolMetadata("pt", slug);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <MarketToolPage locale="pt" slug={slug} />;
}
