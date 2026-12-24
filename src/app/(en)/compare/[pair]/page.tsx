import { notFound } from "next/navigation";
import { CompareDetailView } from "@/components/views/compare-detail-view";
import { compareSlug, curatedComparePairs, getPair, isIndexedPair } from "@/lib/catalog";
import { buildHreflangMap } from "@/lib/i18n-indexation";
import { pageMetadata } from "@/lib/metadata";

export const dynamicParams = true;
export const revalidate = 86400;

export function generateStaticParams() {
  return curatedComparePairs.map((p) => ({ pair: compareSlug(p.a, p.b) }));
}

export async function generateMetadata({ params }: { params: Promise<{ pair: string }> }) {
  const { pair } = await params;
  const found = getPair(pair);
  if (!found) return {};
  const noIndex = !isIndexedPair(pair);
  return pageMetadata({
    title: `${found.a.name} vs ${found.b.name}: agent editing compared`,
    description: `${found.a.name} vs ${found.b.name} side by side: control surface (MCP, API, CLI), autonomy, export formats, hosting and free tier, each backed by the vendor's own page.`,
    path: `/compare/${pair}`,
    locale: "en",
    noIndex,
    languages: noIndex ? undefined : buildHreflangMap("en", "compare", pair),
  });
}

export default async function ComparePage({ params }: { params: Promise<{ pair: string }> }) {
  const { pair } = await params;
  const found = getPair(pair);
  if (!found) notFound();
  return <CompareDetailView a={found.a} b={found.b} pair={pair} locale="en" />;
}
