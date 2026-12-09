import { siteConfig } from "@/config/site";
import type { Tool } from "@/lib/types";

export function JsonLd({ data }: { data: object | object[] }) {
  const blocks = Array.isArray(data) ? data : [data];
  return (
    <>
      {blocks.map((block, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(block).replace(/</g, "\\u003c") }}
        />
      ))}
    </>
  );
}

export function organizationSchema() {
  const { operator } = siteConfig;
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${operator.url}/#organization`,
    name: operator.name,
    legalName: operator.legalName,
    url: operator.url,
    email: operator.email,
    logo: `${siteConfig.url}/logo.svg`,
    address: {
      "@type": "PostalAddress",
      streetAddress: operator.address.streetAddress,
      addressLocality: operator.address.addressLocality,
      addressRegion: operator.address.addressRegion,
      postalCode: operator.address.postalCode,
      addressCountry: operator.address.addressCountry,
    },
    brand: {
      "@type": "Brand",
      name: siteConfig.name,
      alternateName: ["FrameStack Tools", "framestack.tools"],
      url: siteConfig.url,
      description: siteConfig.description,
      logo: `${siteConfig.url}/logo.svg`,
    },
    disambiguatingDescription:
      "ExGrowth LLC operates FrameStack (framestack.tools), an evidence-backed directory of AI agent video editing tools, MCP servers, editing APIs, and NLE plugins.",
  };
}

export function websiteSchema() {
  const { operator } = siteConfig;
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteConfig.url}/#website`,
    name: siteConfig.name,
    alternateName: ["FrameStack Tools", "framestack.tools"],
    url: `${siteConfig.url}/`,
    description: siteConfig.description,
    disambiguatingDescription:
      "Independent evidence-backed directory of AI agent video editing tools, MCP servers, editing APIs, and NLE plugins (not associated with framestack.co).",
    publisher: {
      "@type": "Organization",
      "@id": `${operator.url}/#organization`,
      name: operator.name,
      legalName: operator.legalName,
      url: operator.url,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${siteConfig.url}/tools?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  };
}

export function breadcrumbSchema(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, item: `${siteConfig.url}${item.path}` })),
  };
}

export function itemListSchema(name: string, path: string, entries: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    url: `${siteConfig.url}${path}`,
    numberOfItems: entries.length,
    itemListElement: entries.map((entry, index) => ({ "@type": "ListItem", position: index + 1, name: entry.name, url: `${siteConfig.url}${entry.path}` })),
  };
}

export { faqPageLd as faqSchema } from "@/lib/page-faq";

export function softwareSchema(tool: Tool, description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: tool.name,
    applicationCategory: "MultimediaApplication",
    operatingSystem: tool.hosting.includes("cloud") ? "Web" : undefined,
    description,
    url: tool.url,
    dateModified: tool.verified_at,
    isAccessibleForFree: tool.openSource || tool.freeTier === true || undefined,
    license: tool.license ?? undefined,
  };
}
