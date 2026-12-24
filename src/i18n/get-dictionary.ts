import type { LocalizedLocale, SupportedLocale } from "@/i18n/config";
import {
  getLocalizedToolSlugs,
  getToolTranslation,
  hasNativeToolTranslation,
  toolTranslationUpdatedAt,
} from "@/i18n/tool-overlays";
import type { ClientI18nPayload, Dictionary, HubTranslation } from "@/i18n/types";
import { registerLocaleLabels } from "@/lib/labels";
import type { Hub } from "@/lib/types";

import dictEn from "@/i18n/dictionaries/en.json" with { type: "json" };
import dictZh from "@/i18n/dictionaries/zh.json" with { type: "json" };
import dictJa from "@/i18n/dictionaries/ja.json" with { type: "json" };
import dictKo from "@/i18n/dictionaries/ko.json" with { type: "json" };
import dictDe from "@/i18n/dictionaries/de.json" with { type: "json" };
import dictFr from "@/i18n/dictionaries/fr.json" with { type: "json" };
import dictEs from "@/i18n/dictionaries/es.json" with { type: "json" };
import dictPt from "@/i18n/dictionaries/pt.json" with { type: "json" };
import dictZhHant from "@/i18n/dictionaries/zh-Hant.json" with { type: "json" };
import dictIt from "@/i18n/dictionaries/it.json" with { type: "json" };
import dictAr from "@/i18n/dictionaries/ar.json" with { type: "json" };
import dictHi from "@/i18n/dictionaries/hi.json" with { type: "json" };
import dictNl from "@/i18n/dictionaries/nl.json" with { type: "json" };
import dictPl from "@/i18n/dictionaries/pl.json" with { type: "json" };
import dictSv from "@/i18n/dictionaries/sv.json" with { type: "json" };
import dictTr from "@/i18n/dictionaries/tr.json" with { type: "json" };
import dictVi from "@/i18n/dictionaries/vi.json" with { type: "json" };
import dictId from "@/i18n/dictionaries/id.json" with { type: "json" };
import dictTh from "@/i18n/dictionaries/th.json" with { type: "json" };
import dictMs from "@/i18n/dictionaries/ms.json" with { type: "json" };
import dictRu from "@/i18n/dictionaries/ru.json" with { type: "json" };
import dictUk from "@/i18n/dictionaries/uk.json" with { type: "json" };

import hubsZh from "@/data/i18n/hubs/zh.json" with { type: "json" };
import hubsJa from "@/data/i18n/hubs/ja.json" with { type: "json" };
import hubsKo from "@/data/i18n/hubs/ko.json" with { type: "json" };
import hubsDe from "@/data/i18n/hubs/de.json" with { type: "json" };
import hubsFr from "@/data/i18n/hubs/fr.json" with { type: "json" };
import hubsEs from "@/data/i18n/hubs/es.json" with { type: "json" };
import hubsPt from "@/data/i18n/hubs/pt.json" with { type: "json" };
import hubsZhHant from "@/data/i18n/hubs/zh-Hant.json" with { type: "json" };
import hubsIt from "@/data/i18n/hubs/it.json" with { type: "json" };
import hubsAr from "@/data/i18n/hubs/ar.json" with { type: "json" };
import hubsHi from "@/data/i18n/hubs/hi.json" with { type: "json" };
import hubsNl from "@/data/i18n/hubs/nl.json" with { type: "json" };
import hubsPl from "@/data/i18n/hubs/pl.json" with { type: "json" };
import hubsSv from "@/data/i18n/hubs/sv.json" with { type: "json" };
import hubsTr from "@/data/i18n/hubs/tr.json" with { type: "json" };
import hubsVi from "@/data/i18n/hubs/vi.json" with { type: "json" };
import hubsId from "@/data/i18n/hubs/id.json" with { type: "json" };
import hubsTh from "@/data/i18n/hubs/th.json" with { type: "json" };
import hubsMs from "@/data/i18n/hubs/ms.json" with { type: "json" };
import hubsRu from "@/data/i18n/hubs/ru.json" with { type: "json" };
import hubsUk from "@/data/i18n/hubs/uk.json" with { type: "json" };

export { getLocalizedToolSlugs, getToolTranslation, hasNativeToolTranslation, toolTranslationUpdatedAt };

const DICTIONARIES: Record<SupportedLocale, Dictionary> = {
  en: dictEn as Dictionary,
  zh: dictZh as Dictionary,
  ja: dictJa as Dictionary,
  ko: dictKo as Dictionary,
  de: dictDe as Dictionary,
  fr: dictFr as Dictionary,
  es: dictEs as Dictionary,
  pt: dictPt as Dictionary,
  "zh-Hant": dictZhHant as Dictionary,
  it: dictIt as Dictionary,
  ar: dictAr as Dictionary,
  hi: dictHi as Dictionary,
  nl: dictNl as Dictionary,
  pl: dictPl as Dictionary,
  sv: dictSv as Dictionary,
  tr: dictTr as Dictionary,
  vi: dictVi as Dictionary,
  id: dictId as Dictionary,
  th: dictTh as Dictionary,
  ms: dictMs as Dictionary,
  ru: dictRu as Dictionary,
  uk: dictUk as Dictionary,
};

