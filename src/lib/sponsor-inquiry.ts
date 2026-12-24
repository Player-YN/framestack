import type { Locale } from "@/lib/types";

/** Inbox already published on /contact. Inquiry only — never opens checkout directly. */
export const SPONSOR_INQUIRY_EMAIL = "contact@framestack.tools";
export const SPONSOR_SITE_NAME = "FrameStack";
export const SPONSOR_OFFER_VIEW = "sponsor_offer_view";
export const SPONSOR_INQUIRY_CLICK = "sponsor_inquiry_click";

export type SponsorInquiryPlan = {
  id: string;
  slot?: string;
  name: string;
  nameZh: string;
  interval: "30-day" | "90-day" | "year" | "week" | "month" | null;
};

export const sponsorInquiryTerms = {
  en: [
    "This inquiry does not guarantee traffic or ranking.",
    "Fixed 30-day passes do not auto-renew; inquiries do not take payment.",
    "A refund for days a placement is not shown applies only after a payment exists.",
  ],
  zh: [
    "此咨询不保证流量或排名。",
    "30 天固定档期不会自动续费；咨询不会收款。",
    "未展示天数的退款仅在实际收款之后适用。",
  ],
} as const;

export function getSponsorInquiryTerms(locale: Locale): readonly string[] {
  return locale === "zh" ? sponsorInquiryTerms.zh : sponsorInquiryTerms.en;
}

function tierLabel(plan: SponsorInquiryPlan, locale: Locale) {
  return locale === "zh" ? plan.nameZh : plan.name;
}

function periodLabel(plan: SponsorInquiryPlan, locale: Locale) {
  if (plan.interval === "30-day") return locale === "zh" ? "30 天（一次性）" : "30 days (one-time)";
  if (plan.interval === "90-day") return locale === "zh" ? "90 天（一次性）" : "90 days (one-time)";
  if (plan.interval === "year") return locale === "zh" ? "年（一次性）" : "year (one-time)";
  if (plan.interval === "week") return locale === "zh" ? "周" : "week";
  if (plan.interval === "month") return locale === "zh" ? "月" : "month";
  return locale === "zh" ? "一次性" : "one-time";
}

export function sponsorInquiryCta(plan: SponsorInquiryPlan, locale: Locale) {
  const tier = tierLabel(plan, locale);
  const period = periodLabel(plan, locale);
  const label = locale === "zh" ? "预约此档期 / 发邮件咨询" : "Inquire about this slot";
  const subject = locale === "zh" ? `${SPONSOR_SITE_NAME} 赞助咨询：${tier}` : `${SPONSOR_SITE_NAME} sponsor inquiry: ${tier}`;
  const body =
    locale === "zh"
      ? [
          `站点：${SPONSOR_SITE_NAME}`,
          `版位/档位：${tier}`,
          `周期：${period}`,
          "产品 URL：",
          "目标上线日期：",
          "",
          "这是档期咨询，不是结账。",
        ].join("\n")
      : [
          `Site: ${SPONSOR_SITE_NAME}`,
          `Slot / tier: ${tier}`,
          `Period: ${period}`,
          "Product URL:",
          "Preferred start date:",
          "",
          "This message is an inquiry, not a checkout.",
        ].join("\n");
  return {
    href: `mailto:${SPONSOR_INQUIRY_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
    label,
    accessibleName: locale === "zh" ? `${label}：${tier}` : `${label}: ${tier}`,
  };
}

export function sponsorOfferAnalytics(plan: SponsorInquiryPlan) {
  return {
    site: SPONSOR_SITE_NAME,
    slot: plan.slot ?? plan.id,
    tier: plan.id,
    period: plan.interval ?? "one-time",
  };
}
