"use client";

/**
 * Site navigation: quiet nav with a traveling underline.
 * Adapted from React Bits Pro marketing block `navigation-15`, installed from the licensed
 * @reactbits-pro registry. Harmonized for FrameStack:
 * - real routes, current page via usePathname + aria-current
 * - the underline travels with CSS transforms (no motion/react layoutId => no motion in the
 *   shared layout chunk); it snaps instantly under prefers-reduced-motion
 * - keeps the ⌘K search trigger, the EN/中文 switcher and a persistent "Submit" CTA (top right)
 * - mobile drawer uses the existing Radix Sheet (focus trap, Esc, titled dialog)
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, Search } from "lucide-react";
import { LangSwitch } from "@/components/lang-switch";
import { useStudio } from "@/components/studio-shell";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export interface NavLinkItem {
  href: string;
  label: string;
  match: string;
}

const focusRing = "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function Logo({ zh }: { zh: boolean }) {
  return (
    <>
      <svg viewBox="0 0 28 20" className="h-7 w-10 text-primary" aria-hidden>
        <rect x="1.25" y="1.25" width="25.5" height="17.5" rx="1" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="6" cy="5.5" r="1.15" fill="currentColor" />
        <circle cx="6" cy="14.5" r="1.15" fill="currentColor" />
        <circle cx="22" cy="5.5" r="1.15" fill="currentColor" />
        <circle cx="22" cy="14.5" r="1.15" fill="currentColor" />
      </svg>
      <span className="flex flex-col gap-1">
        <span className="whitespace-nowrap font-heading text-xl font-semibold leading-none tracking-tight">FrameStack</span>
        <span className="whitespace-nowrap text-sm font-medium leading-none text-foreground/80">{zh ? "剪辑工具目录" : "Tool directory"}</span>
      </span>
    </>
  );
}

export function Navigation15({ locale, links, submit }: { locale: "en" | "zh"; links: NavLinkItem[]; submit: { href: string; label: string } }) {
  const zh = locale === "zh";
  const home = zh ? "/zh" : "/";
  const pathname = usePathname() || "/";
  const { openSearch } = useStudio();
  const current = links.find((l) => l.match !== "#" && (pathname === l.match || pathname.startsWith(`${l.match}/`)))?.href ?? null;
  const [hovered, setHovered] = useState<string | null>(null);
  const target = hovered ?? current;
  const railRef = useRef<HTMLDivElement>(null);
  const [bar, setBar] = useState<{ x: number; w: number } | null>(null);

  const measure = useCallback(() => {
    const rail = railRef.current;
    if (!rail || !target) return setBar(null);
    const el = rail.querySelector<HTMLElement>(`[data-href="${CSS.escape(target)}"]`);
    if (!el) return setBar(null);
    setBar({ x: el.offsetLeft, w: el.offsetWidth });
  }, [target]);

  useLayoutEffect(() => {
    const id = requestAnimationFrame(measure);
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/90 backdrop-blur-md supports-[backdrop-filter]:bg-background/75">
      <div aria-hidden className="leader-bar" />
      <nav aria-label={zh ? "主导航" : "Primary"} className="mx-auto flex min-h-16 w-full min-w-0 max-w-content items-center gap-3 px-4 py-2.5">
        <Link href={home} className={cn("flex shrink-0 items-center gap-2.5 rounded-sm", focusRing)}>
          <Logo zh={zh} />
        </Link>

        <div ref={railRef} className="relative ml-4 hidden items-center gap-6 xl:flex" onMouseLeave={() => setHovered(null)}>
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              data-href={link.href}
              onMouseEnter={() => setHovered(link.href)}
              onFocus={() => setHovered(link.href)}
              onBlur={() => setHovered(null)}
              aria-current={current === link.href ? "page" : undefined}
              className={cn(
                "rounded-sm py-2 text-base font-medium transition-colors duration-200",
                focusRing,
                target === link.href ? "text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {link.label}
            </Link>
          ))}
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-0 left-0 h-px bg-primary transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            style={{ width: bar?.w ?? 0, transform: `translateX(${bar?.x ?? 0}px)`, opacity: bar ? 1 : 0 }}
          />
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={openSearch}
            className={cn(
              "hidden h-11 min-w-[12rem] items-center gap-2 rounded-full border border-border/70 bg-surface-1 px-4 text-base text-foreground/85 transition-colors duration-150 hover:border-primary lg:flex",
              focusRing,
            )}
          >
            <Search className="size-5 shrink-0 text-primary" aria-hidden />
            <span>{zh ? "搜索工具" : "Search tools"}</span>
            <kbd className="ml-auto rounded-md border border-border/70 px-1.5 py-0.5 font-mono text-sm text-primary">⌘K</kbd>
          </button>
          <div className="hidden sm:block">
            <LangSwitch />
          </div>
          <Link
            href={submit.href}
            className={cn(
              "hidden min-h-11 items-center gap-1.5 rounded-full bg-primary px-4 text-base font-semibold text-primary-foreground transition-[filter] hover:brightness-110 md:inline-flex",
              focusRing,
            )}
          >
            {submit.label}
            <ArrowUpRight className="size-4" aria-hidden />
          </Link>
          <button
            type="button"
            onClick={openSearch}
            aria-label={zh ? "搜索工具" : "Search tools"}
            className={cn("grid size-11 place-items-center rounded-full border border-border/70 text-foreground lg:hidden", focusRing)}
          >
            <Search className="size-5" aria-hidden />
          </button>
          <Sheet>
            <SheetTrigger asChild>
              <button
                type="button"
                aria-label={zh ? "打开菜单" : "Open menu"}
                className={cn("grid size-11 place-items-center rounded-full border border-border/70 text-foreground xl:hidden", focusRing)}
              >
                <Menu className="size-5" aria-hidden />
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="flex flex-col">
              <SheetHeader>
                <SheetTitle className="font-heading text-2xl">FrameStack</SheetTitle>
              </SheetHeader>
              <p className="mt-6 text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">{zh ? "菜单" : "Menu"}</p>
              <div className="mt-2 flex flex-col">
                {links.map((link) => (
                  <SheetClose key={link.href} asChild>
                    <Link
                      href={link.href}
                      aria-current={current === link.href ? "page" : undefined}
                      className={cn("group flex items-center justify-between border-b border-border/60 py-4", focusRing)}
                    >
                      <span className="text-xl font-semibold tracking-tight text-foreground group-hover:text-primary">{link.label}</span>
                      <ArrowUpRight className="size-5 text-muted-foreground group-hover:text-primary" aria-hidden />
                    </Link>
                  </SheetClose>
                ))}
              </div>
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
        </div>
      </nav>
    </header>
  );
}

export default Navigation15;
