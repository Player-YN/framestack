import toolsJson from "@/data/tools.json";
import { hubs } from "@/data/hubs";
import type { ComparePair, Hub, Locale, Tool } from "@/lib/types";
import { vl } from "@/lib/labels";

export const tools = (toolsJson as unknown as Tool[]).slice().sort((a, b) => score(b) - score(a) || a.name.localeCompare(b.name));
export { hubs };

const bySlug = new Map(tools.map((tool) => [tool.slug, tool]));
const hubBySlug = new Map(hubs.map((hub) => [hub.slug, hub]));

/** Number of evidence-backed attribute values: used to rank. */
export function score(tool: Tool): number {
  return Object.keys(tool.evidence ?? {}).length;
}

export function getTool(slug: string): Tool | undefined {
  return bySlug.get(slug);
}

export function getHub(slug: string): Hub | undefined {
  return hubBySlug.get(slug);
}

export function toolsInHub(slug: string): Tool[] {
  return tools.filter((tool) => tool.categories.includes(slug));
}

export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/** Soft-trim at a word boundary so cards never end mid-word (e.g. "DaVinci Re"). */
export function clampWords(text: string, max = 180): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const at = Math.max(cut.lastIndexOf(" "), cut.lastIndexOf("，"), cut.lastIndexOf("。"));
  const base = (at > max * 0.5 ? cut.slice(0, at) : cut).replace(/[,:;\-–—\s]+$/, "");
  return base + "…";
}

/** Display-time evidence polish: full-looking sentences only. */
export function cleanEvidenceSnippet(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  let s = raw.replace(/\s+/g, " ").trim();
  if (s.length < 48) return undefined;
  if (/\b\d{1,2}:\s*\d{2}\b/.test(s)) return undefined;
  if (/(Features|Pricing|Resources|Login|Sign Up)(?:\s+\1|\s+(?:Features|Pricing|Resources|Login))/i.test(s)) return undefined;
  if (/\b[\w-]+\.(?:mp4|mov|mxf|webm)\b/i.test(s)) return undefined;
  if (/Dubbing\s+Transcription|Work anywhere\s+Web app/i.test(s)) return undefined;
  // Scraped menus often start with a run of product names before the actual copy.
  // Keep sentence lists such as "Works with Claude, ChatGPT and Codex."
  const brands = "(?:Codex|Cursor|ChatGPT|Claude(?: Code)?|GitHub Copilot|OpenAI|Devin|API)";
  if (new RegExp(`^${brands}(?:[ ,&+]+${brands}){2,}\\b`).test(s)) return undefined;
  const brandCount = s.match(new RegExp(`\\b${brands}\\b`, "g"))?.length ?? 0;
  if (brandCount >= 3 && !/\b(?:is|are|can|will|has|have|use|uses|supports?|works?|connects?|edits?|exports?|calls?)\b/i.test(s)) return undefined;
  const titleRun = s.match(/^(?:[A-Z][\w'-]*[ ,&+]+){4,}[A-Z][\w'-]*\b/);
  if (titleRun && !/\b(?:Is|Are|Can|Will|Has|Have|Use|Uses|Supports|Works|Edit|Export)\b/.test(titleRun[0])) return undefined;
  if (/^[a-z]/.test(s)) return undefined;
  if (!/[.!?。！？]$/.test(s)) return undefined;
  if (s.length > 220) {
    const m = s.slice(0, 220).match(/^(.+[.!?。！？])(?:\s|$)/);
    if (!m) return undefined;
    s = m[1];
  }
  return s;
}

export function hasEvidence(tool: Tool, field: string, value?: string): string | undefined {
  const key = value ? `${field}:${value}` : field;
  return cleanEvidenceSnippet(tool.evidence?.[key]);
}

/* ---------- facets ---------- */

export type FacetKey = "control" | "autonomy" | "ops" | "export" | "hosting" | "pricing" | "free" | "oss";

export interface FacetDef {
  key: FacetKey;
  field: string;
  verified: boolean;
  values: string[];
}

function valuesOf(field: keyof Tool, limit?: number): string[] {
  const counts = new Map<string, number>();
  for (const tool of tools) {
    const raw = tool[field];
    const list = Array.isArray(raw) ? raw : raw ? [raw as string] : [];
    for (const value of list) counts.set(String(value), (counts.get(String(value)) ?? 0) + 1);
  }
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([v]) => v);
  return limit ? sorted.slice(0, limit) : sorted;
}

