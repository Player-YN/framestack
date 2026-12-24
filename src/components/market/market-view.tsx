import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";
import { AdSenseUnit } from "@/components/adsense-unit";
import { isAffiliateTool, outboundLink } from "@/lib/affiliates";
import { getTool, hostOf, tools as catalogTools } from "@/lib/catalog";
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
import type { Tool } from "@/lib/types";

const catalogByHost = new Map<string, Tool>(catalogTools.map((t) => [hostOf(t.url).toLowerCase(), t]));

function matchCatalogTool(tool: MarketTool): Tool | undefined {
  const bySlug = getTool(tool.slug);
  if (bySlug) return bySlug;
  return catalogByHost.get(hostOf(tool.officialUrl).toLowerCase());
}

function marketOutbound(tool: MarketTool, locale: MarketLocale): { href: string; rel: string; isAffiliate: boolean } {
  const matched = matchCatalogTool(tool);
  if (matched) {
    const out = outboundLink(matched, "site", `market_${locale}`);
    return { href: out.href, rel: out.rel, isAffiliate: out.isAffiliate };
  }
  return { href: tool.officialUrl, rel: "noopener noreferrer", isAffiliate: false };
}

const MARKET_PROMOTE_COPY: Record<
  MarketLocale,
  { eyebrow: string; title: string; body: string; cta: string; href: string }
> = {
  ja: {
    eyebrow: "FrameStack 掲載・スポンサー",
    title: "AI動画編集ツール・MCP・APIを5分以内に掲載",
    body: "永久dofollowリンク・広告非表示プロフィール（$29/$49）、または月間スポンサー枠（$89〜）。",
    cta: "掲載・プロモーションを見る",
    href: "/sponsor",
  },
  ko: {
    eyebrow: "FrameStack 등록 및 스폰서",
    title: "AI 영상 편집 도구·MCP·API를 5분 만에 등록하세요",
    body: "영구 dofollow 백링크·광고 없는 프로필($29/$49) 또는 30일 카테고리 스폰서($89~).",
    cta: "프로모션 플랜 보기",
    href: "/sponsor",
  },
  hi: {
    eyebrow: "FrameStack पर लिस्ट या प्रमोट करें",
    title: "अपना AI वीडियो एडिटर, MCP या API 5 मिनट में लाइव करें",
    body: "स्थायी dofollow लिंक व विज्ञापन-मुक्त प्रोफ़ाइल ($29/$49) या 30-दिन स्पॉन्सर स्लॉट ($89 से)।",
    cta: "प्रमोशन प्लान देखें",
    href: "/sponsor",
  },
  "zh-Hant": {
    eyebrow: "FrameStack 收錄與推廣",
    title: "5 分鐘自助上架你的 AI 影片剪輯工具、MCP 或 API",
    body: "永久 dofollow 外鏈與零廣告頁面（$29 / $49），或 30 天分類獨占贊助（$89 起）。",
    cta: "查看推廣與收錄方案",
    href: "/zh/sponsor",
  },
  es: {
    eyebrow: "Promociona tu herramienta en FrameStack",
    title: "Publica tu editor de video IA, MCP o API en <5 min",
    body: "Enlace dofollow permanente y perfil sin anuncios ($29/$49), o patrocinio de categoría 30 días ($89+).",
    cta: "Ver planes de promoción",
    href: "/sponsor",
  },
  pt: {
    eyebrow: "Divulgue sua ferramenta no FrameStack",
    title: "Publique seu editor de vídeo IA, MCP ou API em <5 min",
    body: "Link dofollow permanente e perfil sem anúncios ($29/$49), ou patrocínio de 30 dias ($89+).",
    cta: "Ver planos de divulgação",
    href: "/sponsor",
  },
  de: {
    eyebrow: "Tool auf FrameStack listen oder bewerben",
    title: "KI-Video-Editor, MCP oder API in <5 Min. veröffentlichen",
    body: "Permanenter Dofollow-Link & werbefreies Profil ($29/$49) oder 30-Tage-Sponsoring ($89+).",
    cta: "Promote-Optionen ansehen",
    href: "/sponsor",
  },
  fr: {
    eyebrow: "Promouvoir votre outil sur FrameStack",
    title: "Publiez votre outil vidéo IA, MCP ou API en <5 min",
    body: "Lien dofollow permanent & profil sans publicité ($29/$49), ou sponsoring 30 jours ($89+).",
    cta: "Voir les offres Promote",
    href: "/sponsor",
  },
  it: {
    eyebrow: "Promuovi il tuo tool su FrameStack",
    title: "Pubblica il tuo editor video IA, MCP o API in <5 min",
    body: "Link dofollow permanente e profilo senza annunci ($29/$49), o sponsorizzazione 30 giorni ($89+).",
    cta: "Scopri i piani Promote",
    href: "/sponsor",
  },
  ar: {
    eyebrow: "أضف أو روّج لأداتك على FrameStack",
    title: "انشر أداة تحرير الفيديو بالذكاء الاصطناعي أو MCP خلال أقل من 5 دقائق",
    body: "رابط dofollow دائم وصفحة بدون إعلانات ($29/$49) أو رعاية فئة لمدة 30 يوماً ($89+).",
    cta: "عرض خطط الترويج",
    href: "/sponsor",
  },
};

