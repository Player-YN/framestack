"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { useOptionalI18n } from "@/components/i18n-context";
import { LangSwitch } from "@/components/lang-switch";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { LOCALE_META, SUPPORTED_LOCALES, getLocaleMeta } from "@/i18n/config";
import { localeHrefFor } from "@/lib/locale-href";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

const focusRing = "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function MobileNav({
  open,
  onOpenChange,
  locale,
  links,
  current,
  submit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  locale: Locale;
  links: { href: string; label: string }[];
  current: string | null;
  submit: { href: string; label: string };
}) {
  const i18n = useOptionalI18n();
  const pathname = usePathname() || "/";
  const dir = getLocaleMeta(locale).dir;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side={dir === "rtl" ? "left" : "right"} className="flex h-full flex-col overflow-hidden p-0">
        <div className="border-b border-border/60 px-5 pb-4 pt-5">
          <SheetHeader>
            <SheetTitle className="font-heading text-xl">FrameStack</SheetTitle>
          </SheetHeader>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
            {i18n?.dict.ui.menu ?? "Menu"}
          </p>
          <div className="mt-1.5 flex flex-col">
            {links.map((link) => (
              <SheetClose key={link.href} asChild>
                <Link
                  href={link.href}
                  aria-current={current === link.href ? "page" : undefined}
                  className={cn(
                    "group flex min-h-11 items-center justify-between border-b border-border/50 py-2.5",
                    focusRing,
                  )}
                >
                  <span
                    className={cn(
                      "text-lg font-semibold tracking-tight group-hover:text-primary",
                      current === link.href ? "text-primary" : "text-foreground",
                    )}
                  >
                    {link.label}
                  </span>
                  <ChevronRight className="size-4 text-muted-foreground group-hover:text-primary rtl:rotate-180" aria-hidden />
                </Link>
              </SheetClose>
            ))}
          </div>

          <p className="mt-6 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
            {i18n?.dict.ui.allLanguages ?? "Languages (22)"}
          </p>
          <ul className="mt-2.5 grid grid-cols-2 gap-2">
            {SUPPORTED_LOCALES.map((code) => {
              const meta = LOCALE_META[code];
              const isCurrent = code === locale;
              return (
                <li key={code}>
                  <SheetClose asChild>
                    <Link
                      href={localeHrefFor(pathname, code)}
                      hrefLang={meta.hreflang}
                      lang={meta.htmlLang}
                      dir={meta.dir}
                      aria-current={isCurrent ? "page" : undefined}
                      className={cn(
                        "flex min-h-10 items-center justify-center whitespace-nowrap rounded-full border px-3 py-1.5 text-sm font-medium transition-colors hover:border-primary/60 hover:text-foreground",
                        isCurrent
                          ? "border-primary/70 bg-surface-2 text-primary"
                          : "border-white/10 bg-white/[0.03] text-foreground/85",
                        focusRing,
                      )}
                    >
                      {meta.nativeName}
                    </Link>
                  </SheetClose>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-border/70 bg-surface-1/95 px-5 py-4 backdrop-blur">
          <LangSwitch />
          <SheetClose asChild>
            <Link href={submit.href} className="btn-primary min-h-10 flex-1 rounded-full px-4 py-2 text-center text-sm">
              {submit.label}
            </Link>
          </SheetClose>
        </div>
      </SheetContent>
    </Sheet>
  );
}
