"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { useOptionalI18n } from "@/components/i18n-context";
import {
  LOCALE_META,
  LOCALE_REGION_GROUPS,
  SUPPORTED_LOCALES,
  stripLocalePrefix,
} from "@/i18n/config";
import { localeHrefFor } from "@/lib/locale-href";
import { cn } from "@/lib/utils";

function subscribeHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function LangSwitchView({
  pathname,
  search = "",
  hash = "",
}: {
  pathname: string;
  search?: string;
  hash?: string;
}) {
  const i18n = useOptionalI18n();
  const { locale: activeLocale } = stripLocalePrefix(pathname);
  const activeMeta = LOCALE_META[activeLocale];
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
      setOpenUpward(window.innerHeight - rect.bottom < 400 && rect.top > 360);
    }
    setOpen((prev) => !prev);
  };

  const closeMenu = () => setOpen(false);
  const labelAll = i18n?.dict.ui.allLanguages ?? `All ${SUPPORTED_LOCALES.length} languages`;

  return (
    <div ref={containerRef} className="relative inline-flex items-center">
      <button
        ref={triggerRef}
        type="button"
        onClick={toggleMenu}
        aria-expanded={open}
        aria-haspopup="true"
        aria-controls={menuId}
        aria-label={`${i18n?.dict.ui.language ?? "Language"}: ${activeMeta.nativeName} (${labelAll})`}
        className={cn(
          "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[rgba(15,17,21,0.14)] bg-white/90 px-3 text-xs font-semibold text-[#0F1115] shadow-[0_1px_2px_rgba(15,17,21,0.03)] transition-colors hover:border-[#0F1115]/40 hover:bg-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
          open && "border-[#0F1115] bg-white",
        )}
      >
        <Globe className="size-3.5 text-[#FF3D1F]" aria-hidden />
        <span lang={activeMeta.htmlLang} className="font-semibold">
          {activeMeta.shortLabel}
        </span>
        <span className="rounded-full bg-[#ECE8DF] px-1.5 py-0.5 font-mono text-[10px] font-semibold leading-none text-[#4A4F5A]">
          {SUPPORTED_LOCALES.length}
        </span>
        <ChevronDown className={cn("size-3 text-[#6B717E] transition-transform", open && "rotate-180")} aria-hidden />
      </button>

      <div
        id={menuId}
        hidden={!open}
        role="region"
        aria-label={labelAll}
        className={cn(
          "absolute z-50 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-[rgba(15,17,21,0.1)] bg-white/98 p-2.5 text-[#0F1115] shadow-[0_24px_60px_-16px_rgba(15,17,21,0.22)] backdrop-blur-md",
          openUpward ? "bottom-full start-0 mb-2" : "end-0 top-full mt-2",
          !open && "hidden",
        )}
      >
        <div className="fs-scrollbar max-h-[70vh] space-y-2.5 overflow-y-auto pe-0.5">
          {LOCALE_REGION_GROUPS.map((group) => (
            <div key={group.id}>
              <p className="px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6B717E]">
                {group.label}
              </p>
              <ul className="grid grid-cols-1 gap-0.5">
                {group.locales.map((code) => {
                  const meta = LOCALE_META[code];
                  const isCurrent = code === activeLocale;
                  const href = localeHrefFor(pathname, code, search, hash);
                  return (
                    <li key={code}>
                      <Link
                        href={href}
                        hrefLang={meta.hreflang}
                        lang={meta.htmlLang}
                        dir={meta.dir}
                        onClick={closeMenu}
                        aria-current={isCurrent ? "page" : undefined}
                        className={cn(
                          "flex items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-sm transition-colors hover:bg-[#F5F3EE] hover:text-[#0F1115] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                          isCurrent ? "bg-[#F5F3EE] font-semibold text-[#0F1115]" : "text-[#4A4F5A]",
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <span className="truncate">{meta.nativeName}</span>
                          {isCurrent ? <Check className="size-3.5 shrink-0 text-[#0F8B5F]" aria-hidden /> : null}
                        </span>
                        <span dir="ltr" className="shrink-0 font-mono text-[11px] text-[#6B717E] [unicode-bidi:isolate]">
                          {meta.hreflang}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function LangSwitchLive() {
  const pathname = usePathname() || "/";
  const search = useSearchParams().toString();
  const hash = useSyncExternalStore(subscribeHash, () => window.location.hash, () => "");
  return <LangSwitchView pathname={pathname} search={search} hash={hash} />;
}

function LangSwitchFallback() {
  const pathname = usePathname() || "/";
  return <LangSwitchView pathname={pathname} />;
}

/** 22-language region-grouped locale switcher preserving current path, query, and hash. */
export function LangSwitch() {
  return (
    <Suspense fallback={<LangSwitchFallback />}>
      <LangSwitchLive />
    </Suspense>
  );
}
