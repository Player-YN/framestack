"use server";

import { facets, hubs } from "@/lib/catalog";
import { saveInboxRecord } from "@/lib/inbox";
import { isValidPlanId } from "@/lib/stripe-prices";

export type ActionResult =
  | {
      ok: true;
      id: string;
      submissionId: string;
      stored: "blob" | "file" | "webhook" | "email" | "file+webhook" | "mailto-fallback";
    }
  | { ok: false; error: string };

const categorySlugs = new Set<string>(hubs.map((hub) => hub.slug));
const allowed = (key: string) => new Set(facets.find((f) => f.key === key)?.values ?? []);
const controlOk = allowed("control");
const exportOk = allowed("export");
const hostingOk = allowed("hosting");
const pricingOk = allowed("pricing");
function pick(list: unknown, ok: Set<string>): string[] {
  return Array.isArray(list) ? [...new Set(list.filter((v): v is string => typeof v === "string" && ok.has(v)))].slice(0, 20) : [];
}

function clean(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

function emailOk(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 200;
}

function websiteOk(value: string): string | null {
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

export async function applyForListing(input: {
  name: string;
  website: string;
  category: string;
  pricingUrl?: string;
  demoUrl?: string;
  controlSurface?: string[];
  exports?: string[];
  hosting?: string[];
  pricingModel?: string;
  freeTier?: string;
  pitch: string;
  email: string;
  tier?: string;
}): Promise<ActionResult> {
  const name = clean(input.name, 80);
  const website = websiteOk(clean(input.website, 300));
  const category = clean(input.category, 40);
  const pitch = clean(input.pitch, 500);
  const email = clean(input.email, 200).toLowerCase();
  const tier = clean(input.tier || "free", 64) || "free";

  if (name.length < 2) return { ok: false, error: "Enter the tool name." };
  if (!website) return { ok: false, error: "Enter a website that starts with http:// or https://." };
  if (!categorySlugs.has(category)) return { ok: false, error: "Choose a category." };
  if (pitch.length < 12) return { ok: false, error: "Pitch should be at least a short sentence." };
  if (!emailOk(email)) return { ok: false, error: "Enter a contact email." };
  if (tier !== "free" && !isValidPlanId(tier)) {
    return { ok: false, error: "Choose a valid listing tier." };
  }

  try {
    const saved = await saveInboxRecord({
      id: crypto.randomUUID(),
      kind: "listing",
      createdAt: new Date().toISOString(),
      name,
      website,
      category,
      pricingUrl: input.pricingUrl ? websiteOk(clean(input.pricingUrl, 300)) : null,
      demoUrl: input.demoUrl ? websiteOk(clean(input.demoUrl, 300)) : null,
      controlSurface: pick(input.controlSurface, controlOk),
      exports: pick(input.exports, exportOk),
      hosting: pick(input.hosting, hostingOk),
      pricingModel: pricingOk.has(String(input.pricingModel)) ? String(input.pricingModel) : "",
      freeTier: ["yes", "no", "unknown"].includes(String(input.freeTier)) ? String(input.freeTier) : "unknown",
      pitch,
      email,
      tier,
    });
    return { ok: true, id: saved.id, submissionId: saved.id, stored: saved.stored };
  } catch {
    return { ok: false, error: "We could not save the application. Try again in a moment." };
  }
}

export async function joinNewsletter(input: { email: string }): Promise<ActionResult> {
  const email = clean(input.email, 200).toLowerCase();
  if (!emailOk(email)) return { ok: false, error: "Enter an email address." };

  try {
    const saved = await saveInboxRecord({
      id: crypto.randomUUID(),
      kind: "newsletter",
      createdAt: new Date().toISOString(),
      email,
    });
    return { ok: true, id: saved.id, submissionId: saved.id, stored: saved.stored };
  } catch {
    return { ok: false, error: "We could not save that address. Try again in a moment." };
  }
}
