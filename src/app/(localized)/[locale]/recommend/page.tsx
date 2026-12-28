import { notFound } from "next/navigation";
import { RecommendView } from "@/components/views/recommend-view";
import {
  LOCALIZED_LOCALES,
  LOCALE_META,
  SUPPORTED_LOCALES,
  isLocalizedLocale,
  localizePath,
} from "@/i18n/config";
import { canonicalFor, pageMetadata } from "@/lib/metadata";

export const revalidate = false;
export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALIZED_LOCALES.map((locale) => ({ locale }));
}

function buildLanguages(): Record<string, string> {
  const map: Record<string, string> = {};
  for (const loc of SUPPORTED_LOCALES) {
    map[LOCALE_META[loc].hreflang] = canonicalFor(localizePath("/recommend", loc));
  }
  map["x-default"] = canonicalFor("/recommend");
  return map;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocalizedLocale(locale)) return {};
  const zh = locale === "zh" || locale === "zh-Hant";
  return pageMetadata({
    title: zh
      ? "工作流选型器 — 3 步组合 AI 视频剪辑工具链"
      : "Workflow Stack Builder — 3-Step AI Video Pipeline",
    description: zh
      ? "按目标、控制方式与预算组合经官网证据核验的 3 步 AI 视频剪辑工作流，支持实时替换备选、导出 MCP/CLI 配置并分享链接。"
      : "Compose a verified 3-step AI video editing stack by goal, control surface, and budget with live swaps and copyable MCP/CLI config.",
    path: `/${locale}/recommend`,
    locale,
    languages: buildLanguages(),
  });
}

export default async function LocalizedRecommendPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocalizedLocale(locale)) notFound();
  return <RecommendView locale={locale} />;
}