export const facets: FacetDef[] = [
  { key: "control", field: "controlSurface", verified: true, values: valuesOf("controlSurface") },
  { key: "autonomy", field: "autonomy", verified: true, values: ["agentic", "copilot", "autopilot", "assist", "programmatic"] },
  { key: "ops", field: "editOps", verified: false, values: valuesOf("editOps", 12) },
  { key: "export", field: "exports", verified: true, values: valuesOf("exports") },
  { key: "hosting", field: "hosting", verified: false, values: valuesOf("hosting") },
  { key: "pricing", field: "pricingModel", verified: false, values: valuesOf("pricingModel") },
  { key: "free", field: "freeTier", verified: true, values: ["1"] },
  { key: "oss", field: "openSource", verified: false, values: ["1"] },
];

export type FilterState = Partial<Record<FacetKey, string[]>> & { q?: string };

export function parseFilters(params: Record<string, string | string[] | undefined>): FilterState {
  const state: FilterState = {};
  for (const facet of facets) {
    const raw = params[facet.key];
    const str = Array.isArray(raw) ? raw.join(",") : raw;
    if (str) {
      const list = str.split(",").filter((v) => facet.values.includes(v));
      if (list.length) state[facet.key] = list;
    }
  }
  const q = Array.isArray(params.q) ? params.q[0] : params.q;
  if (q && q.trim()) state.q = q.trim().slice(0, 80);
  return state;
}

function matchesFacet(tool: Tool, facet: FacetDef, selected: string[]): boolean {
  if (facet.key === "free") return tool.freeTier === true;
  if (facet.key === "oss") return tool.openSource === true;
  const raw = tool[facet.field as keyof Tool];
  const list = Array.isArray(raw) ? (raw as string[]) : raw ? [String(raw)] : [];
  return selected.some((v) => list.includes(v));
}

export function applyFilters(list: Tool[], state: FilterState, skip?: FacetKey): Tool[] {
  const q = state.q?.toLowerCase();
  return list.filter((tool) => {
    if (q && !`${tool.name} ${tool.summary} ${tool.slug} ${tool.editOps.join(" ")}`.toLowerCase().includes(q)) return false;
    for (const facet of facets) {
      if (facet.key === skip) continue;
      const selected = state[facet.key];
      if (selected?.length && !matchesFacet(tool, facet, selected)) return false;
    }
    return true;
  });
}

export function facetCount(list: Tool[], state: FilterState, facet: FacetDef, value: string): number {
  const base = applyFilters(list, state, facet.key);
  return base.filter((tool) => matchesFacet(tool, facet, [value])).length;
}

export function toggleHref(basePath: string, state: FilterState, key: FacetKey, value: string): string {
  const next: FilterState = { ...state };
  const current = new Set(next[key] ?? []);
  if (current.has(value)) current.delete(value);
  else current.add(value);
  next[key] = [...current];
  return filterHref(basePath, next);
}

