import Link from "next/link";
import { hubs, toolsInHub } from "@/lib/catalog";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

export function HubNav({ locale, active, compact = false }: { locale: Locale; active?: string; compact?: boolean }) {
  const zh = locale === "zh";
  return (
    <nav aria-label={zh ? "分类" : "Hubs"} id={compact ? undefined : "hubs"} className={cn("grid scroll-mt-20 gap-2.5", compact ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4")}>
      {hubs.map((hub) => {
        const n = toolsInHub(hub.slug).length;
        return (
          <Link
            key={hub.slug}
            href={`${zh ? "/zh" : ""}/category/${hub.slug}`}
            aria-current={active === hub.slug ? "page" : undefined}
            className={cn(
              "bay-card group flex flex-col gap-1 rounded-xl border border-border bg-surface-1 p-3.5",
              active === hub.slug && "border-primary bg-primary/10"
            )}
          >
            <span className="flex items-start justify-between gap-2">
              <span className="text-sm font-semibold leading-snug group-hover:text-primary">{zh ? hub.titleZh : hub.title}</span>
              <span className="shrink-0 rounded-sm bg-surface-3 px-1.5 font-mono text-[11px] tabular-nums text-foreground/80">{n}</span>
            </span>
            {compact ? null : <span className="font-mono text-[11px] text-muted-foreground">{zh ? hub.keywordZh : hub.keyword}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
