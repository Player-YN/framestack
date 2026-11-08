import Link from "next/link";
import SpotlightCard from "@/components/SpotlightCard";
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

function EntryBody({ entry, locale }: { entry: Entry; locale: Locale }) {
  const zh = locale === "zh";
  if (entry.kind === "sponsored") {
    const s = entry.sponsor;
    return (
      <>
        <span className="flex flex-wrap items-center gap-2">
          <span className="text-base font-semibold">{s.name}</span>
          <Badge zh={zh} />
        </span>
        <span className="line-clamp-3 text-base leading-snug text-muted-foreground">{zh ? s.taglineZh || s.tagline : s.tagline}</span>
      </>
    );
  }
  const t = entry.tool;
  return (
    <>
      <span className="text-base font-semibold">{t.name}</span>
      <span className="line-clamp-3 text-base leading-snug text-muted-foreground">{summaryFor(t, locale)}</span>
    </>
  );
}

function EntryLink({ entry, locale, framed }: { entry: Entry; locale: Locale; framed?: boolean }) {
  const zh = locale === "zh";
  const p = zh ? "/zh" : "";
  const body = <EntryBody entry={entry} locale={locale} />;
  if (!framed) {
    const className = "flex h-full flex-col gap-1 border-b border-border py-2.5 hover:border-primary";
    if (entry.kind === "sponsored") {
      const s = entry.sponsor;
      return (
        <a href={s.url} target="_blank" rel="sponsored noopener" data-sponsored="true" className={className}>
          {body}
        </a>
      );
    }
    return (
      <Link href={`${p}/tools/${entry.tool.slug}`} className={className}>
        {body}
      </Link>
    );
  }
  const linkClass = "flex h-full min-h-0 flex-col gap-2";
  const card = (
    <SpotlightCard
      className={`film-frame h-full min-h-0 hover:border-primary ${entry.kind === "sponsored" ? "border-primary/50" : ""}`}
      spotlightColor="#E2A01A"
      intensity={0.2}
      spotlightSize={168}
      softness={0.82}
      borderGlow={0.4}
      proximity={40}
      flare={false}
      grain={0}
      ambient={false}
    >
      {entry.kind === "sponsored" ? (
        <a href={entry.sponsor.url} target="_blank" rel="sponsored noopener" data-sponsored="true" className={linkClass}>
          {body}
        </a>
      ) : (
        <Link href={`${p}/tools/${entry.tool.slug}`} className={linkClass}>
          {body}
        </Link>
      )}
    </SpotlightCard>
  );
  return card;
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
