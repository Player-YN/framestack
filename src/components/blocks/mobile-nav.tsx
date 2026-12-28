"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import { FrameStackBrandMark } from "@/components/blocks/navigation-15";
import { useOptionalI18n } from "@/components/i18n-context";
import { LangSwitch } from "@/components/lang-switch";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { LOCALE_META, SUPPORTED_LOCALES, getLocaleMeta } from "@/i18n/config";
import { localeHrefFor } from "@/lib/locale-href";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

const focusRing =
  "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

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
      <SheetContent
        side={dir === "rtl" ? "left" : "right"}
        className="flex h-full flex-col overflow-hidden border-[rgba(15,17,21,0.1)] bg-[#F5F3EE] p-0 text-[#0F1115]"
      >
        <div className="border-b border-[rgba(15,17,21,0.08)] bg-[#EFECE5] px-5 pb-4 pt-5">
          <SheetHeader>
            <SheetTitle className="flex items-center">
              <FrameStackBrandMark compact />
            </SheetTitle>
          </SheetHeader>
        </div>

        <div className="fs-scrollbar flex-1 overflow-y-auto px-5 py-4">
          <p className="fs-overline text-[#6B717E]">
            {i18n?.dict.ui.menu ?? "Menu"}
          </p>
          <div className="mt-2 flex flex-col divide-y divide-[rgba(15,17,21,0.08)]">
            {links.map((link) => {
              const active = current === link.href;
              return (
                <SheetClose key={link.href} asChild>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group flex min-h-11 items-center justify-between py-2.5",
                      focusRing,
                    )}
                  >
                    <span
                      className={cn(
                        "font-display text-[16px] font-semibold tracking-tight transition-colors group-hover:text-[#FF3D1F]",
                        active ? "text-[#FF3D1F]" : "text-[#0F1115]",
                      )}
                    >
                      {link.label}
                    </span>
                    <ChevronRight
                      className="size-4 text-[#6B717E] transition-colors group-hover:text-[#FF3D1F] rtl:rotate-180"
                      aria-hidden
                    />
                  </Link>
                </SheetClose>
              );
            })}
          </div>

          <p className="fs-overline mt-6 text-[#6B717E]">
            {i18n?.dict.ui.allLanguages ?? "Languages (22)"}
          </p>
          <ul className="mt-2.5 grid grid-cols-2 gap-1.5">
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
                        "flex min-h-11 items-center justify-center whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors hover:border-[rgba(15,17,21,0.28)] hover:text-[#0F1115]",
                        isCurrent
                          ? "border-[#0F1115] bg-[#0F1115] font-semibold text-white"
                          : "border-[rgba(15,17,21,0.1)] bg-white text-[#4A4F5A]",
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

        <div className="flex shrink-0 items-center justify-between gap-2.5 border-t border-[rgba(15,17,21,0.08)] bg-[#EFECE5] px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3.5">
          <LangSwitch />
          <SheetClose asChild>
            <Link
              href={submit.href}
              className="fs-magnetic-btn min-h-11 flex-1 bg-[#FF3D1F] px-4 py-2 text-center text-sm font-semibold text-white shadow-[0_10px_22px_-10px_rgba(255,61,31,0.55)] hover:bg-[#DF2B10]"
            >
              <span>{submit.label}</span>
              <ArrowUpRight className="size-4" aria-hidden />
            </Link>
          </SheetClose>
        </div>
      </SheetContent>
    </Sheet>
  );
}
