import type { Metadata } from "next";
import { MarketShell } from "@/components/market/market-shell";
import { generateBaseMetadata } from "@/lib/metadata";
import "../../globals.css";

export const metadata: Metadata = generateBaseMetadata();

export default function Layout({ children }: { children: React.ReactNode }) {
  return <MarketShell locale="zh-Hant">{children}</MarketShell>;
}
