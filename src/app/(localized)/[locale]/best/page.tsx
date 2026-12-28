import { notFound } from "next/navigation";
import { BestIndexView } from "@/components/views/best-view";
import { LOCALIZED_LOCALES, isLocalizedLocale } from "@/i18n/config";
import {
  bestHreflangMap,
  getAllBestCollections,
  isBestLocaleIndexable,
} from "@/lib/best-collections";
import { tools } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";

export const dynamicParams = false;
/** Pure static Edge CDN cache; zero timed ISR churn. */
export const revalidate = false;

export function generateStaticParams() {
  return LOCALIZED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocalizedLocale(locale)) return {};

  const zh = locale === "zh" || locale === "zh-Hant";
  const indexable = isBestLocaleIndexable(locale);
  const count = getAllBestCollections().length;

  return pageMetadata({
    title: zh
      ? `2026 年最佳 AI 视频剪辑工具榜单（${count} 大高频工作流）`
      : `Best AI Video Editing Tools by Workflow (2026) — ${count} Audited Guides`,
    description: zh
      ? `基于 FrameStack ${tools.length} 款经官网核验工具实时生成的 12 份 2026 指南：视频剪辑 MCP 服务器、免费去静音、达芬奇与 Premiere AI 插件、开源剪辑框架与程序化视频 API。`
      : `Compare ${tools.length} audited AI video editing tools across ${count} evidence-backed 2026 buyer guides.`,
    path: `/${locale}/best`,
    locale,
    noIndex: !indexable,
    languages: indexable ? bestHreflangMap(locale) : undefined,
  });
}

export default async function LocalizedBestIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocalizedLocale(locale)) notFound();
  return <BestIndexView locale={locale} />;
}
