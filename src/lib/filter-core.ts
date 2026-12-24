import { isLocalizedLocale } from "@/i18n/config";

/**
 * Client-safe filtering core. No dataset imports here, so client components can
 * filter a compact tool list without bundling src/data/tools.json.
 * catalog.ts binds these helpers to the full facet list for server use.
 */
export type FacetKey = "control" | "autonomy" | "ops" | "export" | "hosting" | "pricing" | "free" | "oss";

export interface FacetDef {
  key: FacetKey;
  field: string;
  verified: boolean;
  values: string[];
}

export type FilterState = Partial<Record<FacetKey, string[]>> & { q?: string };

/** Fields the filter needs. Both the full Tool and CompactTool satisfy it. */
export interface Filterable {
  slug: string;
  name: string;
  summary?: string;
  summaryText?: string;
  search?: string;
  host?: string;
  license?: string | null;
  categories?: string[];
  controlSurface: string[];
  autonomy: string | null;
  editOps: string[];
  exports: string[];
  hosting: string[];
  pricingModel: string[];
  freeTier: boolean | null;
  openSource: boolean;
}

/** Card/table payload sent to the client directory. Evidence is reduced to flags. */
export interface CompactTool extends Filterable {
  host: string;
  url: string;
  summaryText: string;
  license: string | null;
  thumb: string | null;
  youtube: boolean;
  /** Values that carry an official-page snippet, as "field:value" or "field". */
  ev: string[];
  verifiedAt?: string;
  verifiedCount?: number;
  freeNofollow?: boolean;
}

export const FACET_KEYS: FacetKey[] = ["control", "autonomy", "ops", "export", "hosting", "pricing", "free", "oss"];

/** Query keys that used to live on the home page and now belong on /tools. */
export const HOME_FILTER_PARAMS = ["control", "autonomy", "ops", "export", "hosting", "pricing", "free", "oss", "q", "page", "view", "catalog"] as const;

/**
 * Map a raw facet token onto the catalog's slug, ignoring case and surrounding space.
 * "MCP" → "mcp". Unknown tokens are dropped.
 */
export function canonicalFacetToken(raw: string, values: readonly string[]): string | undefined {
  const token = raw.trim().toLowerCase();
  if (!token) return undefined;
  return values.find((value) => value.toLowerCase() === token);
}

/** Split a comma list and keep each token's canonical slug, in request order, without duplicates. */
export function canonicalFacetList(raw: string, values: readonly string[]): string[] {
  const seen = new Set<string>();
  const list: string[] = [];
  for (const part of raw.split(",")) {
    const canonical = canonicalFacetToken(part, values);
    if (!canonical || seen.has(canonical)) continue;
    seen.add(canonical);
    list.push(canonical);
  }
  return list;
}

/**
 * Rewrite facet params to canonical slugs. Repeated keys are joined, unknown tokens are removed.
 * Returns true when the query string changed.
 */
export function canonicalizeFacetSearchParams(
  params: URLSearchParams,
  facets: readonly { key: string; values: readonly string[] }[],
): boolean {
  let changed = false;
  for (const facet of facets) {
    const rawParts = params.getAll(facet.key);
    if (!rawParts.length) continue;
    const next = canonicalFacetList(rawParts.join(","), facet.values).join(",");
    const current = rawParts.join(",");
    if (next === current && rawParts.length === 1) continue;
    changed = true;
    params.delete(facet.key);
    if (next) params.append(facet.key, next);
  }
  return changed;
}

/**
 * Old home filter URLs (`/?control=MCP`, `/zh?autonomy=AGENTIC`) 308 to the catalog
 * with canonical facet slugs and `#directory`.
 */
/**
 * URL to replace when a tools query uses non-canonical facet values.
 * A rewrite with no existing hash gains `#directory`, matching the home redirect.
 * Returns null when the address is already canonical.
 */
export function canonicalToolsHref(
  basePath: string,
  search: string,
  hash: string,
  facets: readonly { key: string; values: readonly string[] }[],
): string | null {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const changed = canonicalizeFacetSearchParams(params, facets);
  const currentHash = !hash || hash === "#" ? "" : hash.startsWith("#") ? hash : `#${hash}`;
  const nextHash = currentHash || (changed ? "#directory" : "");
  if (!changed && nextHash === currentHash) return null;
  const qs = params.toString();
  return `${basePath}${qs ? `?${qs}` : ""}${nextHash}`;
}

