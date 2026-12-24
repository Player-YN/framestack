"use client";

import { ArrowRight, CornerDownLeft, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { interpolate, useI18n } from "@/components/i18n-context";
import {
  CommandDialog,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { localePrefix } from "@/i18n/config";
import { rankSearchHits, type SearchHit } from "@/lib/search-rank";
import type { Locale } from "@/lib/types";

export type { SearchHit };

const hitsCache = new Map<Locale, SearchHit[]>();

function hitBadges(hit: SearchHit): Array<{ label: string; tone: string }> {
  const badges: Array<{ label: string; tone: string }> = [];
  if (hit.controlSurface.includes("mcp")) {
    badges.push({ label: "MCP", tone: "border-info-control/40 bg-info-control/12 text-info-control" });
  }
  if (hit.controlSurface.includes("api") && badges.length < 2) {
    badges.push({ label: "API", tone: "border-info-autonomy/40 bg-info-autonomy/12 text-info-autonomy" });
  }
  if (hit.freeTier === true && badges.length < 2) {
    badges.push({ label: "Free", tone: "border-info-price/40 bg-info-price/12 text-info-price" });
  }
  if (hit.openSource && badges.length < 2) {
    badges.push({ label: "OSS", tone: "border-info-verified/40 bg-info-verified/12 text-info-verified" });
  }
  return badges;
}

/** Loaded on the first ⌘K / '/' / search click so cmdk and search index stay out of the shared layout & RSC payload. */
export function SearchDialog({
  open,
  onOpenChange,
  toolCount,
  categories,
  locale,
  onApply,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  toolCount: number;
  categories: Array<{ slug: string; name: string }>;
  locale: Locale;
  onApply: () => void;
}) {
  const { dict } = useI18n();
  const prefix = localePrefix(locale);
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[]>(() => hitsCache.get(locale) ?? []);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    const cached = hitsCache.get(locale);
    if (cached) {
      setHits(cached);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetch(`/api/search/${encodeURIComponent(locale)}`)
      .then((res) => (res.ok ? (res.json() as Promise<SearchHit[]>) : []))
      .then((data) => {
        if (cancelled) return;
        const list = Array.isArray(data) ? data : [];
        hitsCache.set(locale, list);
        setHits(list);
      })
      .catch(() => {
        if (!cancelled) setHits([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, locale]);

  const count = hits.length || toolCount;
  const trimmed = query.trim();
  const { items, total } = useMemo(() => rankSearchHits(hits, trimmed, 20), [hits, trimmed]);

  function closeAndPush(href: string) {
    onOpenChange(false);
    setQuery("");
    router.push(href);
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) setQuery("");
      }}
      shouldFilter={false}
    >
      <CommandInput
        value={query}
        onValueChange={setQuery}
        placeholder={interpolate(dict.search.placeholder, { count })}
      />
      <CommandList>
        {loading && hits.length === 0 ? (
          <div className="flex items-center gap-2.5 px-4 py-8 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin text-primary" aria-hidden />
            <span>{dict.search.loading}</span>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col gap-3 px-4 py-6 text-start text-sm">
            <p className="text-foreground">
              {interpolate(dict.search.noResults, { query: trimmed })}
            </p>
            <p className="text-muted-foreground">{dict.search.tryHub}</p>
            <div className="flex flex-wrap gap-1.5">
              {categories.slice(0, 8).map((category) => (
                <button
                  key={category.slug}
                  type="button"
                  className="inline-flex min-h-9 items-center rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-xs font-medium text-foreground/85 transition-colors hover:border-primary/60 hover:text-foreground"
                  onClick={() => closeAndPush(`${prefix}/category/${category.slug}`)}
                >
                  {category.name}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <CommandGroup
            heading={
              trimmed
                ? interpolate(dict.search.matchingTools, { count: total })
                : dict.search.mostEvidence
            }
          >
            {items.map((hit) => {
              const pills = hitBadges(hit);
              return (
                <CommandItem
                  key={hit.slug}
                  value={hit.slug}
                  onSelect={() => closeAndPush(`${prefix}/tools/${hit.slug}`)}
                  className="group"
                >
                  <span className="grid size-7 shrink-0 place-items-center rounded-lg border border-white/10 bg-background/80 font-heading text-xs font-semibold text-primary">
                    {hit.name.slice(0, 2)}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col text-start">
                    <span className="truncate text-sm font-medium text-foreground">{hit.name}</span>
                    <span dir="ltr" className="truncate font-mono text-xs text-muted-foreground/80 [unicode-bidi:isolate]">
                      {hit.host}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1.5">
                    {pills.map((pill) => (
                      <span
                        key={pill.label}
                        dir="ltr"
                        className={`rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none [unicode-bidi:isolate] ${pill.tone}`}
                      >
                        {pill.label}
                      </span>
                    ))}
                    <CornerDownLeft
                      className="ms-0.5 size-3.5 text-muted-foreground opacity-0 transition-opacity group-data-[selected='true']:opacity-100"
                      aria-hidden
                    />
                  </span>
                </CommandItem>
              );
            })}
          </CommandGroup>
        )}

        {!trimmed ? (
          <CommandGroup heading={dict.search.quickActions}>
            <CommandItem value="__all_tools" onSelect={() => closeAndPush(`${prefix}/tools`)}>
              <span className="flex-1 text-start text-sm">{interpolate(dict.search.browseAll, { count })}</span>
              <ArrowRight className="size-3.5 text-muted-foreground rtl:rotate-180" aria-hidden />
            </CommandItem>
            <CommandItem value="__compare" onSelect={() => closeAndPush(`${prefix}/compare`)}>
              <span className="flex-1 text-start text-sm">{dict.search.comparisons}</span>
              <ArrowRight className="size-3.5 text-muted-foreground rtl:rotate-180" aria-hidden />
            </CommandItem>
            <CommandItem
              value="__submit"
              onSelect={() => {
                setQuery("");
                onApply();
              }}
            >
              <span className="flex-1 text-start text-sm">{dict.search.submitFree}</span>
              <ArrowRight className="size-3.5 text-muted-foreground rtl:rotate-180" aria-hidden />
            </CommandItem>
          </CommandGroup>
        ) : null}
      </CommandList>

      <div className="flex h-10 items-center justify-between gap-3 border-t border-white/10 bg-white/[0.02] px-4 text-xs text-muted-foreground">
        <span className="hidden items-center gap-3 font-mono sm:flex">
          <span>↑↓ {dict.search.navigate}</span>
          <span>↵ {dict.search.open}</span>
          <span>Esc {dict.search.close}</span>
        </span>
        <span className="font-mono sm:hidden">
          {trimmed ? interpolate(dict.search.resultsCount, { count: total }) : `${count} ${dict.ui.tools}`}
        </span>
        <button
          type="button"
          onClick={() =>
            closeAndPush(
              trimmed ? `${prefix}/tools?q=${encodeURIComponent(trimmed)}#directory` : `${prefix}/tools#directory`,
            )
          }
          className="inline-flex items-center gap-1 font-mono text-xs font-medium text-primary underline-offset-4 hover:underline"
        >
          {trimmed
            ? interpolate(dict.search.viewAll, { count: total })
            : dict.search.openDirectory}
        </button>
      </div>
    </CommandDialog>
  );
}
