import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd, breadcrumbSchema } from "@/lib/structured-data";
import {
  getMarket,
  getMarketTool,
  marketComparePath,
  marketToolPath,
  type MarketCopy,
  type MarketLocale,
  type MarketTool,
} from "@/lib/markets";

function Discovery({ market, tool }: { market: MarketCopy; tool: MarketTool }) {
  const item = tool.discovery;
  return (
    <section className="flex flex-col gap-3 rounded-md border border-border p-4">
      <h2 className="font-heading text-2xl">{market.ui.provenance}</h2>
      <p>
        <span className="text-muted-foreground">{market.ui.query}: </span>
        {item.query}
        <span className="text-muted-foreground"> ({item.queriedOn})</span>
      </p>
      <p className="text-sm text-muted-foreground">{market.ui.found}</p>
      <a href={item.foundUrl} className="break-all text-primary underline" target="_blank" rel="noopener noreferrer">
        {item.foundLabel}
      </a>
      <p>{item.foundNote}</p>
      <p className="text-sm text-muted-foreground">{market.ui.verified}</p>
      <a href={item.officialUrl} className="break-all text-primary underline" target="_blank" rel="noopener noreferrer">
        {item.officialLabel}
      </a>
      <p>{item.gap}</p>
    </section>
  );
}

