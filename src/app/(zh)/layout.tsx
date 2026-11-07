import type { Metadata } from "next";
import { RootShell } from "@/components/root-shell";
import { siteConfig } from "@/config/site";
import { generateBaseMetadata } from "@/lib/metadata";
import "../globals.css";

const base = generateBaseMetadata();
export const metadata: Metadata = {
  ...base,
  title: { default: "FrameStack — AI Agent 视频剪辑工具目录", template: "%s · FrameStack" },
  description: siteConfig.descriptionZh,
};

export default function ZhLayout({ children }: { children: React.ReactNode }) {
  return <RootShell locale="zh">{children}</RootShell>;
}
