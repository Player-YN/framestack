"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Menu, Search } from "lucide-react";
import { useOptionalI18n } from "@/components/i18n-context";
import { LangSwitch } from "@/components/lang-switch";
import { useStudio } from "@/components/studio-shell";
import { localizePath } from "@/i18n/config";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

const MobileNav = dynamic(() => import("@/components/blocks/mobile-nav").then((m) => m.MobileNav), { ssr: false });

export interface NavLinkItem {
  href: string;
  label: string;
  match: string;
}

export interface NavTelemetry {
  tools: number;
  mcp: number;
}

const focusRing =
  "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function FrameStackBrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="group flex shrink-0 items-center gap-2.5">
      <span className="grid size-[30px] shrink-0 place-items-center rounded-[9px] bg-[#0F1115] shadow-[0_4px_12px_-4px_rgba(15,17,21,0.32),inset_0_1px_0_rgba(255,255,255,0.2)] transition-transform duration-300 ease-[cubic-bezier(0.34,1.38,0.64,1)] group-hover:-rotate-6 group-hover:scale-105">
        <svg viewBox="0 0 20 20" className="size-4 text-white" aria-hidden>
          <rect x="2.5" y="3.5" width="6.2" height="13" rx="1.4" fill="none" stroke="currentColor" strokeWidth="1.65" />
          <line x1="11.5" y1="6.5" x2="17.5" y2="6.5" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
          <line x1="11.5" y1="10.2" x2="15.8" y2="10.2" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" opacity="0.65" />
          <circle cx="16.2" cy="14.3" r="1.7" fill="#FF3D1F" />
        </svg>
      </span>
      <span
        dir="ltr"
        className={cn(
          "whitespace-nowrap font-display font-bold leading-none tracking-[-0.035em] text-[#0F1115] [unicode-bidi:isolate]",
          compact ? "text-[15.5px]" : "text-[16.5px]",
        )}
      >
        FrameStack<span className="text-[#FF3D1F]">.</span>
      </span>
    </span>
  );
}

/**
 * FrameStack v3 Pure Warm Daylight Archival Gallery Navbar:
 * - Strictly 58px (`h-[58px]`) sticky frosted warm-glass bar (`bg-[#F5F3EE]/88`).
 * - Centered sleek Omnibar Search Pill opening SearchDialog on click.
 * - Clean horizontal links with spring-gliding underline rail + Signal Vermilion CTA.
 */
