"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { Check, Globe } from "lucide-react";
import { localeSwitchHrefs } from "@/lib/locale-href";
import { marketGuideLinks } from "@/lib/market-guides";
import { cn } from "@/lib/utils";

function subscribeHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function LangSwitchView({ isZh, enHref, zhHref }: { isZh: boolean; enHref: string; zhHref: string }) {
  const [open, setOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const toggleMenu = () => {
    if (!open && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setOpenUpward(window.innerHeight - rect.bottom < 360 && rect.top > 360);
    }
    setOpen((prev) => !prev);
  };

  const closeMenu = () => setOpen(false);

  return (
    <div ref={containerRef} className="relative inline-flex items-center gap-1.5">
      <nav className="lang-switch" aria-label={isZh ? "语言" : "Language"}>
        {isZh ? (
          <Link href={enHref} hrefLang="en" lang="en" className="lang-switch-option">
            EN
          </Link>
        ) : (
          <span lang="en" className="lang-switch-current" aria-current="page">
            EN
          </span>
        )}
        {isZh ? (
          <span lang="zh-CN" className="lang-switch-current" aria-current="page">
            中文
          </span>
        ) : (
          <Link href={zhHref} hrefLang="zh-CN" lang="zh-CN" className="lang-switch-option">
            中文
          </Link>
        )}
      </nav>

      <div className="relative">
        <button
          ref={triggerRef}
          type="button"
          onClick={toggleMenu}
          aria-expanded={open}
          aria-haspopup="true"
          aria-controls={menuId}
          aria-label={isZh ? "全部 12 种语言与地区指南" : "All 12 languages & market guides"}
          className={cn(
            "inline-flex h-9 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/50 hover:bg-white/[0.06] hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
            open && "border-primary/60 bg-surface-2 text-foreground",
          )}
        >
          <Globe className="size-3.5 text-primary" aria-hidden />
          <span className="rounded-full bg-surface-3 px-1.5 py-0.5 font-mono text-[10px] font-semibold leading-none text-foreground">
            12
          </span>
        </button>

        <div
          id={menuId}
          hidden={!open}
          role="region"
          aria-label={isZh ? "全部 12 种语言" : "All 12 languages"}
          className={cn(
            "absolute z-50 w-72 rounded-2xl border border-white/12 bg-surface-1/98 p-2 text-foreground shadow-2xl backdrop-blur-md",
            openUpward ? "bottom-full left-0 mb-2" : "right-0 top-full mt-2",
            !open && "hidden",
          )}
        >
          <p className="px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            {isZh ? "目录语言" : "Directory"}
          </p>
          <div className="flex flex-col gap-0.5">
            <Link
              href={enHref}
              hrefLang="en"
              lang="en"
              onClick={closeMenu}
              aria-current={!isZh ? "page" : undefined}
              className={cn(
                "flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-sm transition-colors hover:bg-white/[0.06] hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                !isZh ? "bg-surface-2 font-semibold text-foreground" : "text-foreground/85",
              )}
            >
              <span className="flex items-center gap-2">
                <span>English</span>
                {!isZh ? <Check className="size-3.5 text-primary" aria-hidden /> : null}
              </span>
              <span className="font-mono text-[11px] text-muted-foreground">en</span>
            </Link>
            <Link
              href={zhHref}
              hrefLang="zh-CN"
              lang="zh-CN"
              onClick={closeMenu}
              aria-current={isZh ? "page" : undefined}
              className={cn(
                "flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-sm transition-colors hover:bg-white/[0.06] hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                isZh ? "bg-surface-2 font-semibold text-foreground" : "text-foreground/85",
              )}
            >
              <span className="flex items-center gap-2">
                <span>简体中文</span>
                {isZh ? <Check className="size-3.5 text-primary" aria-hidden /> : null}
              </span>
              <span className="font-mono text-[11px] text-muted-foreground">zh-CN</span>
            </Link>
          </div>

          <div className="my-1.5 border-t border-white/10" />

          <p className="px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            {isZh ? "地区市场指南 (10)" : "Market guides (10)"}
          </p>
          <ul className="flex max-h-64 flex-col gap-0.5 overflow-y-auto">
            {marketGuideLinks.map((guide) => (
              <li key={guide.href}>
                <Link
                  href={guide.href}
                  hrefLang={guide.hrefLang}
                  lang={guide.hrefLang}
                  onClick={closeMenu}
                  className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-sm text-foreground/85 transition-colors hover:bg-white/[0.06] hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="truncate font-medium">{guide.native}</span>
                  <span className="shrink-0 font-mono text-[11px] text-muted-foreground">{guide.hrefLang}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function LangSwitchLive() {
  const pathname = usePathname() || "/";
  const search = useSearchParams().toString();
  const hash = useSyncExternalStore(subscribeHash, () => window.location.hash, () => "");
  const hrefs = localeSwitchHrefs(pathname, search, hash);
  return <LangSwitchView {...hrefs} />;
}

function LangSwitchFallback() {
  const pathname = usePathname() || "/";
  return <LangSwitchView {...localeSwitchHrefs(pathname)} />;
}

/** Real locale routes, both labels visible, current locale marked. Query and hash ride along. */
export function LangSwitch() {
  return (
    <Suspense fallback={<LangSwitchFallback />}>
      <LangSwitchLive />
    </Suspense>
  );
}
