import type { LocalizedLocale, SupportedLocale } from "@/i18n/config";
import type { ToolTranslationEntry } from "@/i18n/types";

import toolsZh from "@/data/i18n/tools/zh.json" with { type: "json" };
import toolsJa from "@/data/i18n/tools/ja.json" with { type: "json" };
import toolsKo from "@/data/i18n/tools/ko.json" with { type: "json" };
import toolsDe from "@/data/i18n/tools/de.json" with { type: "json" };
import toolsFr from "@/data/i18n/tools/fr.json" with { type: "json" };
import toolsEs from "@/data/i18n/tools/es.json" with { type: "json" };
import toolsPt from "@/data/i18n/tools/pt.json" with { type: "json" };
import toolsZhHant from "@/data/i18n/tools/zh-Hant.json" with { type: "json" };
import toolsIt from "@/data/i18n/tools/it.json" with { type: "json" };
import toolsAr from "@/data/i18n/tools/ar.json" with { type: "json" };
import toolsHi from "@/data/i18n/tools/hi.json" with { type: "json" };
import toolsNl from "@/data/i18n/tools/nl.json" with { type: "json" };
import toolsPl from "@/data/i18n/tools/pl.json" with { type: "json" };
import toolsSv from "@/data/i18n/tools/sv.json" with { type: "json" };
import toolsTr from "@/data/i18n/tools/tr.json" with { type: "json" };
import toolsVi from "@/data/i18n/tools/vi.json" with { type: "json" };
import toolsId from "@/data/i18n/tools/id.json" with { type: "json" };
import toolsTh from "@/data/i18n/tools/th.json" with { type: "json" };
import toolsMs from "@/data/i18n/tools/ms.json" with { type: "json" };
import toolsRu from "@/data/i18n/tools/ru.json" with { type: "json" };
import toolsUk from "@/data/i18n/tools/uk.json" with { type: "json" };

const TOOL_TRANSLATIONS: Record<LocalizedLocale, Record<string, ToolTranslationEntry>> = {
  zh: toolsZh as Record<string, ToolTranslationEntry>,
  ja: toolsJa as Record<string, ToolTranslationEntry>,
  ko: toolsKo as Record<string, ToolTranslationEntry>,
  de: toolsDe as Record<string, ToolTranslationEntry>,
  fr: toolsFr as Record<string, ToolTranslationEntry>,
  es: toolsEs as Record<string, ToolTranslationEntry>,
  pt: toolsPt as Record<string, ToolTranslationEntry>,
  "zh-Hant": toolsZhHant as Record<string, ToolTranslationEntry>,
  it: toolsIt as Record<string, ToolTranslationEntry>,
  ar: toolsAr as Record<string, ToolTranslationEntry>,
  hi: toolsHi as Record<string, ToolTranslationEntry>,
  nl: toolsNl as Record<string, ToolTranslationEntry>,
  pl: toolsPl as Record<string, ToolTranslationEntry>,
  sv: toolsSv as Record<string, ToolTranslationEntry>,
  tr: toolsTr as Record<string, ToolTranslationEntry>,
  vi: toolsVi as Record<string, ToolTranslationEntry>,
  id: toolsId as Record<string, ToolTranslationEntry>,
  th: toolsTh as Record<string, ToolTranslationEntry>,
  ms: toolsMs as Record<string, ToolTranslationEntry>,
  ru: toolsRu as Record<string, ToolTranslationEntry>,
  uk: toolsUk as Record<string, ToolTranslationEntry>,
};

export function getToolTranslation(slug: string, locale: SupportedLocale): ToolTranslationEntry | undefined {
  if (locale === "en") return undefined;
  return TOOL_TRANSLATIONS[locale]?.[slug];
}

export function hasNativeToolTranslation(slug: string, locale: SupportedLocale): boolean {
  if (locale === "en") return true;
  const entry = TOOL_TRANSLATIONS[locale]?.[slug];
  return Boolean(entry?.summary?.trim());
}

export function toolTranslationUpdatedAt(slug: string, locale: SupportedLocale): string | undefined {
  if (locale === "en") return undefined;
  return TOOL_TRANSLATIONS[locale]?.[slug]?.updatedAt;
}

export function getLocalizedToolSlugs(locale: LocalizedLocale): string[] {
  return Object.keys(TOOL_TRANSLATIONS[locale] ?? {});
}
