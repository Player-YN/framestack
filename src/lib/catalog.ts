import toolsJson from "@/data/tools.json" with { type: "json" };
import { hubs } from "@/data/hubs";
import { isAffiliateTool } from "@/lib/affiliates";
import { marketIndexablePaths } from "@/lib/markets";
import type { ComparePair, Hub, Locale, Tool } from "@/lib/types";
import { vl } from "@/lib/labels";
import {
  buildFilterHref,
  countActive,
  countFacet,
  filterList,
  parseFilterParams,
  toggleState,
  type CompactTool,
  type FacetDef,
  type FacetKey,
  type FilterState,
} from "@/lib/filter-core";

export const tools = (toolsJson as unknown as Tool[]).toSorted((a, b) => score(b) - score(a) || a.name.localeCompare(b.name));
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

export type { FacetKey, FacetDef, FilterState, CompactTool } from "@/lib/filter-core";

function valuesOf(field: keyof Tool, limit?: number): string[] {
  const counts = new Map<string, number>();
  for (const tool of tools) {
    const raw = tool[field];
    const list = Array.isArray(raw) ? raw : raw ? [raw as string] : [];
    for (const value of list) counts.set(String(value), (counts.get(String(value)) ?? 0) + 1);
  }
  const sorted = [...counts.entries()].toSorted((a, b) => b[1] - a[1]).map(([v]) => v);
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

export function parseFilters(params: Record<string, string | string[] | undefined>): FilterState {
  return parseFilterParams((k) => params[k], facets);
}

export function applyFilters(list: Tool[], state: FilterState, skip?: FacetKey): Tool[] {
  return filterList(list, state, facets, skip);
}

export function facetCount(list: Tool[], state: FilterState, facet: FacetDef, value: string): number {
  return countFacet(list, state, facets, facet, value);
}

export function toggleHref(basePath: string, state: FilterState, key: FacetKey, value: string): string {
  return buildFilterHref(basePath, toggleState(state, key, value), facets);
}

export function filterHref(basePath: string, state: FilterState): string {
  return buildFilterHref(basePath, state, facets);
}

export function activeCount(state: FilterState): number {
  return countActive(state, facets);
}

/** Compact, client-safe projection of a tool for the directory browser. */
export function toCompact(tool: Tool, locale: Locale): CompactTool {
  const ev: string[] = [];
  for (const v of tool.controlSurface) if (hasEvidence(tool, "controlSurface", v)) ev.push(`controlSurface:${v}`);
  for (const v of tool.exports) if (hasEvidence(tool, "exports", v)) ev.push(`exports:${v}`);
  if (hasEvidence(tool, "autonomy")) ev.push("autonomy");
  if (hasEvidence(tool, "freeTier")) ev.push("freeTier");
  const thumb = thumbUrl(tool);
  const searchHay = [
    tool.name,
    tool.slug,
    tool.summary,
    tool.summaryZh ?? "",
    hostOf(tool.url),
    ...tool.categories,
    ...tool.controlSurface,
    ...tool.editOps,
    ...tool.exports,
    ...tool.hosting,
    ...tool.pricingModel,
    tool.freeTier === true ? "free free tier" : "",
    tool.openSource ? `open source oss ${tool.license ?? ""}` : "",
  ]
    .filter(Boolean)
    .join(" ")
    .slice(0, 700);
  return {
    slug: tool.slug,
    name: tool.name,
    search: searchHay,
    controlSurface: tool.controlSurface,
    autonomy: tool.autonomy,
    editOps: tool.editOps,
    exports: tool.exports,
    hosting: tool.hosting,
    pricingModel: tool.pricingModel,
    freeTier: tool.freeTier,
    openSource: tool.openSource,
    license: tool.license,
    host: hostOf(tool.url),
    url: tool.url,
    summaryText: clampWords(summaryFor(tool, locale), 160),
    thumb,
    youtube: tool.demo?.type === "youtube",
    ev,
    verifiedAt: tool.verified_at,
    verifiedCount: score(tool),
    ...(tool.freeNofollow ? { freeNofollow: true } : {}),
  };
}

/** Thumbnail hotlinked from YouTube's image CDN or the vendor's own og:image. Never rehosted. */
export function thumbUrl(tool: Tool): string | null {
  if (!tool.demo) return null;
  if (tool.demo.type === "youtube") {
    const m = tool.demo.url.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/);
    return m ? `https://i.ytimg.com/vi/${m[1]}/mqdefault.jpg` : null;
  }
  return tool.demo.url;
}


/* ---------- zh summary (templated from glossary, not machine translation) ---------- */

export function zhSummary(tool: Tool): string {
  if (tool.summaryZh?.trim()) return tool.summaryZh.trim();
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
  { a: "google-veo", b: "kling-o1" },
  { a: "runway-aleph", b: "google-veo" },
  { a: "hailuo-ai", b: "kling-o1" },
  { a: "elevenlabs", b: "heygen" },
  { a: "synthesia", b: "heygen" },
  { a: "akool", b: "heygen" },
  { a: "fal-ai", b: "shotstack" },
  { a: "comfyui-mcp", b: "fal-ai" },
  { a: "mcp-for-blender", b: "manim-mcp" },
];

