import { MarketShell } from "@/components/market/market-shell";
import "../../globals.css";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <MarketShell locale="ko">{children}</MarketShell>;
}
