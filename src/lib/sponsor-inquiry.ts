/** Inbox already published on /contact. Inquiry only — this never opens checkout. */
export const SPONSOR_INQUIRY_EMAIL = "contact@framestack.tools";
export const SPONSOR_SITE_NAME = "FrameStack";
export const SPONSOR_OFFER_VIEW = "sponsor_offer_view";
export const SPONSOR_INQUIRY_CLICK = "sponsor_inquiry_click";

export type SponsorInquiryPlan = {
  id: string;
  slot: string;
  name: string;
  nameZh: string;
  interval: "week" | "month" | null;
};

export const sponsorInquiryTerms = {
  en: [
    "This inquiry does not guarantee traffic or ranking.",
    "This inquiry does not auto-renew and does not take payment.",
    "A refund for days a placement is not shown applies only after a payment exists.",
  ],
  zh: [
    "此咨询不保证流量或排名。",
    "此咨询不会自动续费，也不会收款。",
    "未展示天数的退款仅在实际收款之后适用。",
  ],
} as const;

function tierLabel(plan: SponsorInquiryPlan, locale: "en" | "zh") {
  return locale === "zh" ? plan.nameZh : plan.name;
}

function periodLabel(plan: SponsorInquiryPlan, locale: "en" | "zh") {
  if (plan.interval === "week") return locale === "zh" ? "周" : "week";
  if (plan.interval === "month") return locale === "zh" ? "月" : "month";
  return locale === "zh" ? "未指定" : "unspecified";
}

export function sponsorInquiryCta(plan: SponsorInquiryPlan, locale: "en" | "zh") {
  const tier = tierLabel(plan, locale);
  const period = periodLabel(plan, locale);
  const label = locale === "zh" ? "了解赞助（暂未开放支付）" : "Inquire about this slot";
  const subject = locale === "zh" ? `${SPONSOR_SITE_NAME} 赞助咨询：${tier}` : `${SPONSOR_SITE_NAME} sponsor inquiry: ${tier}`;
  const body = locale === "zh"
    ? [
        `站点：${SPONSOR_SITE_NAME}`,
        `版位/档位：${tier}`,
        `周期：${period}`,
        "产品 URL：",
        "",
        "支付尚未开放。这是咨询，不是结账。",
      ].join("\n")
    : [
        `Site: ${SPONSOR_SITE_NAME}`,
        `Slot / tier: ${tier}`,
        `Period: ${period}`,
        "Product URL:",
        "",
        "Payment is not open. This message is an inquiry, not a checkout.",
      ].join("\n");
  const params = new URLSearchParams({ subject, body });
  return {
    href: `mailto:${SPONSOR_INQUIRY_EMAIL}?${params.toString()}`,
    label,
    accessibleName: locale === "zh" ? `${label}：${tier}` : `${label}: ${tier}`,
  };
}

export function sponsorOfferAnalytics(plan: SponsorInquiryPlan) {
  return {
    site: SPONSOR_SITE_NAME,
    slot: plan.slot,
    tier: plan.id,
    period: plan.interval ?? "unspecified",
  };
}