function Sources({ title, sources }: { title: string; sources: MarketTool["sources"] }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="font-heading text-2xl">{title}</h2>
      <ul className="flex flex-col gap-3">
        {sources.map((source) => (
          <li key={source.url} className="rounded-md border border-border p-3">
            <a href={source.url} className="break-all text-primary underline" target="_blank" rel="noopener noreferrer">
              {source.label}
            </a>
            <p className="mt-1 text-sm text-muted-foreground">{source.note}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function MarketHome({ locale }: { locale: MarketLocale }) {
  const market = getMarket(locale);
  return (
    <article className="mx-auto flex max-w-reading flex-col gap-8 px-4 py-10">
      <JsonLd data={breadcrumbSchema([{ name: "FrameStack", path: market.path }])} />
      <p className="text-sm text-muted-foreground">{market.ui.review}</p>
      <header className="flex flex-col gap-3">
        <h1 className="font-heading text-4xl">{market.heading}</h1>
        <p>{market.lede}</p>
      </header>
      <section className="flex flex-col gap-2">
        <h2 className="font-heading text-2xl">{market.scenarioTitle}</h2>
        <p>{market.scenario}</p>
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="font-heading text-2xl">{market.criteriaTitle}</h2>
        <ul className="list-disc space-y-2 pl-5">
          {market.criteria.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-2xl">{market.ui.tools}</h2>
        <ul className="flex flex-col gap-3">
          {market.tools.map((tool) => (
            <li key={tool.slug} className="rounded-md border border-border p-4">
              <h3 className="font-heading text-xl">
                <Link href={marketToolPath(locale, tool.slug)} className="underline-offset-2 hover:underline">
                  {tool.brand}
                </Link>
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">{tool.lede}</p>
              <p className="mt-2 text-xs text-muted-foreground">
                {market.ui.query}: {tool.discovery.query}
              </p>
              <p className="mt-2 text-sm">
                <a href={tool.discovery.foundUrl} className="break-all underline" target="_blank" rel="noopener noreferrer">
                  {tool.discovery.foundLabel}
                </a>
              </p>
            </li>
          ))}
        </ul>
        <p>
          <Link href={marketComparePath(locale)} className="text-primary underline">
            {market.ui.choose}
          </Link>
        </p>
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="font-heading text-2xl">{market.gapsTitle}</h2>
        <ul className="list-disc space-y-2 pl-5">
          {market.gaps.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
    </article>
  );
}

export function MarketToolPage({ locale, slug }: { locale: MarketLocale; slug: string }) {
  const market = getMarket(locale);
  const tool = getMarketTool(locale, slug);
  if (!tool) notFound();
  const others = market.tools.filter((item) => item.slug !== tool.slug);
  return (
    <article className="mx-auto flex max-w-reading flex-col gap-8 px-4 py-10">
      <JsonLd
        data={breadcrumbSchema([
          { name: market.nativeName, path: market.path },
          { name: tool.brand, path: marketToolPath(locale, tool.slug) },
        ])}
      />
      <p className="text-sm text-muted-foreground">{market.ui.review}</p>
      <header className="flex flex-col gap-3">
        <p className="text-sm text-muted-foreground">
          <Link href={market.path} className="underline-offset-2 hover:underline">
            {market.nativeName}
          </Link>
        </p>
        <h1 className="font-heading text-4xl">{tool.heading}</h1>
        <p>{tool.lede}</p>
        <p className="text-sm text-muted-foreground">{market.ui.checked}</p>
        <a href={tool.officialUrl} className="break-all text-primary underline" target="_blank" rel="noopener noreferrer">
          {market.ui.official}
        </a>
      </header>
      <section className="flex flex-col gap-2">
        <h2 className="font-heading text-2xl">{market.ui.scenario}</h2>
        <p>{tool.scenario}</p>
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="font-heading text-2xl">{market.ui.fits}</h2>
        <ul className="list-disc space-y-2 pl-5">
          {tool.fits.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="font-heading text-2xl">{market.ui.unfit}</h2>
        <ul className="list-disc space-y-2 pl-5">
          {tool.unfit.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-2xl">{market.criteriaTitle}</h2>
        <dl className="flex flex-col gap-3">
          {tool.facts.map((fact) => (
            <div key={fact.label} className="rounded-md border border-border p-3">
              <dt className="text-sm text-muted-foreground">{fact.label}</dt>
              <dd className="mt-1">{fact.text}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="font-heading text-2xl">{market.ui.limits}</h2>
        <ul className="list-disc space-y-2 pl-5">
          {tool.limits.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      <Discovery market={market} tool={tool} />
      <Sources title={market.ui.sources} sources={tool.sources} />
      <p className="flex flex-col gap-2 text-sm">
        {others.map((item) => (
          <Link key={item.slug} href={marketToolPath(locale, item.slug)} className="underline-offset-2 hover:underline">
            {item.brand}
          </Link>
        ))}
        <Link href={marketComparePath(locale)} className="underline-offset-2 hover:underline">
          {market.ui.choose}
        </Link>
      </p>
    </article>
  );
}

export function MarketComparePage({ locale }: { locale: MarketLocale }) {
  const market = getMarket(locale);
  const left = getMarketTool(locale, market.compare.left);
  const right = getMarketTool(locale, market.compare.right);
  if (!left || !right) notFound();
  return (
    <article className="mx-auto flex max-w-reading flex-col gap-8 px-4 py-10">
      <JsonLd
        data={breadcrumbSchema([
          { name: market.nativeName, path: market.path },
          { name: market.ui.choose, path: marketComparePath(locale) },
        ])}
      />
      <p className="text-sm text-muted-foreground">{market.ui.review}</p>
      <header className="flex flex-col gap-3">
        <p className="text-sm text-muted-foreground">
          <Link href={market.path} className="underline-offset-2 hover:underline">
            {market.nativeName}
          </Link>
        </p>
        <h1 className="font-heading text-4xl">{market.compare.heading}</h1>
        <p>{market.compare.lede}</p>
        <p className="text-sm text-primary">{market.ui.notRanking}</p>
      </header>
      <div className="grid gap-3 sm:grid-cols-2">
        {[left, right].map((tool) => (
          <Link key={tool.slug} href={marketToolPath(locale, tool.slug)} className="rounded-md border border-border p-4 hover:border-primary">
            <span className="font-heading text-xl">{tool.brand}</span>
          </Link>
        ))}
      </div>
      <ol className="flex flex-col gap-4">
        {market.compare.criteria.map((row) => (
          <li key={row.label} className="rounded-md border border-border p-4">
            <h2 className="font-heading text-lg">{row.label}</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <p>
                <span className="block text-xs text-muted-foreground">{left.brand}</span>
                {row.left}
              </p>
              <p>
                <span className="block text-xs text-muted-foreground">{right.brand}</span>
                {row.right}
              </p>
            </div>
          </li>
        ))}
      </ol>
      <Discovery market={market} tool={left} />
      <Discovery market={market} tool={right} />
      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-2xl">{market.ui.choose}</h2>
        <p>{market.compare.chooseLeft}</p>
        <p>{market.compare.chooseRight}</p>
        <p>{market.compare.neither}</p>
      </section>
    </article>
  );
}
