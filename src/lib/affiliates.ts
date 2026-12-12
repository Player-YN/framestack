import affiliatesJson from "@/data/affiliates.json" with { type: "json" };

export interface AffiliateEntry {
  url: string;
  pricingUrl?: string;
  network: string;
  promoCode?: string;
  active: boolean;
}

const affiliateMap = affiliatesJson as Record<string, AffiliateEntry>;

function validHttps(raw: string | undefined): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" ? parsed.toString() : null;
  } catch {
    return null;
  }
}

export function getActiveAffiliate(slug: string): AffiliateEntry | null {
  const entry = affiliateMap[slug];
  if (!entry || !entry.active) return null;
  if (!validHttps(entry.url)) return null;
  return entry;
}

export function isAffiliateTool(slug: string): boolean {
  return Boolean(getActiveAffiliate(slug));
}

export interface OutboundTarget {
  href: string;
  rel: string;
  isAffiliate: boolean;
  promoCode?: string;
}

/**
 * Affiliate-enabled tools route through `/go/[slug]` with `rel="sponsored noopener"`.
 * Basic unboosted free listings marked `freeNofollow: true` use `rel="nofollow ugc noopener"`.
 * Editorial benchmark tools link directly to the vendor URL with `rel="noopener"`
 * (preserving referrer attribution so vendors see framestack.tools in their analytics).
 */
export function outboundLink(
  tool: { slug: string; url: string; pricingUrl?: string | null; freeNofollow?: boolean },
  target: "site" | "pricing" = "site",
  src = "tool",
): OutboundTarget {
  const active = getActiveAffiliate(tool.slug);
  if (active) {
    const params = new URLSearchParams({ src });
    if (target === "pricing") params.set("target", "pricing");
    return {
      href: `/go/${encodeURIComponent(tool.slug)}?${params.toString()}`,
      rel: "sponsored noopener",
      isAffiliate: true,
      promoCode: active.promoCode?.trim() || undefined,
    };
  }
  const direct = target === "pricing" && tool.pricingUrl ? tool.pricingUrl : tool.url;
  return {
    href: direct,
    rel: tool.freeNofollow ? "nofollow ugc noopener" : "noopener",
    isAffiliate: false,
  };
}

/** Resolve final destination URL for `/go/[slug]` against the canonical tool allowlist. */
export function resolveGoDestination(
  tool: { slug: string; url: string; pricingUrl?: string | null },
  target: "site" | "pricing",
): { destination: string; isAffiliate: boolean } {
  const active = getActiveAffiliate(tool.slug);
  if (active) {
    const chosen = target === "pricing" ? validHttps(active.pricingUrl) ?? validHttps(active.url) : validHttps(active.url);
    if (chosen) return { destination: chosen, isAffiliate: true };
  }
  const raw = target === "pricing" && tool.pricingUrl ? tool.pricingUrl : tool.url;
  const parsed = new URL(raw);
  if (!parsed.searchParams.has("utm_source")) {
    parsed.searchParams.set("utm_source", "framestack");
    parsed.searchParams.set("utm_medium", "directory");
  }
  return { destination: parsed.toString(), isAffiliate: false };
}
