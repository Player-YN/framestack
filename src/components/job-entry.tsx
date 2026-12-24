import Link from "next/link";
import { localePrefix } from "@/i18n/config";
import { getLocalizedHub } from "@/i18n/get-dictionary";
import { hubs } from "@/lib/catalog";
import type { Locale } from "@/lib/types";

/** Job-to-be-done entry. Hub copy stays in the catalog; this only points at it. */
export function JobEntry({ locale, title, desc }: { locale: Locale; title: string; desc: string }) {
  const p = localePrefix(locale);
  return (
    <section className="flex min-w-0 flex-col gap-3">
      <h2 className="font-heading text-xl font-semibold">{title}</h2>
      <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">{desc}</p>
      <ul className="flex flex-wrap gap-2">
        {hubs.map((hub) => (
          <li key={hub.slug} className="max-w-full">
            <Link
              href={`${p}/category/${hub.slug}`}
              className="inline-flex min-h-11 max-w-full items-center rounded-md border border-border bg-card px-3 py-2 text-start text-sm leading-snug hover:border-primary"
            >
              {getLocalizedHub(hub, locale).title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
