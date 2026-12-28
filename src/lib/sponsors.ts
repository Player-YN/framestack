import { inArray } from "drizzle-orm";
import { hubs as HUBS } from "@/data/hubs";
import sponsorsJson from "@/data/sponsors.json" with { type: "json" };
import { getDb, isDbConfigured } from "@/db/index";
import { sponsors as sponsorsTable } from "@/db/schema";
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
    return { available: allCat.length < HUBS.length, bookedCount: allCat.length, capacity: HUBS.length };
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

export type SlotLiveStatus = "open" | "held" | "booked";

export interface NamedSlotEntry {
  slot: string;
  label: string;
  labelZh: string;
  status: SlotLiveStatus;
  available: boolean;
  sponsorName?: string;
  toolSlug?: string;
  endDate?: string;
  holdExpiresAt?: string;
}

export interface CategorySlotEntry extends NamedSlotEntry {
  hubSlug: string;
  capacity: 1;
}

export interface SlotAvailabilityMatrix {
  source: "neon" | "static";
  updatedAt: string;
  featured: {
    capacity: 2;
    bookedCount: number;
    heldCount: number;
    openCount: number;
    available: boolean;
    nextOpen?: string;
    slots: NamedSlotEntry[];
  };
  ribbon: {
    capacity: 1;
    bookedCount: number;
    heldCount: number;
    openCount: number;
    available: boolean;
    nextOpen?: string;
    slot: NamedSlotEntry;
  };
  categories: CategorySlotEntry[];
  summary: {
    totalSlots: number;
    openCount: number;
    bookedCount: number;
    heldCount: number;
    categoryCapacity: number;
  };
}

interface MergedSlotRecord {
  slot: string;
  name: string;
  toolSlug?: string | null;
  status: "active" | "scheduled" | "held";
  startDate: string;
  endDate: string;
  holdExpiresAt?: string | null;
}

/**
 * Live slot availability matrix covering:
 * - Featured Sitewide (2 slots: `featured-1`, `featured-2`)
 * - Global Top Ribbon (1 slot: `ribbon`)
 * - All 11 named Category Hubs (`category:<hub.slug>`)
 *
 * Merges active & non-expired held rows from Neon `sponsors` when `isDbConfigured()`,
 * falling back cleanly to static `src/data/sponsors.json` when no database is attached.
 */
