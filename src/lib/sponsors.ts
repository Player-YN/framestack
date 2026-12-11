import sponsorsJson from "@/data/sponsors.json";
import { tools } from "@/lib/catalog";
import type { Tool } from "@/lib/types";

/**
 * Sponsored placements live in src/data/sponsors.json (empty by default).
 * Entry shape: { "slot": "carousel" | "trending-2" | "trending-3" | "category:<hub-slug>",
 *   "name": string, "url": "https://…", "tagline": string, "taglineZh"?: string,
 *   "start": "YYYY-MM-DD", "end": "YYYY-MM-DD" }
 * Empty or expired slots fall back to organic tools — never an empty ad box.
 * Sponsorship is display-only: it is never written into tool data, MCP or API output.
 */
export type SponsorSlot = "carousel" | "trending-2" | "trending-3" | `category:${string}`;
export interface Sponsor {
  slot: SponsorSlot;
  name: string;
  url: string;
  tagline: string;
  taglineZh?: string;
  start: string;
  end: string;
}
export type Entry = { kind: "organic"; tool: Tool } | { kind: "sponsored"; sponsor: Sponsor };

export const CAROUSEL_SIZE = 4;
export const TRENDING_SIZE = 7;
/** First-screen paid share cap: (1 carousel + 2 trending) / (4 + 7) ≈ 27% ≤ 30%. */
export const MAX_PAID_SHARE = 0.3;

function validSlot(slot: string): boolean {
  return slot === "carousel" || slot === "trending-2" || slot === "trending-3" || /^category:[a-z0-9-]+$/.test(slot);
}

function valid(s: Sponsor, today: string): boolean {
  return validSlot(s.slot) && /^https:\/\//.test(s.url) && Boolean(s.name && s.tagline) && s.start <= today && today <= s.end;
}

export function activeSponsors(now = new Date()): Sponsor[] {
  const today = now.toISOString().slice(0, 10);
  return (sponsorsJson as unknown as Sponsor[]).filter((s) => valid(s, today));
}

export function activeCategorySponsor(hubSlug: string, now = new Date()): Sponsor | undefined {
  return activeSponsors(now).find((s) => s.slot === `category:${hubSlug}`);
}

export function slotAvailability(
  slotKind: "featured" | "category" | "homepage" | "takeover",
  now = new Date(),
): { available: boolean; nextOpen?: string } {
  const active = activeSponsors(now);
  if (slotKind === "category") {
    return { available: true };
  }
  const homeBooked = active.filter((s) => s.slot === "carousel" || s.slot === "trending-2");
  if (slotKind === "takeover") {
    if (homeBooked.length === 0) return { available: true };
    const earliestEnd = homeBooked.map((s) => s.end).sort()[0];
    return { available: false, nextOpen: earliestEnd };
  }
  if (homeBooked.length < 2) return { available: true };
  const earliestEnd = homeBooked.map((s) => s.end).sort()[0];
  return { available: false, nextOpen: earliestEnd };
}

function pick(slot: SponsorSlot, list: Sponsor[]) {
  return list.find((s) => s.slot === slot);
}

export function firstScreen(now = new Date()): { carousel: Entry[]; trending: Entry[] } {
  const active = activeSponsors(now);
  const organic = tools.slice();
  const carouselSponsor = pick("carousel", active);
  const t2 = pick("trending-2", active);
  const t3 = pick("trending-3", active);
  // Carousel: editorial picks (top tools with demos first); sponsor appended as one card if booked.
  const featured = organic.filter((t) => t.demo).concat(organic.filter((t) => !t.demo));
  const carousel: Entry[] = featured
    .slice(0, carouselSponsor ? CAROUSEL_SIZE - 1 : CAROUSEL_SIZE)
    .map((tool) => ({ kind: "organic", tool }));
  if (carouselSponsor) carousel.splice(1, 0, { kind: "sponsored", sponsor: carouselSponsor });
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
