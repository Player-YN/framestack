import { MarketHome } from "@/components/market/market-view";
import { marketHomeMetadata } from "@/lib/market-meta";

export const metadata = marketHomeMetadata("pt");

export default function Page() {
  return <MarketHome locale="pt" />;
}