export function Navigation15({
  locale,
  ribbon,
  links,
  submit,
  searchPlaceholder,
}: {
  locale: Locale;
  ribbon?: ReactNode;
  links: NavLinkItem[];
  submit: { href: string; label: string };
  searchPlaceholder?: string;
  telemetry?: NavTelemetry;
}) {
  const i18n = useOptionalI18n();
  const home = localizePath("/", locale);
  const searchLabel = searchPlaceholder ?? i18n?.dict.ui.search ?? "Search 225 tools, MCP, Resolve...";
  const pathname = usePathname() || "/";
  const { openSearch, preloadSearch } = useStudio();
  const [menuOn, setMenuOn] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const openMenu = () => {
    setMenuOn(true);
    setMenuOpen(true);
  };

  const current =
    links.find(
      (l) => l.match !== "#" && (pathname === l.match || pathname.startsWith(`${l.match}/`)),
    )?.href ?? null;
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
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-3 focus:z-[60] focus:rounded-full focus:bg-[#FF3D1F] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        {i18n?.dict.ui.skipToContent ?? "Skip to content"}
      </a>

      {/* Non-sticky 28px ribbon scrolls away cleanly */}
      {ribbon}

      {/* Strictly 58px frosted warm-glass sticky navbar */}
      <header className="fs-glass-bar sticky top-0 z-40 h-[58px] border-b border-[rgba(15,17,21,0.08)] bg-[#F5F3EE]/88 backdrop-blur-xl supports-[backdrop-filter]:bg-[#F5F3EE]/82">
        <nav
          aria-label={i18n?.dict.ui.menu ?? "Primary"}
          className="mx-auto flex h-full w-full min-w-0 max-w-[1440px] items-center justify-between gap-2.5 px-3 sm:gap-3.5 sm:px-5 lg:px-7"
        >
          {/* Left: Brand Lockup */}
          <Link href={home} className={cn("flex shrink-0 items-center rounded-lg py-1", focusRing)}>
            <FrameStackBrandMark />
          </Link>

          {/* Center-Left/Center: Sleek Omnibar Search Pill */}
          <button
            type="button"
            onClick={openSearch}
            onPointerEnter={preloadSearch}
            onFocus={preloadSearch}
            aria-haspopup="dialog"
            aria-label={searchLabel}
            className={cn(
              "group hidden h-[38px] min-w-[152px] flex-1 cursor-pointer items-center gap-2 rounded-full border border-[rgba(15,17,21,0.11)] bg-white/92 px-3 text-start text-[13px] text-[#6B717E] shadow-[0_1px_2px_rgba(15,17,21,0.03),0_6px_18px_-12px_rgba(15,17,21,0.12)] transition-[border-color,background-color,box-shadow,color] duration-150 hover:border-[rgba(15,17,21,0.28)] hover:bg-white hover:text-[#0F1115] md:flex md:max-w-[300px] lg:max-w-[260px] xl:max-w-[380px]",
              focusRing,
            )}
          >
            <Search className="size-3.5 shrink-0 text-[#6B717E] transition-colors group-hover:text-[#FF3D1F]" aria-hidden />
            <span className="min-w-0 flex-1 truncate">{searchLabel}</span>
            <kbd
              dir="ltr"
              className="hidden shrink-0 items-center rounded-md border border-[rgba(15,17,21,0.14)] bg-[#F5F3EE] px-1.5 py-0.5 font-mono text-[10.5px] font-medium leading-none text-[#4A4F5A] [unicode-bidi:isolate] sm:inline-flex"
            >
              ⌘K
            </kbd>
          </button>

          {/* Primary Nav Links */}
          <div
            ref={railRef}
            className="relative hidden h-full shrink-0 items-center gap-0.5 lg:flex xl:gap-1"
            onMouseLeave={() => setHovered(null)}
          >
            {links.map((link) => {
              const active = current === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  data-href={link.href}
                  onMouseEnter={() => setHovered(link.href)}
                  onFocus={() => setHovered(link.href)}
                  onBlur={() => setHovered(null)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex h-8 shrink-0 items-center whitespace-nowrap rounded-md px-2 text-[12.5px] font-semibold tracking-[-0.01em] transition-colors duration-150 xl:px-2.5 xl:text-[13px]",
                    focusRing,
                    active || target === link.href
                      ? "text-[#0F1115]"
                      : "text-[#4A4F5A] hover:text-[#0F1115]",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
            <span
              aria-hidden
              className="pointer-events-none absolute bottom-0 left-0 h-[2px] rounded-full bg-[#FF3D1F] transition-[transform,width,opacity] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
              style={{
                width: bar?.w ?? 0,
                transform: `translate3d(${bar?.x ?? 0}px, 0, 0)`,
                opacity: bar ? 1 : 0,
              }}
            />
          </div>

          {/* Right Controls: Locale Switcher + Magnetic Vermilion CTA + Mobile Triggers */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <div className="hidden sm:block">
              <LangSwitch />
            </div>

            <Link
              href={submit.href}
              className={cn(
                "fs-magnetic-btn hidden h-9 shrink-0 bg-[#FF3D1F] px-4 text-[13px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(255,61,31,0.55),inset_0_1px_0_rgba(255,255,255,0.28)] hover:bg-[#DF2B10] hover:shadow-[0_14px_28px_-10px_rgba(255,61,31,0.64)] md:inline-flex",
                focusRing,
              )}
            >
              <span>{submit.label}</span>
            </Link>

            <button
              type="button"
              onClick={openSearch}
              onPointerEnter={preloadSearch}
              onFocus={preloadSearch}
              aria-haspopup="dialog"
              aria-label={searchLabel}
              className={cn(
                "grid size-10 cursor-pointer place-items-center rounded-full border border-[rgba(15,17,21,0.12)] bg-white text-[#0F1115] shadow-[0_1px_2px_rgba(15,17,21,0.04)] transition-colors hover:border-[rgba(15,17,21,0.3)] md:hidden",
                focusRing,
              )}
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
              aria-label={i18n?.dict.ui.openMenu ?? "Open menu"}
              className={cn(
                "grid size-10 cursor-pointer place-items-center rounded-full border border-[rgba(15,17,21,0.12)] bg-white text-[#0F1115] shadow-[0_1px_2px_rgba(15,17,21,0.04)] transition-colors hover:border-[rgba(15,17,21,0.3)] lg:hidden",
                focusRing,
              )}
            >
              <Menu className="size-4" aria-hidden />
            </button>

            {menuOn ? (
              <MobileNav
                open={menuOpen}
                onOpenChange={setMenuOpen}
                locale={locale}
                links={links}
                current={current}
                submit={submit}
              />
            ) : null}
          </div>
        </nav>
      </header>
    </>
  );
}

export default Navigation15;
