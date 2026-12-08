function publicSiteUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || "https://framestack.tools").replace(/\/$/, "");
  if (/localhost|127\.0\.0\.1/i.test(raw)) return "https://framestack.tools";
  return raw || "https://framestack.tools";
}

export const siteConfig = {
  name: "FrameStack",
  tagline: "AI agent video editing tools, verified.",
  description:
    "A directory of AI agent video editing tools: chat editors, MCP servers for Premiere and Resolve, editing APIs, auto rough-cut and captions. Every attribute links to evidence on the vendor's own page; unconfirmed fields stay blank.",
  descriptionZh:
    "AI Agent 视频剪辑工具目录：对话式剪辑、Premiere/达芬奇 MCP、剪辑 API、自动粗剪与字幕。每项属性均有官网证据，未确认的字段留空。",
  url: publicSiteUrl(),
  locale: "en_US",
  verifiedOn: "2026-11-04",
  template: "Started from the MIT nextjs-directory-boilerplate (copyright 2024 huntsyea).",
  operator: {
    name: "ExGrowth LLC",
    legalName: "ExGrowth LLC",
    jurisdiction: "Wyoming Limited Liability Company, USA",
    governingLaw: "State of Wyoming, United States",
    url: "https://exgrowth.tech",
    email: "contact@framestack.tools",
    address: {
      streetAddress: "447 Broadway, 2nd Floor 3595",
      addressLocality: "New York",
      addressRegion: "NY",
      postalCode: "10013",
      addressCountry: "US",
      formatted: "447 Broadway, 2nd Floor 3595, New York, NY 10013, United States",
    },
  },
};
