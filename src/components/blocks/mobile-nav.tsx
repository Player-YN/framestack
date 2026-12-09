"use client";

/**
 * Mobile drawer, split out of navigation-15 so the Radix Sheet stays out of the
 * shared layout chunk until the menu is opened.
 */
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { LangSwitch } from "@/components/lang-switch";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { marketGuideLinks } from "@/lib/market-guides";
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
  locale: "en" | "zh";
  links: { href: string; label: string }[];
  current: string | null;
  submit: { href: string; label: string };
}) {
  const zh = locale === "zh";
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex h-full flex-col overflow-hidden p-0">
        <div className="border-b border-border/60 px-5 pb-4 pt-5">
          <SheetHeader>
            <SheetTitle className="font-heading text-xl">FrameStack</SheetTitle>
          </SheetHeader>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
            {zh ? "菜单" : "Menu"}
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
                  <ChevronRight className="size-4 text-muted-foreground group-hover:text-primary" aria-hidden />
                </Link>
              </SheetClose>
            ))}
          </div>

          <p className="mt-6 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
            {zh ? "地区指南" : "Regional guides"}
          </p>
          <ul className="mt-2.5 grid grid-cols-2 gap-2">
            {marketGuideLinks.map((link) => (
              <li key={link.href}>
                <SheetClose asChild>
                  <Link
                    href={link.href}
                    hrefLang={link.hrefLang}
                    lang={link.hrefLang}
                    className={cn(
                      "flex min-h-10 items-center justify-center whitespace-nowrap rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-sm font-medium text-foreground/85 transition-colors hover:border-primary/60 hover:text-foreground",
                      focusRing,
                    )}
                  >
                    {link.native}
                  </Link>
                </SheetClose>
              </li>
            ))}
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
