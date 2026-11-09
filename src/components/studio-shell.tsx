"use client";

import dynamic from "next/dynamic";
import { createContext, useContext, useEffect, useState } from "react";
import type { SearchHit } from "@/components/search-dialog";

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
  hits,
  categories,
  locale = "en",
  children,
}: {
  hits: SearchHit[];
  categories: Array<{ slug: string; name: string }>;
  locale?: "en" | "zh";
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
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchMounted(true);
        setSearchOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <StudioContext.Provider value={{ openSearch, preloadSearch, openApply }}>
      {children}
      {searchMounted ? (
        <SearchDialog
          open={searchOpen}
          onOpenChange={setSearchOpen}
          hits={hits}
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
  );
}