function MarketPromoteBand({ locale }: { locale: MarketLocale }) {
  const copy = MARKET_PROMOTE_COPY[locale];
  const localizedHref = `/${locale}/sponsor`;
  return (
    <section className="panel flex flex-wrap items-center justify-between gap-4 rounded-2xl border-primary/35 p-5 text-sm">
      <div className="max-w-xl space-y-1">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">{copy.eyebrow}</p>
        <h2 className="font-heading text-lg font-semibold text-foreground">{copy.title}</h2>
        <p className="text-muted-foreground">{copy.body}</p>
      </div>
      <Link href={localizedHref} className="btn-primary shrink-0 rounded-full px-5 py-2 text-sm">
        {copy.cta}
        <ArrowRight className="size-4 rtl:rotate-180" aria-hidden />
      </Link>
    </section>
  );
}

function Discovery({ market, tool, locale }: { market: MarketCopy; tool: MarketTool; locale: MarketLocale }) {
  const item = tool.discovery;
  const officialOut = marketOutbound(tool, locale);
  const officialHref = item.officialUrl === tool.officialUrl ? officialOut.href : item.officialUrl;
  const officialRel = item.officialUrl === tool.officialUrl ? officialOut.rel : "noopener noreferrer";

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
      <a href={officialHref} className="break-all text-primary underline" target="_blank" rel={officialRel}>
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
        <ul className="list-disc space-y-2 ps-5">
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
        <ul className="list-disc space-y-2 ps-5">
          {market.gaps.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      <MarketPromoteBand locale={locale} />
      <AdSenseUnit slotKey="market" locale={locale} />
    </article>
  );
}