export function filterHref(basePath: string, state: FilterState): string {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  for (const facet of facets) {
    const list = state[facet.key];
    if (list?.length) params.set(facet.key, list.join(","));
  }
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export function activeCount(state: FilterState): number {
  return facets.reduce((n, f) => n + (state[f.key]?.length ?? 0), 0) + (state.q ? 1 : 0);
}


/* ---------- zh summary (templated from glossary, not machine translation) ---------- */

export function zhSummary(tool: Tool): string {
  const hub = getHub(tool.categories[0]);
  const parts = [`${tool.name} 属于「${hub?.titleZh ?? "Agent 剪辑"}」。`];
  if (tool.controlSurface.length) parts.push(`控制方式：${tool.controlSurface.map((v) => vl(v, "zh")).join("、")}。`);
  if (tool.autonomy) parts.push(`自主程度：${vl(tool.autonomy, "zh")}。`);
  if (tool.editOps.length) parts.push(`剪辑能力：${tool.editOps.slice(0, 5).map((v) => vl(v, "zh")).join("、")}。`);
  if (tool.exports.length) parts.push(`导出：${tool.exports.map((v) => vl(v, "zh")).join("、")}。`);
  return parts.join("");
}

export function enSummary(tool: Tool): string {
  const cleaned = tool.summary
    .replace(/\s*Contribute to [^ ]+ development by creating an account on GitHub\.?/g, "")
    .replace(/\s+-\s+[\w.-]+\/[\w.-]+$/, "")
    .trim();
  if (cleaned.length > 25) return cleaned;
  const hub = getHub(tool.categories[0]);
  const bits = [`${cleaned ? cleaned.replace(/\.?$/, ". ") : ""}${tool.name} is listed under ${hub?.title ?? "agent video editing"}.`];
  if (tool.controlSurface.length) bits.push(`Control: ${tool.controlSurface.map((v) => vl(v, "en")).join(", ")}.`);
  if (tool.editOps.length) bits.push(`Edit ops: ${tool.editOps.slice(0, 4).map((v) => vl(v, "en")).join(", ")}.`);
  return bits.join(" ");
}

export function summaryFor(tool: Tool, locale: Locale): string {
  return clampWords(locale === "zh" ? zhSummary(tool) : enSummary(tool), 200);
}

/* ---------- compare / alternatives ---------- */

const pairSeeds: ComparePair[] = [
  { a: "remotion", b: "hyperframes" },
  { a: "remotion", b: "motion-canvas" },
  { a: "moviepy", b: "remotion" },
  { a: "descript", b: "opencut" },
  { a: "opus-clip", b: "vizard" },
  { a: "shotstack", b: "creatomate" },
  { a: "autocut", b: "firecut" },
  { a: "gling", b: "timebolt" },
  { a: "eddie", b: "cardboard" },
  { a: "descript", b: "riverside" },
  { a: "davinci-resolve-mcp", b: "premiere-mcp" },
  { a: "kinocut", b: "ffmpeg-mcp" },
  { a: "video-use", b: "openmontage" },
  { a: "submagic", b: "captions" },
  { a: "runway-aleph", b: "kling-o1" },
  { a: "auto-editor", b: "recut" },
];

// Keep curated comparisons, then give unpaired tools their closest catalog match.
// This also covers future imports without maintaining another list of slugs.
export const comparePairs: ComparePair[] = (() => {
  const pairs = pairSeeds.filter((p) => bySlug.has(p.a) && bySlug.has(p.b));
  const paired = new Set(pairs.flatMap((p) => [p.a, p.b]));
  for (const tool of [...tools].sort((a, b) => a.slug.localeCompare(b.slug))) {
    if (paired.has(tool.slug)) continue;
    const other = alternativesFor(tool, 1)[0];
    if (!other) continue;
    pairs.push({ a: tool.slug, b: other.slug });
    paired.add(tool.slug);
    paired.add(other.slug);
  }
  return pairs;
})();

export function compareSlug(a: string, b: string): string {
  return `${a}-vs-${b}`;
}

export function getPair(slug: string): { a: Tool; b: Tool } | undefined {
  const pair = comparePairs.find((p) => compareSlug(p.a, p.b) === slug);
  if (!pair) return undefined;
  return { a: bySlug.get(pair.a)!, b: bySlug.get(pair.b)! };
}

export function relatedPairs(tool: Tool): ComparePair[] {
  return comparePairs.filter((p) => p.a === tool.slug || p.b === tool.slug);
}

export function alternativesFor(tool: Tool, limit = 6): Tool[] {
  return tools
    .filter((other) => other.slug !== tool.slug)
    .map((other) => ({
      other,
      shared:
        other.categories.filter((c) => tool.categories.includes(c)).length * 3 +
        other.controlSurface.filter((c) => tool.controlSurface.includes(c)).length,
    }))
    .filter((x) => x.shared >= 3)
    .sort((a, b) => b.shared - a.shared || score(b.other) - score(a.other))
    .slice(0, limit)
    .map((x) => x.other);
}

/* ---------- site paths ---------- */

export interface SitePath {
  path: string;
  priority: number;
  changeFrequency: "daily" | "weekly" | "monthly";
}

export function allSitePaths(): SitePath[] {
  const out: SitePath[] = [
    { path: "/", priority: 1, changeFrequency: "daily" },
    { path: "/zh", priority: 0.9, changeFrequency: "daily" },
    { path: "/pricing", priority: 0.7, changeFrequency: "monthly" },
    { path: "/zh/pricing", priority: 0.7, changeFrequency: "monthly" },
    { path: "/sponsor", priority: 0.6, changeFrequency: "monthly" },
    { path: "/zh/sponsor", priority: 0.6, changeFrequency: "monthly" },
    { path: "/compare", priority: 0.6, changeFrequency: "weekly" },
    { path: "/zh/compare", priority: 0.6, changeFrequency: "weekly" },
    { path: "/tools", priority: 0.9, changeFrequency: "weekly" },
    { path: "/alternatives", priority: 0.7, changeFrequency: "weekly" },
    { path: "/zh/tools", priority: 0.8, changeFrequency: "weekly" },
    { path: "/zh/alternatives", priority: 0.7, changeFrequency: "weekly" },
    { path: "/submit", priority: 0.5, changeFrequency: "monthly" },
    { path: "/zh/submit", priority: 0.5, changeFrequency: "monthly" },
    { path: "/about", priority: 0.4, changeFrequency: "monthly" },
    { path: "/zh/about", priority: 0.4, changeFrequency: "monthly" },
    { path: "/badge", priority: 0.4, changeFrequency: "monthly" },
    { path: "/zh/badge", priority: 0.4, changeFrequency: "monthly" },
    { path: "/contact", priority: 0.3, changeFrequency: "monthly" },
    { path: "/zh/contact", priority: 0.3, changeFrequency: "monthly" },
    { path: "/newsletter", priority: 0.3, changeFrequency: "monthly" },
    { path: "/zh/newsletter", priority: 0.3, changeFrequency: "monthly" },
    { path: "/privacy", priority: 0.2, changeFrequency: "monthly" },
    { path: "/zh/privacy", priority: 0.2, changeFrequency: "monthly" },
    { path: "/terms", priority: 0.2, changeFrequency: "monthly" },
    { path: "/zh/terms", priority: 0.2, changeFrequency: "monthly" },
  ];
  for (const hub of hubs) {
    out.push({ path: `/category/${hub.slug}`, priority: 0.9, changeFrequency: "weekly" });
    out.push({ path: `/zh/category/${hub.slug}`, priority: 0.8, changeFrequency: "weekly" });
  }
  for (const tool of tools) {
    out.push({ path: `/tools/${tool.slug}`, priority: 0.8, changeFrequency: "weekly" });
    out.push({ path: `/zh/tools/${tool.slug}`, priority: 0.6, changeFrequency: "weekly" });
    out.push({ path: `/alternatives/${tool.slug}`, priority: 0.5, changeFrequency: "weekly" });
  }
  for (const pair of comparePairs) {
    out.push({ path: `/compare/${compareSlug(pair.a, pair.b)}`, priority: 0.6, changeFrequency: "weekly" });
  }
  return out;
}
