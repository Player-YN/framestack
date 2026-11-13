import Link from "next/link";
import { getMarket, type MarketLocale } from "@/lib/markets";

export function MarketMissing({ locale }: { locale: MarketLocale }) {
  const market = getMarket(locale);
  return (
    <article className="mx-auto flex max-w-reading flex-col gap-4 px-4 py-16">
      <h1 className="font-heading text-4xl">404</h1>
      <p>{market.ui.review}</p>
      <Link href={market.path} className="text-primary underline">
        {market.nativeName}
      </Link>
    </article>
  );
}
