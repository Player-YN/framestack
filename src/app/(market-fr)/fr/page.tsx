import { MarketHome } from "@/components/market/market-view";
import { marketHomeMetadata } from "@/lib/market-meta";

export const metadata = marketHomeMetadata("fr");

export default function Page() {
  return <MarketHome locale="fr" />;
}
