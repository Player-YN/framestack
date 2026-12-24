import sponsorsJson from "@/data/sponsors.json";
import { tools } from "@/lib/catalog";
import type { Tool } from "@/lib/types";

/**
 * Sponsored placements live in src/data/sponsors.json (empty by default).
 * Entry shape: {
 *   "slot": "ribbon" | "carousel" | "carousel-1" | "carousel-2"
 *         | "featured-1" | "featured-2" | "trending-2" | "trending-3"
 *         | "category:<hub-slug>" | "alternatives:<hub-slug>",
 *   "name": string,
 *   "url": "https://…",
 *   "tagline": string,
 *   "taglineZh"?: string,
 *   "promoCode"?: string,
 *   "toolSlug"?: string,
 *   "logoUrl"?: string,
 *   "ctaLabel"?: string,
 *   "ctaLabelZh"?: string,
 *   "start": "YYYY-MM-DD",
 *   "end": "YYYY-MM-DD"
 * }
 * Empty or expired slots fall back to organic tools — never an empty ad box.
 * Sponsorship is display-only: it is never written into tool data, MCP or API output.
 */
export type SponsorSlot =
  | "ribbon"
  | "carousel"
  | "carousel-1"
  | "carousel-2"
  | "featured-1"
  | "featured-2"
  | "trending-2"
  | "trending-3"
  | `category:${string}`
  | `alternatives:${string}`;

export interface Sponsor {
  slot: SponsorSlot;
  name: string;
  url: string;
  tagline: string;
  taglineZh?: string;
  promoCode?: string;
  toolSlug?: string;
  logoUrl?: string;
  ctaLabel?: string;
  ctaLabelZh?: string;
  start: string;
  end: string;
}

export type Entry = { kind: "organic"; tool: Tool } | { kind: "sponsored"; sponsor: Sponsor };

export const CAROUSEL_SIZE = 4;
export const TRENDING_SIZE = 7;
/** First-screen paid share cap: (1 carousel + 2 trending) / (4 + 7) ≈ 27% ≤ 30%. */
export const MAX_PAID_SHARE = 0.3;

const STATIC_SLOTS = new Set<string>([
  "ribbon",
  "carousel",
  "carousel-1",
  "carousel-2",
  "featured-1",
  "featured-2",
  "trending-2",
  "trending-3",
]);

function validSlot(slot: string): boolean {
  return (
    STATIC_SLOTS.has(slot) ||
    /^category:[a-z0-9-]+$/.test(slot) ||
    /^alternatives:[a-z0-9-]+$/.test(slot)
  );
}

function valid(s: Sponsor, today: string): boolean {
  return (
    validSlot(s.slot) &&
    /^https:\/\//.test(s.url) &&
    Boolean(s.name && s.tagline) &&
    s.start <= today &&
    today <= s.end
  );
}

export function activeSponsors(now = new Date()): Sponsor[] {
  const today = now.toISOString().slice(0, 10);
  return (sponsorsJson as unknown as Sponsor[]).filter((s) => valid(s, today));
}

export function activeRibbonSponsor(now = new Date()): Sponsor | undefined {
  return activeSponsors(now).find((s) => s.slot === "ribbon");
}

/** Active hero carousel paid slides, locked strictly in slot order (carousel-1, carousel-2, carousel). */
export function activeCarouselSponsors(now = new Date()): Sponsor[] {
  const active = activeSponsors(now);
  const order: SponsorSlot[] = ["carousel-1", "carousel-2", "carousel"];
  const picked: Sponsor[] = [];
  const seen = new Set<string>();
  for (const slot of order) {
    for (const s of active) {
      if (s.slot !== slot) continue;
      const key = `${s.name.toLowerCase()}|${s.url}`;
      if (seen.has(key)) continue;
      seen.add(key);
      picked.push(s);
    }
  }
  return picked.slice(0, 2);
}

/** Active site-wide featured sponsors (max 2 site-wide). */
export function activeFeaturedSponsors(now = new Date()): Sponsor[] {
  const active = activeSponsors(now);
  const order: SponsorSlot[] = ["featured-1", "featured-2", "carousel-1", "carousel-2", "carousel"];
  const picked: Sponsor[] = [];
  const seen = new Set<string>();
  for (const slot of order) {
    for (const s of active) {
      if (s.slot !== slot) continue;
      const key = `${s.name.toLowerCase()}|${s.url}`;
      if (seen.has(key)) continue;
      seen.add(key);
      picked.push(s);
    }
  }
  return picked.slice(0, 2);
}

export function activeCategorySponsor(hubSlug: string, now = new Date()): Sponsor | undefined {
  return activeSponsors(now).find((s) => s.slot === `category:${hubSlug}`);
}

/**
 * Resolve a hub-matched sponsor for `/alternatives/[tool]`, `/compare/[pair]`, or `/tools/[slug]`.
 * Priority: `alternatives:<hub>` -> `category:<hub>` -> site-wide featured sponsor.
 * Never shows a sponsor promoting the exact tool(s) already being inspected.
 */
