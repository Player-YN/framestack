"use client";

import { createContext, useContext } from "react";
import type { SupportedLocale } from "@/i18n/config";
import type { ClientI18nPayload } from "@/i18n/types";
import { registerLocaleLabels } from "@/lib/labels";

interface I18nContextValue {
  locale: SupportedLocale;
  dict: ClientI18nPayload;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({
  locale,
  i18n,
  children,
}: {
  locale: SupportedLocale;
  i18n: ClientI18nPayload;
  children: React.ReactNode;
}) {
  // Synchronously register active locale labels so vl()/fl()/uiText() resolve on first render.
  registerLocaleLabels(locale, {
    fields: i18n.fields,
    values: i18n.values,
    ui: i18n.ui,
  });

  return <I18nContext.Provider value={{ locale, dict: i18n }}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error("useI18n must be used inside I18nProvider");
  }
  return ctx;
}

export function useOptionalI18n(): I18nContextValue | null {
  return useContext(I18nContext);
}

export function interpolate(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key) => {
    const val = vars[key];
    return val === undefined ? match : String(val);
  });
}