export function MarketToolPage({ locale, slug }: { locale: MarketLocale; slug: string }) {
  const market = getMarket(locale);
  const tool = getMarketTool(locale, slug);
  if (!tool) notFound();
  const others = market.tools.filter((item) => item.slug !== tool.slug);
  const catalogMatch = matchCatalogTool(tool);
  const officialOut = marketOutbound(tool, locale);
  const suppressAd = Boolean(
    catalogMatch && (catalogMatch.paidTier || catalogMatch.adFree || isAffiliateTool(catalogMatch.slug)),
  );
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
        <a href={officialOut.href} className="break-all text-primary underline" target="_blank" rel={officialOut.rel}>
          {market.ui.official}
        </a>
      </header>
      <section className="flex flex-col gap-2">
        <h2 className="font-heading text-2xl">{market.ui.scenario}</h2>
        <p>{tool.scenario}</p>
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="font-heading text-2xl">{market.ui.fits}</h2>
        <ul className="list-disc space-y-2 ps-5">
          {tool.fits.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="font-heading text-2xl">{market.ui.unfit}</h2>
        <ul className="list-disc space-y-2 ps-5">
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
        <ul className="list-disc space-y-2 ps-5">
          {tool.limits.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      <Discovery market={market} tool={tool} locale={locale} />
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
      <MarketPromoteBand locale={locale} />
      <AdSenseUnit slotKey="market" suppressed={suppressAd} locale={locale === "zh-Hant" ? "zh" : "en"} />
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
      <Discovery market={market} tool={left} locale={locale} />
      <Discovery market={market} tool={right} locale={locale} />
      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-2xl">{market.ui.choose}</h2>
        <p>{market.compare.chooseLeft}</p>
        <p>{market.compare.chooseRight}</p>
        <p>{market.compare.neither}</p>
      </section>
      <MarketPromoteBand locale={locale} />
      <AdSenseUnit slotKey="market" locale={locale} />
    </article>
  );
}

/** Embedded on unified /[locale] HomeView when `markets.ts` carries regional editorial & provenance. */
export function MarketSpotlightBand({ locale }: { locale: MarketLocale }) {
  const market = getMarket(locale);
  return (
    <section
      id="regional-guide"
      aria-labelledby="regional-guide-title"
      className="flex flex-col gap-6 rounded-3xl border border-primary/35 bg-surface-1 p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border/60 pb-5">
        <div className="max-w-3xl space-y-2">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            {market.nativeName} · {market.ui.home}
          </p>
          <h2 id="regional-guide-title" className="h2">
            {market.heading}
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">{market.lede}</p>
          <p className="text-xs text-muted-foreground">{market.ui.review}</p>
        </div>
        <Link href={marketComparePath(locale)} className="btn-secondary shrink-0 rounded-full px-5 text-sm">
          {market.ui.choose}
          <ArrowRight className="size-4 rtl:rotate-180" aria-hidden />
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {market.tools.map((tool) => (
          <article key={tool.slug} className="flex flex-col justify-between gap-3 rounded-2xl border border-border/70 bg-background/50 p-4">
            <div className="space-y-2">
              <h3 className="font-heading text-lg font-semibold text-foreground">
                <Link href={marketToolPath(locale, tool.slug)} className="hover:text-primary hover:underline">
                  {tool.brand}
                </Link>
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{tool.lede}</p>
            </div>
            <div className="space-y-1 border-t border-border/50 pt-2.5 text-xs text-muted-foreground">
              <p>
                <span>{market.ui.query}: </span>
                <span className="text-foreground/85">{tool.discovery.query}</span>
              </p>
              <a
                href={tool.discovery.foundUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block break-all text-primary underline underline-offset-2"
              >
                {tool.discovery.foundLabel}
              </a>
            </div>
          </article>
        ))}
      </div>

      <div className="grid gap-4 text-sm md:grid-cols-2">
        <div className="rounded-2xl border border-border/60 bg-background/40 p-4">
          <h3 className="font-heading text-base font-semibold text-foreground">{market.criteriaTitle}</h3>
          <ul className="mt-2 list-disc space-y-1.5 ps-5 text-muted-foreground">
            {market.criteria.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-border/60 bg-background/40 p-4">
          <h3 className="font-heading text-base font-semibold text-foreground">{market.gapsTitle}</h3>
          <ul className="mt-2 list-disc space-y-1.5 ps-5 text-muted-foreground">
            {market.gaps.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** Embedded inside ToolView when a catalog tool also carries regional editorial notes & provenance in `markets.ts`. */
export function MarketToolEditorialSection({ locale, slug }: { locale: MarketLocale; slug: string }) {
  const market = getMarket(locale);
  const tool = getMarketTool(locale, slug);
  if (!tool) return null;
  return (
    <section
      id="regional-notes"
      aria-labelledby="regional-notes-title"
      className="flex flex-col gap-6 rounded-3xl border border-primary/35 bg-surface-1 p-6 sm:p-8"
    >
      <div className="space-y-2 border-b border-border/60 pb-4">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          {market.nativeName} · {market.ui.checked}
        </p>
        <h2 id="regional-notes-title" className="font-heading text-2xl font-semibold text-foreground">
          {tool.heading}
        </h2>
        <p className="text-sm leading-relaxed text-foreground/90">{tool.lede}</p>
        <p className="text-xs text-muted-foreground">{market.ui.review}</p>
      </div>
      {tool.scenario ? (
        <div className="space-y-1.5">
          <h3 className="font-heading text-base font-semibold text-foreground">{market.ui.scenario}</h3>
          <p className="text-sm leading-relaxed text-muted-foreground">{tool.scenario}</p>
        </div>
      ) : null}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-border/60 bg-background/40 p-4">
          <h3 className="font-heading text-base font-semibold">{market.ui.fits}</h3>
          <ul className="mt-2 list-disc space-y-1.5 ps-5 text-sm text-muted-foreground">
            {tool.fits.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-border/60 bg-background/40 p-4">
          <h3 className="font-heading text-base font-semibold">{market.ui.unfit}</h3>
          <ul className="mt-2 list-disc space-y-1.5 ps-5 text-sm text-muted-foreground">
            {tool.unfit.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
      <dl className="grid gap-3 sm:grid-cols-2">
        {tool.facts.map((fact) => (
          <div key={fact.label} className="rounded-xl border border-border/60 bg-background/40 p-3.5 text-sm">
            <dt className="text-xs font-semibold text-muted-foreground">{fact.label}</dt>
            <dd className="mt-1 text-foreground/90">{fact.text}</dd>
          </div>
        ))}
      </dl>
      {tool.limits.length ? (
        <div className="rounded-2xl border border-border/60 bg-background/40 p-4">
          <h3 className="font-heading text-base font-semibold text-foreground">{market.ui.limits}</h3>
          <ul className="mt-2 list-disc space-y-1.5 ps-5 text-sm text-muted-foreground">
            {tool.limits.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ) : null}
      <Discovery market={market} tool={tool} locale={locale} />
      <Sources title={market.ui.sources} sources={tool.sources} />
    </section>
  );
}
