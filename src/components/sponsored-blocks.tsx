import Link from "next/link";
import { summaryFor } from "@/lib/catalog";
import { firstScreen, type Entry } from "@/lib/sponsors";
import type { Locale } from "@/lib/types";

function Badge({ zh }: { zh: boolean }) {
  return <span className="rounded border border-amber-500/60 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-600 dark:text-amber-400">{zh ? "赞助 · Sponsored" : "Sponsored"}</span>;
}

function EntryLink({ entry, locale }: { entry: Entry; locale: Locale }) {
  const zh = locale === "zh";
  const p = zh ? "/zh" : "";
  if (entry.kind === "sponsored") {
    const s = entry.sponsor;
    return (
      <a href={s.url} target="_blank" rel="sponsored noopener" data-sponsored="true" className="flex h-full flex-col gap-1 rounded-lg border border-amber-500/40 bg-surface-2 p-3 hover:border-amber-500">
        <span className="flex items-center gap-2"><span className="text-sm font-semibold">{s.name}</span><Badge zh={zh} /></span>
        <span className="line-clamp-2 text-xs text-muted-foreground">{zh ? s.taglineZh || s.tagline : s.tagline}</span>
      </a>
    );
  }
  const t = entry.tool;
  return (
    <Link href={`${p}/tools/${t.slug}`} className="flex h-full flex-col gap-1 rounded-lg border border-border bg-surface-2 p-3 hover:border-primary">
      <span className="text-sm font-semibold">{t.name}</span>
      <span className="line-clamp-2 text-xs text-muted-foreground">{summaryFor(t, locale)}</span>
    </Link>
  );
}

export function FirstScreenPicks({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const { carousel, trending } = firstScreen();
  return (
    <section className="grid gap-6 lg:grid-cols-[1.6fr_1fr]" aria-label={zh ? "精选与热门" : "Featured and trending"}>
      <div className="flex flex-col gap-3">
        <h2 className="h3 text-lg">{zh ? "精选" : "Featured"}</h2>
        <ul className="flex snap-x gap-3 overflow-x-auto pb-1 sm:grid sm:grid-cols-2 sm:overflow-visible xl:grid-cols-4">
          {carousel.map((e, i) => <li key={i} className="min-w-[70%] snap-start sm:min-w-0"><EntryLink entry={e} locale={locale} /></li>)}
        </ul>
      </div>
      <div className="flex flex-col gap-3">
        <h2 className="h3 text-lg">{zh ? "热门 Trending" : "Trending"}</h2>
        <ol className="flex flex-col gap-2">
          {trending.map((e, i) => (
            <li key={i} className="flex items-stretch gap-2">
              <span className="w-5 pt-3 text-right font-mono text-xs text-muted-foreground">{i + 1}</span>
              <div className="flex-1"><EntryLink entry={e} locale={locale} /></div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
