import type { Metadata } from "next";
import { RootShell } from "@/components/root-shell";
import { generateBaseMetadata } from "@/lib/metadata";
import "../globals.css";

export const metadata: Metadata = generateBaseMetadata();

export default function EnLayout({ children }: { children: React.ReactNode }) {
  return <RootShell locale="en">{children}</RootShell>;
}
