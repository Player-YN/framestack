import type { SupportedLocale } from "@/i18n/config";

export type Locale = SupportedLocale;

export interface Demo {
  type: "youtube" | "vimeo" | "og-image" | "screenshot" | string;
  url: string;
  source: string;
  license: string;
}

export interface OfficialResourceLink {
  label: string;
  labelZh: string;
  url: string;
  region: "global" | "china" | "both";
  kind: "guide" | "plugin" | "package";
  detail: string;
  detailZh: string;
  command?: string;
  badgeLabel?: string;
  badgeLabelZh?: string;
}

export interface OfficialResources {
  noticeTitle?: string;
  noticeTitleZh?: string;
  regionalNotice: string;
  regionalNoticeZh: string;
  globalEndpoint?: string;
  chinaEndpoint?: string;
  links: OfficialResourceLink[];
}

export interface Tool {
  slug: string;
  name: string;
  url: string;
  pricingUrl: string | null;
  summary: string;
  summaryZh?: string | null;
  categories: string[];
  controlSurface: string[];
  autonomy: string | null;
  editOps: string[];
  inputs: string[];
  exports: string[];
  hosting: string[];
  pricingModel: string[];
  freeTier: boolean | null;
  apiPricing: string | null;
  openSource: boolean;
  license: string | null;
  demo: Demo | null;
  evidence: Record<string, string>;
  agent_features_since: string | null;
  agent_features_source: string | null;
  verified_at: string;
  note?: string | null;
  officialResources?: OfficialResources | null;
  existingInCatalog?: boolean;
  freeNofollow?: boolean;
  paidTier?: string;
  adFree?: boolean;
}

export interface HubFaq {
  q: string;
  a: string;
  qZh: string;
  aZh: string;
}

export interface Hub {
  slug: string;
  title: string;
  titleZh: string;
  keyword: string;
  keywordZh: string;
  intro: string;
  introZh: string;
  faq: HubFaq[];
}

export interface ComparePair {
  a: string;
  b: string;
}
