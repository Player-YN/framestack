import { MarketHome } from "@/components/market/market-view";
import { marketHomeMetadata } from "@/lib/market-meta";

export const metadata = marketHomeMetadata("ja");

export default function Page() {
  return <MarketHome locale="ja" />;
}