export async function getSlotAvailabilityMatrix(now = new Date()): Promise<SlotAvailabilityMatrix> {
  const today = now.toISOString().slice(0, 10);
  const nowMs = now.getTime();

  const merged: MergedSlotRecord[] = activeSponsors(now).map((s) => ({
    slot: s.slot,
    name: s.name,
    toolSlug: s.toolSlug ?? null,
    status: "active",
    startDate: s.start,
    endDate: s.end,
    holdExpiresAt: null,
  }));

  let source: "neon" | "static" = "static";

  if (isDbConfigured()) {
    try {
      const db = getDb();
      const rows = await db
        .select()
        .from(sponsorsTable)
        .where(inArray(sponsorsTable.status, ["active", "scheduled", "held"]));

      source = "neon";
      for (const row of rows) {
        if (row.status === "held") {
          if (!row.holdExpiresAt || row.holdExpiresAt.getTime() <= nowMs) continue;
          merged.push({
            slot: row.slot,
            name: row.name,
            toolSlug: row.toolSlug,
            status: "held",
            startDate: row.startDate,
            endDate: row.endDate,
            holdExpiresAt: row.holdExpiresAt.toISOString(),
          });
        } else if (row.startDate <= today && today <= row.endDate) {
          merged.push({
            slot: row.slot,
            name: row.name,
            toolSlug: row.toolSlug,
            status: row.status === "scheduled" ? "scheduled" : "active",
            startDate: row.startDate,
            endDate: row.endDate,
            holdExpiresAt: null,
          });
        }
      }
    } catch {
      // Table not pushed yet or transient connection issue: serve static truth without crashing
      source = "static";
    }
  }

  // Resolve 2 featured slots (`featured-1`, `featured-2`, also honoring legacy `carousel`/`carousel-1`/`carousel-2`)
  const featuredCandidates = merged.filter((r) =>
    ["featured-1", "featured-2", "carousel-1", "carousel-2", "carousel"].includes(r.slot),
  );
  const featuredSlots: NamedSlotEntry[] = [1, 2].map((index) => {
    const slotId = `featured-${index}`;
    const direct =
      featuredCandidates.find((r) => r.slot === slotId || r.slot === `carousel-${index}`) ??
      featuredCandidates[index - 1];
    if (!direct) {
      return {
        slot: slotId,
        label: `Featured Slot #${index}`,
        labelZh: `全站精选位 #${index}`,
        status: "open",
        available: true,
      };
    }
    const status: SlotLiveStatus = direct.status === "held" ? "held" : "booked";
    return {
      slot: slotId,
      label: `Featured Slot #${index}`,
      labelZh: `全站精选位 #${index}`,
      status,
      available: false,
      sponsorName: status === "booked" ? direct.name : undefined,
      toolSlug: status === "booked" ? (direct.toolSlug ?? undefined) : undefined,
      endDate: direct.endDate,
      holdExpiresAt: direct.holdExpiresAt ?? undefined,
    };
  });

  const featuredBookedCount = featuredSlots.filter((s) => s.status === "booked").length;
  const featuredHeldCount = featuredSlots.filter((s) => s.status === "held").length;
  const featuredOpenCount = featuredSlots.filter((s) => s.status === "open").length;
  const featuredNextOpen =
    featuredOpenCount === 0
      ? featuredSlots
          .map((s) => s.endDate)
          .filter((d): d is string => Boolean(d))
          .sort()[0]
      : undefined;

  // Resolve 1 global top ribbon slot
  const ribbonMatch = merged.find((r) => r.slot === "ribbon");
  const ribbonSlot: NamedSlotEntry = ribbonMatch
    ? {
        slot: "ribbon",
        label: "Global Top Announcement Ribbon",
        labelZh: "全站顶部公告栏",
        status: ribbonMatch.status === "held" ? "held" : "booked",
        available: false,
        sponsorName: ribbonMatch.status === "held" ? undefined : ribbonMatch.name,
        toolSlug: ribbonMatch.status === "held" ? undefined : (ribbonMatch.toolSlug ?? undefined),
        endDate: ribbonMatch.endDate,
        holdExpiresAt: ribbonMatch.holdExpiresAt ?? undefined,
      }
    : {
        slot: "ribbon",
        label: "Global Top Announcement Ribbon",
        labelZh: "全站顶部公告栏",
        status: "open",
        available: true,
      };

  // Resolve all 11 named category hub slots
  const categories: CategorySlotEntry[] = HUBS.map((hub) => {
    const slotKey = `category:${hub.slug}`;
    const match = merged.find((r) => r.slot === slotKey);
    if (!match) {
      return {
        hubSlug: hub.slug,
        slot: slotKey,
        label: hub.title,
        labelZh: hub.titleZh,
        status: "open",
        available: true,
        capacity: 1,
      };
    }
    const status: SlotLiveStatus = match.status === "held" ? "held" : "booked";
    return {
      hubSlug: hub.slug,
      slot: slotKey,
      label: hub.title,
      labelZh: hub.titleZh,
      status,
      available: false,
      capacity: 1,
      sponsorName: status === "booked" ? match.name : undefined,
      toolSlug: status === "booked" ? (match.toolSlug ?? undefined) : undefined,
      endDate: match.endDate,
      holdExpiresAt: match.holdExpiresAt ?? undefined,
    };
  });

  const allEntries: NamedSlotEntry[] = [...featuredSlots, ribbonSlot, ...categories];
  const bookedCount = allEntries.filter((e) => e.status === "booked").length;
  const heldCount = allEntries.filter((e) => e.status === "held").length;
  const openCount = allEntries.filter((e) => e.status === "open").length;

  return {
    source,
    updatedAt: now.toISOString(),
    featured: {
      capacity: 2,
      bookedCount: featuredBookedCount,
      heldCount: featuredHeldCount,
      openCount: featuredOpenCount,
      available: featuredOpenCount > 0,
      ...(featuredNextOpen ? { nextOpen: featuredNextOpen } : {}),
      slots: featuredSlots,
    },
    ribbon: {
      capacity: 1,
      bookedCount: ribbonSlot.status === "booked" ? 1 : 0,
      heldCount: ribbonSlot.status === "held" ? 1 : 0,
      openCount: ribbonSlot.status === "open" ? 1 : 0,
      available: ribbonSlot.available,
      ...(ribbonSlot.endDate && !ribbonSlot.available ? { nextOpen: ribbonSlot.endDate } : {}),
      slot: ribbonSlot,
    },
    categories,
    summary: {
      totalSlots: allEntries.length,
      openCount,
      bookedCount,
      heldCount,
      categoryCapacity: HUBS.length,
    },
  };
}
