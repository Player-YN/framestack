import { siteConfig } from "@/config/site";
import { vl } from "@/lib/labels";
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

export interface ItemListEntry {
  name: string;
  url: string;
  description?: string;
}

function toAbsoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const normalized = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return normalized === "/" ? siteConfig.url : `${siteConfig.url}${normalized}`;
}

export function itemListSchema(
  name: string,
  path: string,
  entries: Array<{ name: string; path: string; description?: string }>,
): Record<string, unknown>;
export function itemListSchema(
  items: ItemListEntry[],
  name?: string,
): Record<string, unknown>;
export function itemListSchema(
  nameOrItems: string | ItemListEntry[],
  pathOrName?: string,
  entries?: Array<{ name: string; path: string; description?: string }>,
): Record<string, unknown> {
  if (Array.isArray(nameOrItems)) {
    const listName = pathOrName;
    return {
      "@context": "https://schema.org",
      "@type": "ItemList",
      ...(listName ? { name: listName } : {}),
      numberOfItems: nameOrItems.length,
      itemListElement: nameOrItems.map((entry, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: entry.name,
        url: toAbsoluteUrl(entry.url),
        ...(entry.description ? { description: entry.description } : {}),
      })),
    };
  }

  const resolvedEntries = entries ?? [];
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: nameOrItems,
    ...(pathOrName ? { url: toAbsoluteUrl(pathOrName) } : {}),
    numberOfItems: resolvedEntries.length,
    itemListElement: resolvedEntries.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: entry.name,
      url: toAbsoluteUrl(entry.path),
      ...(entry.description ? { description: entry.description } : {}),
    })),
  };
}

export { faqPageLd as faqSchema } from "@/lib/page-faq";

const HOSTING_OS_MAP: Record<string, string> = {
  cloud: "Web",
  "local-desktop": "Desktop (Local)",
  desktop: "Desktop",
  "open-source-self-host": "Self-hosted",
  "self-host": "Self-hosted",
  embedded: "Embedded SDK",
  plugin: "NLE Plugin Host",
};

function deriveOperatingSystem(hosting: string[]): string | undefined {
  if (!hosting.length) return undefined;
  const mapped: string[] = [];
  for (const h of hosting) {
    const label = HOSTING_OS_MAP[h];
    if (label && !mapped.includes(label)) mapped.push(label);
  }
  return mapped.length ? mapped.join(", ") : undefined;
}

function deriveFeatureList(tool: Tool): string[] | undefined {
  const seen = new Set<string>();
  const features: string[] = [];
  const push = (label: string) => {
    const clean = label.trim();
    if (!clean || seen.has(clean)) return;
    seen.add(clean);
    features.push(clean);
  };

  for (const cs of tool.controlSurface) push(vl(cs, "en"));
  for (const op of tool.editOps) push(vl(op, "en"));
  for (const exp of tool.exports) push(`Export: ${vl(exp, "en").replace(/^→\s*/, "")}`);

  return features.length ? features : undefined;
}

export function softwareSchema(tool: Tool, description: string) {
  const operatingSystem = deriveOperatingSystem(tool.hosting);
  const featureList = deriveFeatureList(tool);
  const offers =
    tool.freeTier === true
      ? {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
          ...(tool.pricingUrl ? { url: tool.pricingUrl } : {}),
        }
      : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: tool.name,
    applicationCategory: "MultimediaApplication",
    ...(operatingSystem ? { operatingSystem } : {}),
    description,
    url: tool.url,
    dateModified: tool.verified_at,
    isAccessibleForFree: tool.openSource || tool.freeTier === true || undefined,
    ...(featureList ? { featureList } : {}),
    ...(offers ? { offers } : {}),
    license: tool.license ?? undefined,
  };
}
