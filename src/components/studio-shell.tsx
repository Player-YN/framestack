"use client";

import dynamic from "next/dynamic";
import { createContext, useContext, useEffect, useState } from "react";
import { CompareProvider } from "@/components/compare/compare-context";
import { CompareTrayDock } from "@/components/compare/compare-dock";
import { I18nProvider } from "@/components/i18n-context";
import type { ClientI18nPayload } from "@/i18n/types";
import type { Locale } from "@/lib/types";

const SearchDialog = dynamic(() => import("@/components/search-dialog").then((m) => m.SearchDialog), { ssr: false });
const ApplySheet = dynamic(() => import("@/components/apply-sheet").then((m) => m.ApplySheet), { ssr: false });

type StudioContextValue = {
  openSearch: () => void;
  preloadSearch: () => void;
  openApply: () => void;
};

const StudioContext = createContext<StudioContextValue | null>(null);

export function useStudio() {
  const value = useContext(StudioContext);
  if (!value) {
    throw new Error("useStudio must be used inside StudioShell");
  }
  return value;
}

export function StudioShell({
  toolCount,
  categories,
  locale = "en",
  i18n,
  children,
}: {
  toolCount: number;
  categories: Array<{ slug: string; name: string }>;
  locale?: Locale;
  i18n: ClientI18nPayload;
  children: React.ReactNode;
}) {
  const [searchMounted, setSearchMounted] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [applyMounted, setApplyMounted] = useState(false);
  const [applyOpen, setApplyOpen] = useState(false);

  function preloadSearch() {
    void import("@/components/search-dialog");
  }

  function openSearch() {
    setSearchMounted(true);
    setSearchOpen(true);
  }

  function openApply() {
    setApplyMounted(true);
    setApplyOpen(true);
  }

  useEffect(() => {
    function isEditable(target: EventTarget | null): boolean {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
    }
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchMounted(true);
        setSearchOpen((prev) => !prev);
        return;
      }
      if (event.key === "/" && !event.metaKey && !event.ctrlKey && !event.altKey && !isEditable(event.target)) {
        event.preventDefault();
        setSearchMounted(true);
        setSearchOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <I18nProvider locale={locale} i18n={i18n}>
      <CompareProvider locale={locale}>
        <StudioContext.Provider value={{ openSearch, preloadSearch, openApply }}>
          {children}
          <CompareTrayDock locale={locale} />
          {searchMounted ? (
            <SearchDialog
              open={searchOpen}
              onOpenChange={setSearchOpen}
              toolCount={toolCount}
              categories={categories}
              locale={locale}
              onApply={() => {
                setSearchOpen(false);
                openApply();
              }}
            />
          ) : null}
          {applyMounted ? (
            <ApplySheet open={applyOpen} onOpenChange={setApplyOpen} categories={categories} locale={locale} />
          ) : null}
        </StudioContext.Provider>
      </CompareProvider>
    </I18nProvider>
  );
}
