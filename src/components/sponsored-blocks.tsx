import Link from "next/link";
import { summaryFor } from "@/lib/catalog";
import { firstScreen, type Entry } from "@/lib/sponsors";
import type { Locale } from "@/lib/types";

function Badge({ zh }: { zh: boolean }) {
  return (
    <span className="rounded border border-primary/50 px-2 py-0.5 text-sm font-semibold text-primary">
      {zh ? "赞助" : "Sponsored"}
    </span>
  );
}

function EntryLink({ entry, locale, framed }: { entry: Entry; locale: Locale; framed?: boolean }) {
  const zh = locale === "zh";
  const p = zh ? "/zh" : "";
  const frame = framed ? "film-frame h-full min-h-0 hover:border-primary" : "flex h-full flex-col gap-1 border-b border-border py-2.5";
  if (entry.kind === "sponsored") {
    const s = entry.sponsor;
    return (
      <a href={s.url} target="_blank" rel="sponsored noopener" data-sponsored="true" className={`${frame} ${framed ? "border-primary/50" : ""}`}>
        <span className="flex flex-wrap items-center gap-2">
          <span className="text-base font-semibold">{s.name}</span>
          <Badge zh={zh} />
        </span>
        <span className="line-clamp-3 text-base leading-snug text-muted-foreground">{zh ? s.taglineZh || s.tagline : s.tagline}</span>
      </a>
    );
  }
  const t = entry.tool;
  return (
    <Link href={`${p}/tools/${t.slug}`} className={`${frame} hover:border-primary`}>
      <span className="text-base font-semibold">{t.name}</span>
      <span className="line-clamp-3 text-base leading-snug text-muted-foreground">{summaryFor(t, locale)}</span>
    </Link>
  );
}

export function FirstScreenPicks({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const { carousel, trending } = firstScreen();
  return (
    <section className="grid min-w-0 gap-10 lg:grid-cols-[1.4fr_0.8fr]" aria-label={zh ? "精选与热门" : "Featured and trending"}>
      <div className="flex min-w-0 flex-col gap-3">
        <h2 className="font-heading text-2xl font-semibold">{zh ? "精选" : "Featured"}</h2>
        <ul className="filmstrip sm:grid sm:grid-cols-2 sm:overflow-visible xl:grid-cols-4">
          {carousel.map((entry, index) => (
            <li key={index} className="filmstrip-item sm:w-auto sm:max-w-none sm:flex-none">
              <EntryLink entry={entry} locale={locale} framed />
            </li>
          ))}
        </ul>
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        <h2 className="font-heading text-2xl font-semibold">{zh ? "热门" : "Trending"}</h2>
        <ol className="flex flex-col">
          {trending.map((entry, index) => (
            <li key={index} className="grid grid-cols-[1.5rem_minmax(0,1fr)] items-start gap-2">
              <span className="pt-3 text-right font-mono text-base tabular-nums text-muted-foreground">{index + 1}</span>
              <EntryLink entry={entry} locale={locale} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
