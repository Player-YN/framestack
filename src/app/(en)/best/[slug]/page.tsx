import { notFound } from "next/navigation";
import { BestDetailView } from "@/components/views/best-view";
import {
  BEST_COLLECTION_SLUGS,
  bestHreflangMap,
  getBestCollection,
} from "@/lib/best-collections";
import { pageMetadata } from "@/lib/metadata";

export const dynamicParams = false;
/** Pure static Edge CDN cache; zero timed ISR churn. */
export const revalidate = false;

export function generateStaticParams() {
  return BEST_COLLECTION_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const collection = getBestCollection(slug);
  if (!collection) return {};

  return pageMetadata({
    title: `${collection.title} — ${collection.stats.total} Audited Tools`,
    description: collection.metaDescription,
    path: `/best/${slug}`,
    locale: "en",
    languages: bestHreflangMap("en", slug),
  });
}

export default async function BestCollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const collection = getBestCollection(slug);
  if (!collection) notFound();
  return <BestDetailView collection={collection} locale="en" />;
}
