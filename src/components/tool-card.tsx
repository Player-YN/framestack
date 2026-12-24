import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { AttrBadge, NotVerified } from "@/components/attr-badge";
import { HotlinkImage } from "@/components/hotlink-image";
import { localePrefix } from "@/i18n/config";
import { outboundLink } from "@/lib/affiliates";
import { cardAutonomyValue, cardControlValues, cardExportValues, cardFreeTierCopy, cardOpenSourceLabel } from "@/lib/card-facts";
import type { CompactTool } from "@/lib/filter-core";
import { uiText } from "@/lib/labels";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

function faviconUrl(host: string): string {
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`;
}

/**
 * Directory card: container-query + stretched-link architecture with high-weight
 * disclosure (verified receipt count + Logo + Control Surface elevated above summary).
 */
export function ToolThumb({
  tool,
  locale = "en",
  eager = false,
  receiptCount = 0,
}: {
  tool: Pick<CompactTool, "thumb" | "name" | "youtube">;
  locale?: Locale;
  eager?: boolean;
  receiptCount?: number;
}) {
  const zh = locale === "zh";
  return (
    <div className="relative aspect-[2/1] w-full overflow-hidden bg-surface-2">
      {tool.thumb ? (
        <HotlinkImage
          src={tool.thumb}
          width={320}
          height={160}
          eager={eager}
          className="absolute inset-0 size-full object-cover opacity-85 brightness-95 transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          fallback={<div className="grid size-full place-items-center font-heading text-3xl font-semibold text-muted-foreground/40">{tool.name.slice(0, 2)}</div>}
        />
      ) : (
        <div className="grid size-full place-items-center font-heading text-3xl font-semibold text-muted-foreground/40">{tool.name.slice(0, 2)}</div>
      )}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-linear-to-t from-card/75 via-transparent to-card/20" />
      {receiptCount > 0 ? (
        <span className="absolute start-2.5 top-2.5 inline-flex items-center gap-1 rounded-full border border-info-verified/35 bg-black/65 px-2.5 py-0.5 font-mono text-[11px] font-medium text-info-verified backdrop-blur-sm">
          <ShieldCheck className="size-3" aria-hidden />
          {zh ? `${receiptCount} 条证据` : `${receiptCount} ${uiText("verified", locale)}`}
        </span>
      ) : null}
      {tool.youtube ? (
        <span dir="ltr" className="absolute bottom-2 end-2 rounded-full bg-black/70 px-2 py-0.5 font-mono text-xs text-white backdrop-blur-sm [unicode-bidi:isolate]">
          ▶ demo
        </span>
      ) : null}
    </div>
  );
}

export function ToolCard({ tool, locale = "en", className, eagerThumb = false }: { tool: CompactTool; locale?: Locale; className?: string; eagerThumb?: boolean }) {
  const prefix = localePrefix(locale);
  const href = `${prefix}/tools/${tool.slug}`;
  const control = cardControlValues(tool, locale);
  const autonomy = cardAutonomyValue(tool, locale);
  const exportsShown = cardExportValues(tool, locale);
  const freeTier = cardFreeTierCopy(locale, tool.freeTier);
  const openSource = cardOpenSourceLabel(tool);
  const out = outboundLink(tool, "site", "card");
  const receiptCount = tool.verifiedCount ?? tool.ev.length;
  const siteLabel = uiText("officialSite", locale);

  return (
    <article
      className={cn(
        "fs-card group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border/75 bg-card",
        className,
      )}
    >
      <ToolThumb tool={tool} locale={locale} eager={eagerThumb} receiptCount={receiptCount} />

      <div className="flex flex-1 flex-col gap-3 p-4">
        <header className="flex items-center gap-3">
          <div className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-xl border border-white/10 bg-surface-2 p-1.5">
            <HotlinkImage
              src={faviconUrl(tool.host)}
              alt=""
              width={32}
              height={32}
              className="size-full rounded object-contain"
              fallback={<span className="font-mono text-xs font-bold text-primary">{tool.name.slice(0, 2).toUpperCase()}</span>}
            />
          </div>
          <div className="min-w-0 flex-1 text-start">
            <h3 className="truncate font-heading text-lg font-semibold leading-tight text-foreground">
              <Link href={href} className="card-link hover:text-primary focus-visible:outline-hidden">
                {tool.name}
              </Link>
            </h3>
            <p dir="ltr" className="truncate font-mono text-xs text-muted-foreground [unicode-bidi:isolate]">
              {tool.host}
            </p>
          </div>
        </header>

        {/* Tier-2 high-weight capability disclosure elevated above prose summary */}
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap gap-1">
            {control.length ? (
              control.map((v) => <AttrBadge key={v.value} value={v.value} locale={locale} kind="control" verified={v.verified} />)
            ) : (
              <NotVerified locale={locale} />
            )}
            {autonomy ? <AttrBadge value={autonomy.value} locale={locale} kind="autonomy" verified={autonomy.verified} /> : null}
          </div>
          {exportsShown.length ? (
            <div className="flex flex-wrap gap-1">
              {exportsShown.map((v) => <AttrBadge key={v.value} value={v.value} locale={locale} kind="export" verified={v.verified} />)}
            </div>
          ) : null}
        </div>

        {/* Tier-3 restrained summary */}
        <p className="mt-auto line-clamp-2 text-start text-sm leading-relaxed text-muted-foreground wrap-anywhere">
          {tool.summaryText}
        </p>
      </div>

      <footer className="relative z-10 flex items-center justify-between gap-2 border-t border-border/70 px-4 py-2.5 font-mono text-xs sm:text-sm">
        {freeTier.verified ? (
          <span className="text-info-price">
            <span className="text-info-verified">✓</span> {freeTier.label}
          </span>
        ) : (
          <span className="text-muted-foreground">{freeTier.label}</span>
        )}
        <span className="flex items-center gap-3">
          {openSource ? <span dir="ltr" className="text-info-verified [unicode-bidi:isolate]">{openSource}</span> : null}
          <a
            href={out.href}
            target="_blank"
            rel={out.rel}
            aria-label={`${tool.name} — ${siteLabel}`}
            className="inline-flex size-9 items-center justify-center rounded-full border border-border/70 text-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
          >
            <ArrowUpRight className="size-4" aria-hidden />
          </a>
        </span>
      </footer>
    </article>
  );
}
