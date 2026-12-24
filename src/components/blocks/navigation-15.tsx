"use client";

/**
 * Site navigation: quiet nav with a traveling underline.
 * Adapted from React Bits Pro marketing block `navigation-15`, installed from the licensed
 * @reactbits-pro registry. Harmonized for FrameStack:
 * - real routes, current page via usePathname + aria-current
 * - the underline travels with CSS transforms (no motion/react layoutId => no motion in the
 *   shared layout chunk); it snaps instantly under prefers-reduced-motion
 * - keeps the ⌘K search trigger, the EN/中文 switcher and a persistent "Submit" CTA (top right)
 * - mobile drawer is a separate chunk (Radix Sheet: focus trap, Esc, titled dialog), loaded on open
 */
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, Menu, Search } from "lucide-react";
import { LangSwitch } from "@/components/lang-switch";
import { useStudio } from "@/components/studio-shell";
import { cn } from "@/lib/utils";

const MobileNav = dynamic(() => import("@/components/blocks/mobile-nav").then((m) => m.MobileNav), { ssr: false });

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

export function Navigation15({
  locale,
  ribbon,
  links,
  submit,
  searchPlaceholder,
}: {
  locale: "en" | "zh";
  ribbon?: ReactNode;
  links: NavLinkItem[];
  submit: { href: string; label: string };
  searchPlaceholder?: string;
}) {
  const zh = locale === "zh";
  const home = zh ? "/zh" : "/";
  const searchLabel = searchPlaceholder ?? (zh ? "搜索工具、MCP、API…" : "Search tools, MCP, APIs…");
  const pathname = usePathname() || "/";
  const { openSearch, preloadSearch } = useStudio();
  const [menuOn, setMenuOn] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const openMenu = () => {
    setMenuOn(true);
    setMenuOpen(true);
  };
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
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:font-semibold focus:text-primary-foreground"
      >
        {zh ? "跳到主要内容" : "Skip to content"}
      </a>
      {ribbon}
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
            onPointerEnter={preloadSearch}
            onFocus={preloadSearch}
            aria-haspopup="dialog"
            aria-label={searchLabel}
            className={cn(
              "group hidden h-10 w-52 items-center gap-2.5 rounded-full border border-white/12 bg-surface-1/85 px-3.5 text-left text-sm text-muted-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition-[border-color,background-color,box-shadow] duration-150 hover:border-primary/60 hover:bg-surface-2/90 hover:text-foreground md:inline-flex lg:w-68 xl:w-80",
              focusRing,
            )}
          >
            <Search className="size-4 shrink-0 text-primary" aria-hidden />
            <span className="min-w-0 flex-1 truncate">{searchLabel}</span>
            <span className="hidden shrink-0 items-center gap-1 lg:inline-flex">
              <kbd className="inline-flex h-5 items-center rounded border border-white/10 bg-white/[0.04] px-1.5 font-mono text-[10px] text-muted-foreground">
                ⌘K
              </kbd>
              <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded border border-white/10 bg-white/[0.04] px-1 font-mono text-[10px] text-muted-foreground">
                /
              </kbd>
            </span>
          </button>
          <div className="hidden sm:block">
            <LangSwitch />
          </div>
          <Link
            href={submit.href}
            className={cn(
              "hidden h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-[filter] hover:brightness-110 md:inline-flex",
              focusRing,
            )}
          >
            {submit.label}
            <ArrowUpRight className="size-4" aria-hidden />
          </Link>
          <button
            type="button"
            onClick={openSearch}
            onPointerEnter={preloadSearch}
            onFocus={preloadSearch}
            aria-haspopup="dialog"
            aria-label={searchLabel}
            className={cn("grid size-10 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-foreground transition-colors hover:border-primary/50 md:hidden", focusRing)}
          >
            <Search className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            onClick={openMenu}
            onPointerEnter={() => setMenuOn(true)}
            onFocus={() => setMenuOn(true)}
            aria-expanded={menuOpen}
            aria-haspopup="dialog"
            aria-label={zh ? "打开菜单" : "Open menu"}
            className={cn("grid size-10 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-foreground transition-colors hover:border-primary/50 xl:hidden", focusRing)}
          >
            <Menu className="size-4" aria-hidden />
          </button>
          {menuOn ? (
            <MobileNav open={menuOpen} onOpenChange={setMenuOpen} locale={locale} links={links} current={current} submit={submit} />
          ) : null}
        </div>
      </nav>
    </header>
  );
}

export default Navigation15;
