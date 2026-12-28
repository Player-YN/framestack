/**
 * Shareable Workflow Stack Codec & Resolver (`/stack/[id]`).
 *
 * Supports two seamless modes:
 * 1. Neon Postgres short IDs (`8` URL-safe chars) when `DATABASE_URL` is configured.
 * 2. Stateless deterministic URL-safe tokens (`s_<base64url>`) so `Share My Stack`
 *    and `/stack/[id]` work 100% live immediately with zero database dependency.
 */
import { eq } from "drizzle-orm";
import { getDb, isDbConfigured } from "@/db/index";
import { savedStacks, type SavedStackStep } from "@/db/schema";
import { getTool } from "@/lib/catalog";
import type { Tool } from "@/lib/types";

export const MIN_STACK_TOOLS = 2;
export const MAX_STACK_TOOLS = 5;

export interface StackPayloadInput {
  title: string;
  notes?: string;
  useCase?: string;
  locale?: string;
  slugs: string[];
  steps?: SavedStackStep[];
  estimatedMonthlyUsd?: number | null;
  source?: "user" | "ai_recommender" | "fork";
  forkedFrom?: string | null;
}

export interface DecodedStack {
  id: string;
  title: string;
  notes: string;
  useCase: string;
  locale: string;
  slugs: string[];
  steps: SavedStackStep[];
  estimatedMonthlyUsd: number | null;
  source: "user" | "ai_recommender" | "fork";
  storage: "stateless" | "neon";
  views?: number;
  clones?: number;
  createdAt?: string;
}

export interface HydratedStack extends DecodedStack {
  tools: Tool[];
}

interface CompactWireStack {
  v: 1;
  t: string;
  n?: string;
  u?: string;
  l?: string;
  s: string[];
  c?: number;
}

function sanitizeText(raw: unknown, maxLen: number): string {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

/** Validates and deduplicates 2–5 real catalog slugs. */
export function validateStackSlugs(rawSlugs: unknown): { ok: true; slugs: string[] } | { ok: false; error: string } {
  if (!Array.isArray(rawSlugs)) {
    return { ok: false, error: "slugs must be an array of 2 to 5 catalog tool slugs." };
  }
  const unique: string[] = [];
  const seen = new Set<string>();
  for (const item of rawSlugs) {
    if (typeof item !== "string") continue;
    const slug = item.trim().toLowerCase();
    if (!slug || seen.has(slug)) continue;
    if (!getTool(slug)) {
      return { ok: false, error: `Unknown tool slug: ${slug}` };
    }
    seen.add(slug);
    unique.push(slug);
  }
  if (unique.length < MIN_STACK_TOOLS || unique.length > MAX_STACK_TOOLS) {
    return {
      ok: false,
      error: `A workflow stack must include between ${MIN_STACK_TOOLS} and ${MAX_STACK_TOOLS} valid catalog tools.`,
    };
  }
  return { ok: true, slugs: unique };
}

function buildDefaultSteps(slugs: string[]): SavedStackStep[] {
  const defaultStages = ["01 Ingest / Rough Cut", "02 Edit / Captions", "03 MCP / Export", "04 Polish", "05 Distribute"];
  return slugs.map((slug, idx) => {
    const tool = getTool(slug);
    return {
      stage: defaultStages[idx] ?? `0${idx + 1} Step`,
      slug,
      role: tool?.summary ? tool.summary.slice(0, 120) : slug,
    };
  });
}

function toBase64Url(input: string): string {
  return Buffer.from(input, "utf8")
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function fromBase64Url(token: string): string {
  const padded = token.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (token.length % 4)) % 4);
  return Buffer.from(padded, "base64").toString("utf8");
}

/**
 * Encodes a validated workflow stack into a compact URL-safe token (`s_<base64url>`).
 * Throws if slug validation fails.
 */
