/** Inbox already published on /contact. Inquiry only — this never opens checkout. */
export const AGENT_INQUIRY_EMAIL = "contact@framestack.tools";

export type AgentInquiryPlan = {
  id: string;
  name: string;
  nameZh: string;
};

export function agentAccessInquiry(plan: AgentInquiryPlan, locale: "en" | "zh") {
  const tier = locale === "zh" ? plan.nameZh : plan.name;
  const label = locale === "zh" ? "咨询此方案" : "Request this plan";
  const subject = locale === "zh" ? `FrameStack Agent 访问咨询：${tier}` : `FrameStack agent access inquiry: ${tier}`;
  const body = locale === "zh"
    ? [`站点：FrameStack`, `方案：${tier}`, `邮箱：`, "", "支付尚未开放。这是咨询，不是结账。"].join("\n")
    : [`Site: FrameStack`, `Plan: ${tier}`, `Email:`, "", "Payment is not open. This message is an inquiry, not a checkout."].join("\n");
  const params = new URLSearchParams({ subject, body });
  return {
    href: `mailto:${AGENT_INQUIRY_EMAIL}?${params.toString()}`,
    label,
    accessibleName: locale === "zh" ? `${label}：${tier}` : `${label}: ${tier}`,
  };
}