export const curatedComparePairs: ComparePair[] = pairSeeds.filter((p) => bySlug.has(p.a) && bySlug.has(p.b));
const curatedPairSlugSet = new Set(curatedComparePairs.map((p) => compareSlug(p.a, p.b)));

export function isCuratedPair(slug: string): boolean {
  return curatedPairSlugSet.has(slug);
}

const PRIORITY_COMPARE_SLUGS = new Set([
  "kling-o1",
  "klap",
  "vizard",
  "submagic",
  "opus-clip",
  "kapwing",
  "captions",
  "remotion",
  "hyperframes",
  "motion-canvas",
  "descript",
  "riverside",
  "eddie",
  "runway-aleph",
  "google-veo",
  "hailuo-ai",
  "heygen",
  "akool",
  "synthesia",
  "shotstack",
  "creatomate",
  "davinci-resolve-mcp",
  "premiere-mcp",
  "ffmpeg-mcp",
  "auto-editor",
  "gling",
  "timebolt",
]);

const NLE_EXPORT_FORMATS = new Set(["xml-premiere", "fcpxml", "edl", "xml", "premiere", "resolve", "fcp", "avid"]);

function pairKey(a: string, b: string): string {
  return [a, b].toSorted().join(":");
}

function comparePriorityRank(tool: Tool): number {
  let rank = score(tool) * 3;
  if (PRIORITY_COMPARE_SLUGS.has(tool.slug)) rank += 80;
  if (isAffiliateTool(tool.slug)) rank += 30;
  if (tool.controlSurface.includes("mcp")) rank += 10;
  if (tool.controlSurface.includes("api")) rank += 8;
  if (tool.exports.some((e) => NLE_EXPORT_FORMATS.has(e))) rank += 8;
  return rank;
}

const TARGET_INDEXED_PAIRS = 260;

/**
 * Deterministic high-intent same-hub comparison pairs (target 240–280).
 * Keeps all 24 curated pairSeeds intact, deduplicates a-vs-b / b-vs-a,
 * and pairs tools sharing >= 1 hub with score(a) >= 2 && score(b) >= 2.
 */
export const indexedComparePairs: ComparePair[] = (() => {
  const seen = new Set<string>();
  const result: ComparePair[] = [];
  const appearances = new Map<string, number>();
  const hubCounts = new Map<string, number>();

  const record = (a: string, b: string) => {
    const key = pairKey(a, b);
    if (seen.has(key)) return;
    seen.add(key);
    result.push({ a, b });
    appearances.set(a, (appearances.get(a) ?? 0) + 1);
    appearances.set(b, (appearances.get(b) ?? 0) + 1);
    const primaryHub = bySlug.get(a)?.categories[0];
    if (primaryHub) hubCounts.set(primaryHub, (hubCounts.get(primaryHub) ?? 0) + 1);
  };

  for (const p of curatedComparePairs) {
    record(p.a, p.b);
  }

  const eligible = tools.filter((t) => score(t) >= 2);
  const candidates: Array<{ a: string; b: string; key: string; baseScore: number; primaryHub: string }> = [];

  for (let i = 0; i < eligible.length; i++) {
    for (let j = i + 1; j < eligible.length; j++) {
      const t1 = eligible[i];
      const t2 = eligible[j];
      const key = pairKey(t1.slug, t2.slug);
      if (seen.has(key)) continue;
      const sharedHubs = t1.categories.filter((c) => t2.categories.includes(c)).length;
      if (sharedHubs === 0) continue;
      const sharedCtrl = t1.controlSurface.filter((c) => t2.controlSurface.includes(c)).length;
      const r1 = comparePriorityRank(t1);
      const r2 = comparePriorityRank(t2);
      const [a, b] = r1 > r2 || (r1 === r2 && t1.slug.localeCompare(t2.slug) < 0) ? [t1, t2] : [t2, t1];
      const baseScore = r1 + r2 + sharedHubs * 20 + sharedCtrl * 5;
      candidates.push({
        a: a.slug,
        b: b.slug,
        key,
        baseScore,
        primaryHub: a.categories[0] ?? "",
      });
    }
  }

  const remaining = candidates.toSorted((x, y) => y.baseScore - x.baseScore || x.key.localeCompare(y.key));

  while (result.length < TARGET_INDEXED_PAIRS && remaining.length > 0) {
    let bestIdx = 0;
    let bestEff = -Infinity;
    for (let i = 0; i < remaining.length; i++) {
      const c = remaining[i];
      const penalty = ((appearances.get(c.a) ?? 0) + (appearances.get(c.b) ?? 0)) * 18;
      const hubBoost = (hubCounts.get(c.primaryHub) ?? 0) < 10 ? 35 : 0;
      const eff = c.baseScore - penalty + hubBoost;
      if (eff > bestEff || (eff === bestEff && c.key.localeCompare(remaining[bestIdx].key) < 0)) {
        bestEff = eff;
        bestIdx = i;
      }
    }
    const [chosen] = remaining.splice(bestIdx, 1);
    record(chosen.a, chosen.b);
  }

  return result;
})();