export function encodeStackToken(input: StackPayloadInput): string {
  const checked = validateStackSlugs(input.slugs);
  if (!checked.ok) {
    throw new Error(checked.error);
  }
  const title = sanitizeText(input.title, 120) || "Custom AI Video Stack";
  const notes = sanitizeText(input.notes, 300);
  const useCase = sanitizeText(input.useCase, 60);
  const locale = sanitizeText(input.locale, 10) || "en";

  const wire: CompactWireStack = {
    v: 1,
    t: title,
    ...(notes ? { n: notes } : {}),
    ...(useCase ? { u: useCase } : {}),
    ...(locale !== "en" ? { l: locale } : {}),
    s: checked.slugs,
    ...(typeof input.estimatedMonthlyUsd === "number" && Number.isFinite(input.estimatedMonthlyUsd)
      ? { c: Math.max(0, Math.round(input.estimatedMonthlyUsd)) }
      : {}),
  };

  return `s_${toBase64Url(JSON.stringify(wire))}`;
}

/**
 * Decodes a stateless `s_<base64url>` stack token and re-validates every slug against the catalog.
 * Returns null for malformed, tampered, or invalid tokens.
 */
export function decodeStackToken(token: string): DecodedStack | null {
  if (typeof token !== "string" || !token.startsWith("s_") || token.length < 10 || token.length > 1400) {
    return null;
  }
  const body = token.slice(2);
  if (!/^[A-Za-z0-9_-]+$/.test(body)) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(fromBase64Url(body));
  } catch {
    return null;
  }

  if (!parsed || typeof parsed !== "object") return null;
  const obj = parsed as Partial<CompactWireStack>;
  if (obj.v !== 1) return null;

  const checked = validateStackSlugs(obj.s);
  if (!checked.ok) return null;

  const title = sanitizeText(obj.t, 120) || "Custom AI Video Stack";
  const notes = sanitizeText(obj.n, 300);
  const useCase = sanitizeText(obj.u, 60);
  const locale = sanitizeText(obj.l, 10) || "en";
  const estimatedMonthlyUsd =
    typeof obj.c === "number" && Number.isFinite(obj.c) ? Math.max(0, Math.round(obj.c)) : null;

  return {
    id: token,
    title,
    notes,
    useCase,
    locale,
    slugs: checked.slugs,
    steps: buildDefaultSteps(checked.slugs),
    estimatedMonthlyUsd,
    source: "user",
    storage: "stateless",
  };
}

/**
 * Resolves either a stateless `s_<base64url>` stack token or a Neon Postgres short ID
 * and hydrates full catalog `Tool` records.
 */
export async function resolveStackById(id: string): Promise<HydratedStack | null> {
  if (!id || typeof id !== "string") return null;
  const trimmed = id.trim();

  if (trimmed.startsWith("s_")) {
    const decoded = decodeStackToken(trimmed);
    if (!decoded) return null;
    const tools = decoded.slugs.map((s) => getTool(s)).filter((t): t is Tool => Boolean(t));
    if (tools.length < MIN_STACK_TOOLS) return null;
    return { ...decoded, tools };
  }

  if (!/^[A-Za-z0-9_-]{6,12}$/.test(trimmed) || !isDbConfigured()) {
    return null;
  }

  try {
    const db = getDb();
    const rows = await db.select().from(savedStacks).where(eq(savedStacks.shortId, trimmed)).limit(1);
    const row = rows[0];
    if (!row) return null;
    const tools = row.toolSlugs.map((s) => getTool(s)).filter((t): t is Tool => Boolean(t));
    if (tools.length < MIN_STACK_TOOLS) return null;
    return {
      id: row.shortId,
      title: row.title,
      notes: row.description ?? "",
      useCase: row.useCase ?? "",
      locale: row.locale,
      slugs: row.toolSlugs,
      steps: Array.isArray(row.stepsJson) && row.stepsJson.length > 0 ? row.stepsJson : buildDefaultSteps(row.toolSlugs),
      estimatedMonthlyUsd: row.estimatedMonthlyUsd ?? null,
      source:
        row.source === "ai_recommender" || row.source === "fork" ? row.source : "user",
      storage: "neon",
      views: row.views,
      clones: row.clones,
      createdAt: row.createdAt.toISOString(),
      tools,
    };
  } catch {
    return null;
  }
}