const HUB_TRANSLATIONS: Record<LocalizedLocale, Record<string, HubTranslation>> = {
  zh: hubsZh as Record<string, HubTranslation>,
  ja: hubsJa as Record<string, HubTranslation>,
  ko: hubsKo as Record<string, HubTranslation>,
  de: hubsDe as Record<string, HubTranslation>,
  fr: hubsFr as Record<string, HubTranslation>,
  es: hubsEs as Record<string, HubTranslation>,
  pt: hubsPt as Record<string, HubTranslation>,
  "zh-Hant": hubsZhHant as Record<string, HubTranslation>,
  it: hubsIt as Record<string, HubTranslation>,
  ar: hubsAr as Record<string, HubTranslation>,
  hi: hubsHi as Record<string, HubTranslation>,
  nl: hubsNl as Record<string, HubTranslation>,
  pl: hubsPl as Record<string, HubTranslation>,
  sv: hubsSv as Record<string, HubTranslation>,
  tr: hubsTr as Record<string, HubTranslation>,
  vi: hubsVi as Record<string, HubTranslation>,
  id: hubsId as Record<string, HubTranslation>,
  th: hubsTh as Record<string, HubTranslation>,
  ms: hubsMs as Record<string, HubTranslation>,
  ru: hubsRu as Record<string, HubTranslation>,
  uk: hubsUk as Record<string, HubTranslation>,
};

for (const [locale, dict] of Object.entries(DICTIONARIES) as Array<[SupportedLocale, Dictionary]>) {
  registerLocaleLabels(locale, {
    fields: dict.fields,
    values: dict.values,
    ui: dict.ui,
  });
}

export function getDictionary(locale: SupportedLocale): Dictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES.en;
}

export function getClientI18n(locale: SupportedLocale): ClientI18nPayload {
  const dict = getDictionary(locale);
  return {
    fields: dict.fields,
    values: dict.values,
    ui: {
      notVerified: dict.ui.notVerified,
      verified: dict.ui.verified,
      yes: dict.ui.yes,
      no: dict.ui.no,
      tools: dict.ui.tools,
      officialSite: dict.ui.officialSite,
      filters: dict.ui.filters,
      clear: dict.ui.clear,
      search: dict.ui.search,
      skipToContent: dict.ui.skipToContent,
      openMenu: dict.ui.openMenu,
      menu: dict.ui.menu,
      language: dict.ui.language,
      allLanguages: dict.ui.allLanguages,
      directoryTagline: dict.ui.directoryTagline,
      copy: dict.ui.copy,
      copied: dict.ui.copied,
    },
    nav: dict.nav,
    search: dict.search,
    toolsIndex: {
      searchPlaceholder: dict.toolsIndex.searchPlaceholder,
      searchButton: dict.toolsIndex.searchButton,
      clearFilters: dict.toolsIndex.clearFilters,
      sortEvidence: dict.toolsIndex.sortEvidence,
      sortRecent: dict.toolsIndex.sortRecent,
      sortName: dict.toolsIndex.sortName,
      grid: dict.toolsIndex.grid,
      table: dict.toolsIndex.table,
      showMore: dict.toolsIndex.showMore,
      noMatchesFilters: dict.toolsIndex.noMatchesFilters,
      noMatchesQuery: dict.toolsIndex.noMatchesQuery,
      noMatches: dict.toolsIndex.noMatches,
      facetsFootnote: dict.toolsIndex.facetsFootnote,
      railBadge: dict.toolsIndex.railBadge,
      railTitle: dict.toolsIndex.railTitle,
      railBody: dict.toolsIndex.railBody,
      railCta: dict.toolsIndex.railCta,
    },
    tool: {
      freeTier: dict.tool.freeTier,
      freeTierUnverified: dict.tool.freeTierUnverified,
      openSourceNo: dict.tool.openSourceNo,
      officialPreview: dict.tool.officialPreview,
      receiptsCount: dict.tool.receiptsCount,
    },
    compare: {
      customEyebrow: dict.compare.customEyebrow,
      customTitle: dict.compare.customTitle,
      swap: dict.compare.swap,
      openFullCompare: dict.compare.openFullCompare,
      attributeCol: dict.compare.attributeCol,
      linksCol: dict.compare.linksCol,
      fullProfile: dict.compare.fullProfile,
    },
    submit: {
      formTitle: dict.submit.formTitle,
      formDesc: dict.submit.formDesc,
    },
  };
}

export function getLocalizedHub(hub: Hub, locale: SupportedLocale): HubTranslation {
  if (locale === "en") {
    return {
      title: hub.title,
      keyword: hub.keyword,
      intro: hub.intro,
      faq: hub.faq.map((item) => ({ q: item.q, a: item.a })),
    };
  }
  const overlay = HUB_TRANSLATIONS[locale]?.[hub.slug];
  if (overlay) return overlay;
  if (locale === "zh") {
    return {
      title: hub.titleZh,
      keyword: hub.keywordZh,
      intro: hub.introZh,
      faq: hub.faq.map((item) => ({ q: item.qZh, a: item.aZh })),
    };
  }
  return {
    title: hub.title,
    keyword: hub.keyword,
    intro: hub.intro,
    faq: hub.faq.map((item) => ({ q: item.q, a: item.a })),
  };
}

export function formatTemplate(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key) => {
    const val = vars[key];
    return val === undefined ? match : String(val);
  });
}