const indexedPairSlugSet = new Set(indexedComparePairs.map((p) => compareSlug(p.a, p.b)));

export function isIndexedPair(slug: string): boolean {
  return indexedPairSlugSet.has(slug);
}

// Keep all indexed comparisons, then give any remaining unpaired tools (e.g. score < 2)
// their closest catalog match (rendered with noindex until enriched).
export const comparePairs: ComparePair[] = (() => {
  const pairs = [...indexedComparePairs];
  const paired = new Set(pairs.flatMap((p) => [p.a, p.b]));
  for (const tool of tools.toSorted((a, b) => a.slug.localeCompare(b.slug))) {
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

/** Comparison rows in the same order /compare and /zh/compare render them. */
export function compareIndexEntries(): Array<{ name: string; path: string }> {
  const { sections, rest } = compareIndexSections();
  return [...sections.flatMap((section) => section.pairs), ...rest].map((pair) => ({
    name: `${getTool(pair.a)?.name} vs ${getTool(pair.b)?.name}`,
    path: `/compare/${compareSlug(pair.a, pair.b)}`,
  }));
}

/** Same hub grouping /compare and /zh/compare render: first tool’s hub, then any leftover pairs. */
export function compareIndexSections(): { sections: Array<{ hub: Hub; pairs: ComparePair[] }>; rest: ComparePair[] } {
  const grouped = new Set<string>();
  const sections = hubs
    .map((hub) => {
      const pairs = comparePairs.filter((pair) => {
        const slug = compareSlug(pair.a, pair.b);
        if (grouped.has(slug)) return false;
        if (getTool(pair.a)?.categories[0] !== hub.slug) return false;
        grouped.add(slug);
        return true;
      });
      return { hub, pairs };
    })
    .filter((section) => section.pairs.length > 0);
  const rest = comparePairs.filter((pair) => !grouped.has(compareSlug(pair.a, pair.b)));
  return { sections, rest };
}

export function getPair(slug: string): { a: Tool; b: Tool } | undefined {
  const pair = comparePairs.find((p) => compareSlug(p.a, p.b) === slug);
  if (!pair) return undefined;
  return { a: bySlug.get(pair.a)!, b: bySlug.get(pair.b)! };
}

export function relatedPairs(tool: Tool): ComparePair[] {
  return comparePairs.filter((p) => p.a === tool.slug || p.b === tool.slug);
}

/** Up to `limit` related indexed comparisons for a given pair (a vs b). */
export function relatedComparePairs(a: Tool, b: Tool, limit = 8): ComparePair[] {
  const currentKey = pairKey(a.slug, b.slug);
  const aHubs = new Set(a.categories);
  const bHubs = new Set(b.categories);
  const pool = indexedComparePairs.filter((p) => pairKey(p.a, p.b) !== currentKey);

  const aPairs: ComparePair[] = [];
  const bPairs: ComparePair[] = [];
  const hubPairs: ComparePair[] = [];

  for (const p of pool) {
    if (p.a === a.slug || p.b === a.slug) {
      aPairs.push(p);
    } else if (p.a === b.slug || p.b === b.slug) {
      bPairs.push(p);
    } else {
      const ta = bySlug.get(p.a);
      const tb = bySlug.get(p.b);
      if (
        ta?.categories.some((c) => aHubs.has(c) || bHubs.has(c)) ||
        tb?.categories.some((c) => aHubs.has(c) || bHubs.has(c))
      ) {
        hubPairs.push(p);
      }
    }
  }

  const out: ComparePair[] = [];
  const used = new Set<string>();
  const pushPair = (p: ComparePair) => {
    const slug = compareSlug(p.a, p.b);
    if (used.has(slug) || out.length >= limit) return;
    used.add(slug);
    out.push(p);
  };

  // Interleave pairs involving A and B first for balanced internal linking
  const maxAB = Math.max(aPairs.length, bPairs.length);
  for (let i = 0; i < maxAB && out.length < limit; i++) {
    if (i < aPairs.length) pushPair(aPairs[i]);
    if (i < bPairs.length) pushPair(bPairs[i]);
  }
  for (const p of hubPairs) {
    if (out.length >= limit) break;
    pushPair(p);
  }
  return out;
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
    .toSorted((a, b) => b.shared - a.shared || score(b.other) - score(a.other))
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
    if (tool.summaryZh?.trim()) {
      out.push({ path: `/zh/tools/${tool.slug}`, priority: 0.6, changeFrequency: "weekly" });
    }
    out.push({ path: `/alternatives/${tool.slug}`, priority: 0.5, changeFrequency: "weekly" });
  }
  for (const pair of indexedComparePairs) {
    out.push({ path: `/compare/${compareSlug(pair.a, pair.b)}`, priority: 0.6, changeFrequency: "weekly" });
  }
  for (const path of marketIndexablePaths()) {
    out.push({ path, priority: 0.7, changeFrequency: "weekly" });
  }
  return out;
}
