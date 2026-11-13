import { notFound } from "next/navigation";
import { MarketComparePage } from "@/components/market/market-view";
import { marketCompareMetadata } from "@/lib/market-meta";
import { getMarket } from "@/lib/markets";

export const dynamicParams = false;

export function generateStaticParams() {
  return [{ pair: getMarket("zh-Hant").compare.slug }];
}

export async function generateMetadata({ params }: { params: Promise<{ pair: string }> }) {
  const { pair } = await params;
  if (pair !== getMarket("zh-Hant").compare.slug) return {};
  return marketCompareMetadata("zh-Hant");
}

export default async function Page({ params }: { params: Promise<{ pair: string }> }) {
  const { pair } = await params;
  if (pair !== getMarket("zh-Hant").compare.slug) notFound();
  return <MarketComparePage locale="zh-Hant" />;
}