export function activeAlternativesSponsor(
  hubSlug?: string,
  excludeSlugs: string | readonly string[] = [],
  now = new Date(),
): Sponsor | undefined {
  const excluded = new Set(
    (typeof excludeSlugs === "string" ? [excludeSlugs] : excludeSlugs).map((s) => s.toLowerCase()),
  );
  const eligible = (s: Sponsor) => !s.toolSlug || !excluded.has(s.toolSlug.toLowerCase());
  const active = activeSponsors(now);

  if (hubSlug) {
    const directAlt = active.find((s) => s.slot === `alternatives:${hubSlug}` && eligible(s));
    if (directAlt) return directAlt;
    const directCat = active.find((s) => s.slot === `category:${hubSlug}` && eligible(s));
    if (directCat) return directCat;
  }

  return activeFeaturedSponsors(now).find(eligible);
}

/** True when any active paid placement represents this tool slug (used to suppress rival ads/sponsors). */
export function isSponsoredToolSlug(slug: string, now = new Date()): boolean {
  const norm = slug.toLowerCase();
  return activeSponsors(now).some((s) => s.toolSlug?.toLowerCase() === norm);
}

export interface SlotAvailabilityInfo {
  available: boolean;
  bookedCount: number;
  capacity: number;
  nextOpen?: string;
}

export function slotAvailability(
  slotKind: "featured" | "category" | "homepage" | "takeover" | "ribbon" | "carousel" | "quarterly",
  nowOrHub: Date | string = new Date(),
  maybeNow?: Date,
): SlotAvailabilityInfo {
  const hubSlug = typeof nowOrHub === "string" ? nowOrHub : undefined;
  const now = nowOrHub instanceof Date ? nowOrHub : (maybeNow ?? new Date());
  const active = activeSponsors(now);

  if (slotKind === "category") {
    if (hubSlug) {
      const catBooked = active.filter((s) => s.slot === `category:${hubSlug}`);
      if (catBooked.length === 0) return { available: true, bookedCount: 0, capacity: 1 };
      return {
        available: false,
        bookedCount: catBooked.length,
        capacity: 1,
        nextOpen: catBooked.map((s) => s.end).sort()[0],
      };
    }
    const allCat = active.filter((s) => s.slot.startsWith("category:"));
    return { available: true, bookedCount: allCat.length, capacity: 12 };
  }

  if (slotKind === "ribbon") {
    const ribbonBooked = active.filter((s) => s.slot === "ribbon");
    if (ribbonBooked.length === 0) return { available: true, bookedCount: 0, capacity: 1 };
    return {
      available: false,
      bookedCount: ribbonBooked.length,
      capacity: 1,
      nextOpen: ribbonBooked.map((s) => s.end).sort()[0],
    };
  }

  const featuredBooked = activeFeaturedSponsors(now);
  if (slotKind === "takeover") {
    const ribbonBooked = active.filter((s) => s.slot === "ribbon");
    const combined = [...featuredBooked, ...ribbonBooked];
    if (combined.length === 0) return { available: true, bookedCount: 0, capacity: 1 };
    return {
      available: false,
      bookedCount: combined.length,
      capacity: 1,
      nextOpen: combined.map((s) => s.end).sort()[0],
    };
  }

  // featured / homepage / carousel / quarterly share the strict max-2 sitewide cap.
  if (featuredBooked.length < 2) {
    return { available: true, bookedCount: featuredBooked.length, capacity: 2 };
  }
  const earliestEnd = featuredBooked.map((s) => s.end).sort()[0];
  return { available: false, bookedCount: featuredBooked.length, capacity: 2, nextOpen: earliestEnd };
}

function pick(slot: SponsorSlot, list: Sponsor[]) {
  return list.find((s) => s.slot === slot);
}

export function firstScreen(now = new Date()): { carousel: Entry[]; trending: Entry[] } {
  const active = activeSponsors(now);
  const organic = tools.slice();
  const featuredSponsor = activeFeaturedSponsors(now)[0];
  const t2 = pick("trending-2", active);
  const t3 = pick("trending-3", active);
  // Featured row: editorial picks (top tools with demos first); sponsor inserted at index 1 if booked.
  const featured = organic.filter((t) => t.demo).concat(organic.filter((t) => !t.demo));
  const carousel: Entry[] = featured
    .slice(0, featuredSponsor ? CAROUSEL_SIZE - 1 : CAROUSEL_SIZE)
    .map((tool) => ({ kind: "organic", tool }));
  if (featuredSponsor) carousel.splice(1, 0, { kind: "sponsored", sponsor: featuredSponsor });
  // Trending: organic score order; positions #2/#3 replaced only when booked. #1 is never for sale.
  const rest = organic.slice();
  const trending: Entry[] = [];
  for (let i = 0; i < TRENDING_SIZE; i++) {
    const s = i === 1 ? t2 : i === 2 ? t3 : undefined;
    if (s) trending.push({ kind: "sponsored", sponsor: s });
    else {
      const tool = rest.shift();
      if (tool) trending.push({ kind: "organic", tool });
    }
  }
  const total = carousel.length + trending.length;
  const paid = [...carousel, ...trending].filter((e) => e.kind === "sponsored").length;
  if (total && paid / total > MAX_PAID_SHARE) throw new Error("Sponsored share exceeds 30% of the first screen");
  return { carousel, trending };
}
