import Link from "next/link";
import { localePrefix } from "@/i18n/config";
import { getDictionary, getLocalizedHub } from "@/i18n/get-dictionary";
import { hubs, toolsInHub } from "@/lib/catalog";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

export function HubNav({ locale, active, compact = false, filmstrip = false }: { locale: Locale; active?: string; compact?: boolean; filmstrip?: boolean }) {
  const dict = getDictionary(locale);
  const p = localePrefix(locale);
  if (filmstrip) {
    return (
      <nav aria-label={dict.ui.hubs} className="min-w-0">
        <ul className="filmstrip">
          {hubs.map((hub) => {
            const n = toolsInHub(hub.slug).length;
            const current = active === hub.slug;
            const loc = getLocalizedHub(hub, locale);
            return (
              <li key={hub.slug} className="filmstrip-item">
                <Link
                  href={`${p}/category/${hub.slug}`}
                  aria-current={current ? "page" : undefined}
                  className={cn("film-frame", current && "border-primary")}
                >
                  <span className="text-base font-semibold leading-snug">{loc.title}</span>
                  <span className="text-base leading-snug text-muted-foreground">{loc.keyword}</span>
                  <span className="mt-auto font-mono text-base tabular-nums text-foreground/90">{n}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }
  return (
    <nav aria-label={dict.ui.hubs} id={compact ? undefined : "hubs"} className={cn("grid scroll-mt-20 gap-2.5", compact ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4")}>
      {hubs.map((hub) => {
        const n = toolsInHub(hub.slug).length;
        const loc = getLocalizedHub(hub, locale);
        return (
          <Link
            key={hub.slug}
            href={`${p}/category/${hub.slug}`}
            aria-current={active === hub.slug ? "page" : undefined}
            className={cn(
              "bay-card group flex flex-col gap-1 rounded-xl border border-border bg-surface-1 p-3.5 text-start",
              active === hub.slug && "border-primary bg-primary/10",
            )}
          >
            <span className="flex items-start justify-between gap-2">
              <span className="text-base font-semibold leading-snug group-hover:text-primary">{loc.title}</span>
              <span className="shrink-0 rounded-sm bg-surface-3 px-2 font-mono text-base tabular-nums text-foreground/90">{n}</span>
            </span>
            {compact ? null : <span className="text-base text-muted-foreground">{loc.keyword}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
