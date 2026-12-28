import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DashboardView } from "@/components/views/dashboard-view";
import { LOCALIZED_LOCALES, isLocalizedLocale } from "@/i18n/config";

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALIZED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const zh = locale === "zh" || locale === "zh-Hant";
  return {
    title: zh ? "创始人控制台 · FrameStack" : "Founder Portal · FrameStack",
    description: zh
      ? "认领你的 AI 视频工具档案，查看 30 天转化、编辑优惠码、检测外链徽章并预订赞助席位。"
      : "Claim your listed AI video tool, inspect 30-day traffic, update promos live, and reserve open sponsor slots.",
    robots: { index: false, follow: false },
  };
}

export default async function LocalizedDashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocalizedLocale(locale)) notFound();
  return <DashboardView locale={locale} />;
}