export function redirectHomeFilters(url: URL, facets: readonly { key: string; values: readonly string[] }[]): URL | null {
  const bareSeg = url.pathname.startsWith("/") ? url.pathname.slice(1) : url.pathname;
  const isHome = url.pathname === "/" || (bareSeg.length > 0 && !bareSeg.includes("/") && isLocalizedLocale(bareSeg));
  if (!isHome) return null;
  if (!HOME_FILTER_PARAMS.some((key) => url.searchParams.has(key))) return null;
  const next = new URL(url.href);
  next.pathname = url.pathname === "/" ? "/tools" : `/${bareSeg}/tools`;
  next.searchParams.delete("catalog");
  canonicalizeFacetSearchParams(next.searchParams, facets);
  next.hash = "directory";
  return next;
}

export function parseFilterParams(
  get: (key: string) => string | string[] | null | undefined,
  facets: FacetDef[],
): FilterState {
  const state: FilterState = {};
  for (const facet of facets) {
    const raw = get(facet.key);
    const str = Array.isArray(raw) ? raw.join(",") : raw;
    if (str) {
      const list = canonicalFacetList(str, facet.values);
      if (list.length) state[facet.key] = list;
    }
  }
  const rawQ = get("q");
  const q = Array.isArray(rawQ) ? rawQ[0] : rawQ;
  if (q && q.trim()) state.q = q.trim().slice(0, 80);
  return state;
}

function matchesFacet(tool: Filterable, facet: FacetDef, selected: string[]): boolean {
  if (facet.key === "free") return tool.freeTier === true;
  if (facet.key === "oss") return tool.openSource === true;
  const raw = (tool as unknown as Record<string, unknown>)[facet.field];
  const list = Array.isArray(raw) ? (raw as string[]) : raw ? [String(raw)] : [];
  return selected.some((v) => list.includes(v));
}

export function filterList<T extends Filterable>(list: T[], state: FilterState, facets: FacetDef[], skip?: FacetKey): T[] {
  const tokens = (state.q ?? "")
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  return list.filter((tool) => {
    if (tokens.length) {
      const hay = (
        tool.search ??
        `${tool.name} ${tool.slug} ${tool.summary ?? tool.summaryText ?? ""} ${tool.host ?? ""} ${(tool.categories ?? []).join(" ")} ${tool.controlSurface.join(" ")} ${tool.editOps.join(" ")} ${tool.exports.join(" ")} ${tool.hosting.join(" ")} ${tool.pricingModel.join(" ")} ${tool.freeTier === true ? "free free tier" : ""} ${tool.openSource ? `open source oss ${tool.license ?? ""}` : ""}`
      ).toLowerCase();
      if (!tokens.every((token) => hay.includes(token))) return false;
    }
    for (const facet of facets) {
      if (facet.key === skip) continue;
      const selected = state[facet.key];
      if (selected?.length && !matchesFacet(tool, facet, selected)) return false;
    }
    return true;
  });
}

export function countFacet<T extends Filterable>(list: T[], state: FilterState, facets: FacetDef[], facet: FacetDef, value: string): number {
  return filterList(list, state, facets, facet.key).filter((tool) => matchesFacet(tool, facet, [value])).length;
}

export function buildFilterHref(basePath: string, state: FilterState, facets: FacetDef[], extra?: Record<string, string | undefined>): string {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  for (const facet of facets) {
    const list = state[facet.key];
    if (list?.length) params.set(facet.key, list.join(","));
  }
  for (const [k, v] of Object.entries(extra ?? {})) if (v) params.set(k, v);
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export function toggleState(state: FilterState, key: FacetKey, value: string): FilterState {
  const next: FilterState = { ...state };
  const current = new Set(next[key] ?? []);
  if (current.has(value)) current.delete(value);
  else current.add(value);
  next[key] = [...current];
  return next;
}

export function countActive(state: FilterState, facets: FacetDef[]): number {
  return facets.reduce((n, f) => n + (state[f.key]?.length ?? 0), 0) + (state.q ? 1 : 0);
}
