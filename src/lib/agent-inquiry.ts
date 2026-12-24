import type { Locale } from "@/lib/types";

/** Inbox already published on /contact. Inquiry fallback when a Stripe Payment Link is not configured. */
export const AGENT_INQUIRY_EMAIL = "contact@framestack.tools";

export type AgentInquiryPlan = {
  id: string;
  name: string;
  nameZh: string;
};

export function agentAccessInquiry(plan: AgentInquiryPlan, locale: Locale) {
  const tier = locale === "zh" ? plan.nameZh : plan.name;
  const label = locale === "zh" ? "咨询获取此版本" : "Request this pack";
  const subject =
    locale === "zh" ? `FrameStack 数据集与本地 MCP 咨询：${tier}` : `FrameStack Pro Dataset & Local MCP inquiry: ${tier}`;
  const body =
    locale === "zh"
      ? [`站点：FrameStack`, `方案：${tier}`, `邮箱：`, "", "这是咨询，不是结账。"].join("\n")
      : [`Site: FrameStack`, `Plan: ${tier}`, `Email:`, "", "This message is an inquiry, not a checkout."].join("\n");
  return {
    href: `mailto:${AGENT_INQUIRY_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
    label,
    accessibleName: locale === "zh" ? `${label}：${tier}` : `${label}: ${tier}`,
  };
}
