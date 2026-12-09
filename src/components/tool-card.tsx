import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { AttrBadge, NotVerified } from "@/components/attr-badge";
import { HotlinkImage } from "@/components/hotlink-image";
import { outboundLink } from "@/lib/affiliates";
import { cardAutonomyValue, cardControlValues, cardExportValues, cardFreeTierCopy, cardOpenSourceLabel } from "@/lib/card-facts";
import type { CompactTool } from "@/lib/filter-core";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Directory card. Visual language harmonized from React Bits Pro showcase-8 /
 * features-5 (rounded-2xl frame, quiet border, arrow action chip) onto the
 * FrameStack cutting-bay palette. Server- and client-safe (no data imports).
 */
export function ToolThumb({ tool, eager = false }: { tool: Pick<CompactTool, "thumb" | "name" | "youtube">; eager?: boolean }) {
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
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-linear-to-t from-card/65 via-transparent to-card/20" />
      {tool.youtube ? (
        <span className="absolute bottom-2 right-2 rounded-full bg-black/70 px-2 py-0.5 font-mono text-xs text-white">▶ demo</span>
      ) : null}
    </div>
  );
}

export function ToolCard({ tool, locale = "en", className, eagerThumb = false }: { tool: CompactTool; locale?: Locale; className?: string; eagerThumb?: boolean }) {
  const zh = locale === "zh";
  const href = `${zh ? "/zh" : ""}/tools/${tool.slug}`;
  const control = cardControlValues(tool, locale);
  const autonomy = cardAutonomyValue(tool, locale);
  const exportsShown = cardExportValues(tool, locale);
  const freeTier = cardFreeTierCopy(locale, tool.freeTier);
  const openSource = cardOpenSourceLabel(tool);
  const out = outboundLink(tool, "site", "card");
  return (
    <article
      className={cn(
        "group relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border/70 bg-card transition-[border-color,box-shadow] duration-200 hover:border-primary/70 hover:shadow-[0_18px_40px_-24px_hsl(40_79%_30%)]",
        className,
      )}
    >
      <ToolThumb tool={tool} eager={eagerThumb} />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-col gap-1">
          <h3 className="font-heading text-lg font-semibold leading-tight">
            <Link href={href} className="after:absolute after:inset-0 after:content-[''] hover:text-primary focus-visible:outline-hidden">
              {tool.name}
            </Link>
          </h3>
          <p className="font-mono text-sm text-muted-foreground">{tool.host}</p>
        </div>
        <p className="line-clamp-2 text-base leading-snug text-foreground/90 wrap-anywhere">{tool.summaryText}</p>
        <div className="mt-auto flex flex-col gap-1.5">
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
      </div>
      <div className="relative z-10 flex items-center justify-between gap-2 border-t border-border/70 px-4 py-2.5 font-mono text-sm">
        {freeTier.verified ? (
          <span className="text-info-price">
            <span className="text-info-verified">✓</span> {freeTier.label}
          </span>
        ) : (
          <span className="text-muted-foreground">{freeTier.label}</span>
        )}
        <span className="flex items-center gap-3">
          {openSource ? <span className="text-info-verified">{openSource}</span> : null}
          <a
            href={out.href}
            target="_blank"
            rel={out.rel}
            aria-label={zh ? `${tool.name} 官网（新标签页）` : `${tool.name} official site (opens in a new tab)`}
            className="inline-flex size-10 items-center justify-center rounded-full border border-border/70 text-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
          >
            <ArrowUpRight className="size-4" aria-hidden />
          </a>
        </span>
      </div>
    </article>
  );
}
