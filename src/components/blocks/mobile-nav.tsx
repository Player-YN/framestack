"use client";

/**
 * Mobile drawer, split out of navigation-15 so the Radix Sheet stays out of the
 * shared layout chunk until the menu is opened.
 */
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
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
      <SheetContent side="right" className="flex flex-col">
        <SheetHeader>
          <SheetTitle className="font-heading text-2xl">FrameStack</SheetTitle>
        </SheetHeader>
        <p className="mt-6 text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">{zh ? "菜单" : "Menu"}</p>
        <div className="mt-2 flex flex-col">
          {links.map((link) => (
            <SheetClose key={link.href} asChild>
              <Link
                href={link.href}
                aria-current={current === link.href ? "page" : undefined}
                className={cn("group flex min-h-11 items-center justify-between border-b border-border/60 py-4", focusRing)}
              >
                <span className="text-xl font-semibold tracking-tight text-foreground group-hover:text-primary">{link.label}</span>
                <ArrowUpRight className="size-5 text-muted-foreground group-hover:text-primary" aria-hidden />
              </Link>
            </SheetClose>
          ))}
        </div>
        <p className="mt-8 text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">
          {zh ? "地区说明（不是本页译文）" : "Regional guides (not translations of this page)"}
        </p>
        <ul className="mt-2 flex flex-col">
          {marketGuideLinks.map((link) => (
            <li key={link.href}>
              <SheetClose asChild>
                <Link href={link.href} hrefLang={link.hrefLang} lang={link.hrefLang} className={cn("flex min-h-11 items-center border-b border-border/60 py-3 text-base", focusRing)}>
                  {link.native}
                  <span className="ml-2 text-sm text-muted-foreground">{zh ? link.zh : link.en}</span>
                </Link>
              </SheetClose>
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-col gap-3 pt-8">
          <LangSwitch />
          <SheetClose asChild>
            <Link href={submit.href} className="btn-primary rounded-full">
              {submit.label}
            </Link>
          </SheetClose>
        </div>
      </SheetContent>
    </Sheet>
  );
}
