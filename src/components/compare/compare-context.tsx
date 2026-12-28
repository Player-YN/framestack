"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import compareConfig from "@/data/compare-config.json" with { type: "json" };
import { localePrefix } from "@/i18n/config";
import type { Locale } from "@/lib/types";

export const MAX_COMPARE_ITEMS = 3;
const STORAGE_KEY = "fs_compare_tray_v3";

export interface CompareTrayItem {
  slug: string;
  name: string;
  host: string;
  thumb?: string | null;
  categories?: string[];
  controlSurface?: string[];
}

interface CompareContextValue {
  items: CompareTrayItem[];
  maxItems: number;
  isFull: boolean;
  has: (slug: string) => boolean;
  toggle: (item: CompareTrayItem) => void;
  remove: (slug: string) => void;
  clear: () => void;
  compareHref: string;
}

const CompareContext = createContext<CompareContextValue | null>(null);

const PAIR_SEEDS = (compareConfig as { pairSeeds?: Array<{ a: string; b: string }> }).pairSeeds ?? [];
const EMPTY_ITEMS: CompareTrayItem[] = [];

// Referentially stable external store backed by localStorage (React 19 SSR-safe).
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedItems: CompareTrayItem[] = EMPTY_ITEMS;
let memoryItems: CompareTrayItem[] | null = null;

function parseItems(raw: string | null): CompareTrayItem[] {
  if (!raw) return EMPTY_ITEMS;
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY_ITEMS;
    return parsed
      .filter(
        (x): x is CompareTrayItem =>
          Boolean(x) &&
          typeof x.slug === "string" &&
          typeof x.name === "string" &&
          typeof x.host === "string",
      )
      .slice(0, MAX_COMPARE_ITEMS);
  } catch {
    return EMPTY_ITEMS;
  }
}

function getSnapshot(): CompareTrayItem[] {
  if (typeof window === "undefined") return EMPTY_ITEMS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedItems = parseItems(raw);
    }
    return cachedItems;
  } catch {
    return memoryItems ?? EMPTY_ITEMS;
  }
}

function getServerSnapshot(): CompareTrayItem[] {
  return EMPTY_ITEMS;
}

function emitChange() {
  for (const listener of listeners) listener();
}

function writeItems(next: CompareTrayItem[]) {
  memoryItems = next;
  const raw = JSON.stringify(next);
  cachedRaw = raw;
  cachedItems = next.length ? next : EMPTY_ITEMS;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, raw);
    } catch {
      // Storage quota or privacy mode; memory snapshot still updates UI.
    }
  }
  emitChange();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) {
      cachedRaw = null;
      listener();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

function resolveCompareHref(items: CompareTrayItem[], locale: Locale): string {
  const prefix = localePrefix(locale);
  if (items.length === 0) return `${prefix}/compare`;
  if (items.length === 2) {
    const [x, y] = items;
    const match = PAIR_SEEDS.find(
      (p) => (p.a === x.slug && p.b === y.slug) || (p.a === y.slug && p.b === x.slug),
    );
    if (match) {
      return `${prefix}/compare/${match.a}-vs-${match.b}`;
    }
    return `${prefix}/compare?tools=${encodeURIComponent(`${x.slug},${y.slug}`)}`;
  }
  return `${prefix}/compare?tools=${encodeURIComponent(items.map((i) => i.slug).join(","))}`;
}

export function CompareProvider({
  locale = "en",
  children,
}: {
  locale?: Locale;
  children: ReactNode;
}) {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const has = useCallback(
    (slug: string) => items.some((item) => item.slug === slug),
    [items],
  );

  const toggle = useCallback((next: CompareTrayItem) => {
    const prev = getSnapshot();
    if (prev.some((i) => i.slug === next.slug)) {
      writeItems(prev.filter((i) => i.slug !== next.slug));
      return;
    }
    if (prev.length >= MAX_COMPARE_ITEMS) {
      // FIFO slide so the user's latest pick always enters smoothly.
      writeItems([...prev.slice(1), next]);
      return;
    }
    writeItems([...prev, next]);
  }, []);

  const remove = useCallback((slug: string) => {
    writeItems(getSnapshot().filter((i) => i.slug !== slug));
  }, []);

  const clear = useCallback(() => {
    writeItems(EMPTY_ITEMS);
  }, []);

  const compareHref = useMemo(() => resolveCompareHref(items, locale), [items, locale]);

  const value = useMemo<CompareContextValue>(
    () => ({
      items,
      maxItems: MAX_COMPARE_ITEMS,
      isFull: items.length >= MAX_COMPARE_ITEMS,
      has,
      toggle,
      remove,
      clear,
      compareHref,
    }),
    [items, has, toggle, remove, clear, compareHref],
  );

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

const FALLBACK_CONTEXT: CompareContextValue = {
  items: EMPTY_ITEMS,
  maxItems: MAX_COMPARE_ITEMS,
  isFull: false,
  has: () => false,
  toggle: () => {},
  remove: () => {},
  clear: () => {},
  compareHref: "/compare",
};

export function useCompare(): CompareContextValue {
  const ctx = useContext(CompareContext);
  return ctx ?? FALLBACK_CONTEXT;
}
