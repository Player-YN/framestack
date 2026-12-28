/**
 * Tier-1 `<10ms` Client-Side Search Engine (MiniSearch + `Uint32Array` Bitset Facets).
 *
 * - 0 Serverless Function invocations per searcher (loads static CDN `/search/index-{locale}.json`).
 * - `<0.3ms` disjunctive facet counts across all 8 facets via bitwise AND + popcount32.
 * - Bilingual EN/ZH synonym expansion, fuzzy matching (ASCII only), grouped spotlight results,
 *   matched-token highlighting, and typo suggestions.
 * - Supports optional live `<3 KB` Blob CDN override delta patching (`applyOverridesDelta`).
 */
import MiniSearch, { type AsPlainObject } from "minisearch";
import type { FacetKey, FilterState } from "@/lib/filter-core";
import {
  expandQueryTerms,
  isCjkToken,
  normalizeQueryText,
  tokenizeBilingual,
} from "@/lib/search-synonyms";

export interface SearchCard {
  slug: string;
  name: string;
  host: string;
  categories: string[];
  thumb: string | null;
  youtube: boolean;
  verifiedCount: number;
  freeTier: boolean | null;
  openSource: boolean;
  controlSurface: string[];
  exports: string[];
  autonomy: string | null;
  hosting: string[];
  pricingModel: string[];
  summary: string;
  promoCode?: string | null;
  promoText?: string | null;
}

export interface SearchWorkflowPreset {
  id: string;
  title: string;
  titleZh: string;
  goal: string;
  goalZh: string;
  slugs: string[];
  tags: string[];
}

export interface SearchIndexPayload {
  version: number;
  locale: string;
  toolCount: number;
  bitWords: number;
  cards: SearchCard[];
  facetBits: Record<FacetKey, Record<string, number[]>>;
  comparePairs: Array<[string, string]>;
  workflows: SearchWorkflowPreset[];
  miniSearch: AsPlainObject;
}

export interface SearchLocaleOverlay {
  locale: string;
  summaries?: Record<string, string>;
  hubLabels?: Record<string, string>;
}

export interface ToolOverrideDeltaEntry {
  tagline?: string | null;
  taglineZh?: string | null;
  promoCode?: string | null;
  promoText?: string | null;
}

export interface SearchMatchItem {
  card: SearchCard;
  score: number;
  matchedTokens: string[];
  matchKind: "exact" | "prefix" | "literal" | "synonym" | "fuzzy";
}

export interface SearchCompareHit {
  slug: string;
  a: SearchCard;
  b: SearchCard;
  score: number;
}

export interface GroupedSearchResult {
  query: string;
  elapsedMs: number;
  total: number;
  topMatch: SearchMatchItem | null;
  tools: SearchMatchItem[];
  mcpServers: SearchMatchItem[];
  agentSkills: SearchMatchItem[];
  compares: SearchCompareHit[];
  workflows: SearchWorkflowPreset[];
  facetCounts: Record<FacetKey, Record<string, number>>;
  didYouMean: string | null;
}

const ALL_FACET_KEYS: readonly FacetKey[] = [
  "control",
  "autonomy",
  "ops",
  "export",
  "hosting",
  "pricing",
  "free",
  "oss",
];

const MINISEARCH_LOAD_OPTIONS = {
  idField: "id",
  fields: ["name", "meta", "summary"],
  storeFields: [],
  tokenize: (text: string) => tokenizeBilingual(text),
  processTerm: (term: string) => term,
};

/** Fast 32-bit SWAR Hamming weight (popcount). */
function popcount32(x: number): number {
  let v = x - ((x >>> 1) & 0x55555555);
  v = (v & 0x33333333) + ((v >>> 2) & 0x33333333);
  return (((v + (v >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24;
}

function countBits(arr: Uint32Array): number {
  let total = 0;
  for (let i = 0; i < arr.length; i++) {
    total += popcount32(arr[i]);
  }
  return total;
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const prev = new Uint16Array(n + 1);
  const curr = new Uint16Array(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    prev.set(curr);
  }
  return prev[n];
}

export class FrameStackSearchEngine {
  readonly locale: string;
  readonly bitWords: number;
  readonly cards: SearchCard[];
  readonly cardBySlug: Map<string, SearchCard>;
  readonly indexBySlug: Map<string, number>;
  readonly comparePairs: Array<[string, string]>;
  readonly workflows: SearchWorkflowPreset[];
  readonly hubLabels: Record<string, string>;

  private readonly mini: MiniSearch;
  private readonly facetBitArrays: Record<FacetKey, Record<string, Uint32Array>>;
  private readonly allMask: Uint32Array;

  constructor(payload: SearchIndexPayload, overlay?: SearchLocaleOverlay | null) {
    this.locale = overlay?.locale ?? payload.locale;
    this.bitWords = payload.bitWords || Math.ceil(payload.cards.length / 32);
    this.hubLabels = overlay?.hubLabels ?? {};
    this.comparePairs = payload.comparePairs ?? [];
    this.workflows = payload.workflows ?? [];

    const summaryOverlay = overlay?.summaries ?? {};
    this.cards = payload.cards.map((card) => {
      const over = summaryOverlay[card.slug];
      return over ? { ...card, summary: over } : { ...card };
    });

    this.cardBySlug = new Map();
    this.indexBySlug = new Map();
    for (let i = 0; i < this.cards.length; i++) {
      this.cardBySlug.set(this.cards[i].slug, this.cards[i]);
      this.indexBySlug.set(this.cards[i].slug, i);
    }

    this.mini = MiniSearch.loadJS(payload.miniSearch, MINISEARCH_LOAD_OPTIONS);

    // Pre-convert packed bitmasks into native Uint32Array for <0.3ms bitwise ops
    this.facetBitArrays = {} as Record<FacetKey, Record<string, Uint32Array>>;
    for (const key of ALL_FACET_KEYS) {
      const src = payload.facetBits?.[key] ?? {};
      const dest: Record<string, Uint32Array> = {};
      for (const [val, nums] of Object.entries(src)) {
        const u32 = new Uint32Array(this.bitWords);
        for (let w = 0; w < this.bitWords && w < nums.length; w++) {
          u32[w] = nums[w] >>> 0;
        }
        dest[val] = u32;
      }
      this.facetBitArrays[key] = dest;
    }

    this.allMask = new Uint32Array(this.bitWords);
    for (let i = 0; i < this.cards.length; i++) {
      this.allMask[i >>> 5] |= 1 << (i & 31);
    }
  }

  /** Patch live founder tagline/promo overrides from `<3 KB` Blob CDN delta in `<1ms`. */
  applyOverridesDelta(delta: Record<string, ToolOverrideDeltaEntry>): number {
    let patched = 0;
    const isZh = this.locale === "zh";
    for (const [slug, entry] of Object.entries(delta)) {
      const idx = this.indexBySlug.get(slug);
      if (idx === undefined) continue;
      const card = this.cards[idx];
      const nextSummary = isZh ? (entry.taglineZh || entry.tagline) : entry.tagline;
      if (nextSummary) card.summary = nextSummary;
      if (entry.promoCode !== undefined) card.promoCode = entry.promoCode;
      if (entry.promoText !== undefined) card.promoText = entry.promoText;
      patched += 1;
    }
    return patched;
  }

  /** Build bitset mask for all active facets, optionally skipping one facet for disjunctive counts. */
  private buildFilterMask(filters: FilterState, skipFacet?: FacetKey): Uint32Array {
    const mask = new Uint32Array(this.allMask);
    for (const key of ALL_FACET_KEYS) {
      if (key === skipFacet) continue;
      const selected = filters[key];
      if (!selected || selected.length === 0) continue;
      const facetMap = this.facetBitArrays[key];
      const union = new Uint32Array(this.bitWords);
      let anyKnown = false;
      for (const val of selected) {
        const bits = facetMap?.[val];
        if (!bits) continue;
        anyKnown = true;
        for (let w = 0; w < this.bitWords; w++) {
          union[w] |= bits[w];
        }
      }
      if (!anyKnown) {
        mask.fill(0);
        return mask;
      }
      for (let w = 0; w < this.bitWords; w++) {
        mask[w] &= union[w];
      }
    }
    return mask;
  }

  /** Compute live disjunctive facet counts across all 8 facets in `<0.3ms`. */
  computeFacetCounts(
    queryMask: Uint32Array | null,
    filters: FilterState = {},
  ): Record<FacetKey, Record<string, number>> {
    const out = {} as Record<FacetKey, Record<string, number>>;
    const scratch = new Uint32Array(this.bitWords);

    for (const key of ALL_FACET_KEYS) {
      const baseMask = this.buildFilterMask(filters, key);
      if (queryMask) {
        for (let w = 0; w < this.bitWords; w++) {
          baseMask[w] &= queryMask[w];
        }
      }
      const counts: Record<string, number> = {};
      const facetMap = this.facetBitArrays[key];
      for (const [val, valBits] of Object.entries(facetMap)) {
        for (let w = 0; w < this.bitWords; w++) {
          scratch[w] = baseMask[w] & valBits[w];
        }
        counts[val] = countBits(scratch);
      }
      out[key] = counts;
    }

    return out;
  }

  /** Suggest closest tool name or indexed term when a query has 0 or very weak matches. */
  private computeTypoSuggestion(rawQuery: string): string | null {
    const q = normalizeQueryText(rawQuery);
    if (!q || q.length < 3 || isCjkToken(q)) return null;

    // 1. Check direct edit distance against tool names & slugs
    let bestName: string | null = null;
    let bestDist = Infinity;
    for (const card of this.cards) {
      const nameNorm = normalizeQueryText(card.name);
      const slugNorm = card.slug.replace(/-/g, " ");
      const maxAllowed = q.length >= 6 ? 2 : 1;
      const d1 = Math.abs(nameNorm.length - q.length) <= maxAllowed ? levenshtein(q, nameNorm) : 99;
      const d2 = Math.abs(slugNorm.length - q.length) <= maxAllowed ? levenshtein(q, slugNorm) : 99;
      const dist = Math.min(d1, d2);
      if (dist > 0 && dist <= maxAllowed && dist < bestDist) {
        bestDist = dist;
        bestName = card.name;
      }
    }
    if (bestName) return bestName;

    // 2. Fallback to MiniSearch autoSuggest
    const suggestions = this.mini.autoSuggest(q, {
      fuzzy: (term) => (term.length > 6 ? 2 : term.length > 3 ? 1 : 0),
      prefix: true,
    });
    if (suggestions.length > 0 && suggestions[0].suggestion !== q) {
      return suggestions[0].suggestion;
    }
    return null;
  }

  /**
   * Execute `<10ms` Tier-1 search with synonym expansion, weighted BM25+, fuzzy matching,
   * disjunctive `Uint32Array` bitset facets, and grouped spotlight sections.
   */
  search(
    rawQuery: string,
    options: { filters?: FilterState; limit?: number } = {},
  ): GroupedSearchResult {
    const t0 = typeof performance !== "undefined" ? performance.now() : Date.now();
    const filters = options.filters ?? {};
    const limit = options.limit ?? 24;
    const normalized = normalizeQueryText(rawQuery);
    const activeFilterMask = this.buildFilterMask(filters);

    // Empty query: return filter-matched tools ranked by verifiedCount (editorial firewall!)
    if (!normalized) {
      const facetCounts = this.computeFacetCounts(null, filters);
      const matched: SearchMatchItem[] = [];
      for (let i = 0; i < this.cards.length; i++) {
        if ((activeFilterMask[i >>> 5] & (1 << (i & 31))) === 0) continue;
        matched.push({
          card: this.cards[i],
          score: this.cards[i].verifiedCount * 10,
          matchedTokens: [],
          matchKind: "literal",
        });
      }
      const elapsedMs = Number(
        ((typeof performance !== "undefined" ? performance.now() : Date.now()) - t0).toFixed(2),
      );
      return {
        query: "",
        elapsedMs,
        total: matched.length,
        topMatch: matched[0] ?? null,
        tools: matched.slice(0, limit),
        mcpServers: matched
          .filter((m) => m.card.controlSurface.includes("mcp") || m.card.categories.includes("mcp-servers"))
          .slice(0, 6),
        agentSkills: matched
          .filter((m) => m.card.controlSurface.includes("skill") || m.card.categories.includes("agent-skills"))
          .slice(0, 6),
        compares: this.buildCompareHits(matched.slice(0, 12), ""),
        workflows: this.workflows.slice(0, 4),
        facetCounts,
        didYouMean: null,
      };
    }

    const { primary, expanded } = expandQueryTerms(normalized);
    const scoreMap = new Map<
      number,
      { score: number; matchedTokens: Set<string>; matchKind: SearchMatchItem["matchKind"] }
    >();

    const boostWeights = {
      name: 6.0,
      meta: 3.5,
      summary: 1.5,
    };

    const mergeHits = (
      hits: Array<{ id: number; score: number; terms: string[] }>,
      multiplier: number,
      kind: SearchMatchItem["matchKind"],
    ) => {
      for (const h of hits) {
        const idx = Number(h.id);
        if (!Number.isInteger(idx) || idx < 0 || idx >= this.cards.length) continue;
        const scaled = h.score * multiplier;
        const existing = scoreMap.get(idx);
        if (!existing) {
          scoreMap.set(idx, {
            score: scaled,
            matchedTokens: new Set(h.terms || []),
            matchKind: kind,
          });
        } else {
          existing.score = Math.max(existing.score, scaled) + Math.min(existing.score, scaled) * 0.25;
          for (const t of h.terms || []) existing.matchedTokens.add(t);
          if (kind === "literal" && existing.matchKind !== "exact" && existing.matchKind !== "prefix") {
            existing.matchKind = "literal";
          }
        }
      }
    };

    // Step 1: Primary AND query (exact/prefix, no fuzzy yet so literal hits dominate)
    if (primary.length > 0) {
      const strictHits = this.mini.search(primary.join(" "), {
        combineWith: "AND",
        prefix: (term) => !isCjkToken(term),
        fuzzy: false,
        boost: boostWeights,
      });
      mergeHits(strictHits as Array<{ id: number; score: number; terms: string[] }>, 1.0, "literal");
    }

    // Step 2: Bilingual synonym expansion (0.75x multiplier vs literal)
    if (expanded.length > 0) {
      const synHits = this.mini.search(expanded.join(" "), {
        combineWith: "OR",
        prefix: (term) => !isCjkToken(term),
        fuzzy: false,
        boost: boostWeights,
      });
      mergeHits(synHits as Array<{ id: number; score: number; terms: string[] }>, 0.75, "synonym");
    }

    // Step 3: Fuzzy / OR fallback for typos (ASCII len > 3 only; never edit-distance short CJK!)
    if (scoreMap.size < 5 && primary.length > 0) {
      const fuzzyHits = this.mini.search(primary.join(" "), {
        combineWith: "OR",
        prefix: (term) => !isCjkToken(term),
        fuzzy: (term) => (isCjkToken(term) ? false : term.length > 6 ? 2 : term.length > 3 ? 1 : false),
        boost: boostWeights,
      });
      mergeHits(fuzzyHits as Array<{ id: number; score: number; terms: string[] }>, 0.55, "fuzzy");
    }

    // Step 4: Exact/prefix title/slug boosts + deterministic evidence tie-break (never sponsors!)
    const queryMask = new Uint32Array(this.bitWords);
    const allRanked: SearchMatchItem[] = [];

    for (const [idx, entry] of scoreMap.entries()) {
      queryMask[idx >>> 5] |= 1 << (idx & 31);
      if ((activeFilterMask[idx >>> 5] & (1 << (idx & 31))) === 0) continue;

      const card = this.cards[idx];
      const nameNorm = normalizeQueryText(card.name);
      const slugNorm = card.slug.toLowerCase();
      const slugSpaced = slugNorm.replace(/-/g, " ");

      let totalScore = entry.score;
      let kind = entry.matchKind;

      if (nameNorm === normalized || slugNorm === normalized || slugSpaced === normalized) {
        totalScore += 2000;
        kind = "exact";
        entry.matchedTokens.add(normalized);
      } else if (
        nameNorm.startsWith(normalized) ||
        slugNorm.startsWith(normalized) ||
        slugSpaced.startsWith(normalized)
      ) {
        totalScore += 1200;
        if (kind !== "exact") kind = "prefix";
        entry.matchedTokens.add(normalized);
      }

      // Editorial-firewall deterministic tie-breaker: verified vendor evidence count
      totalScore += Math.min(card.verifiedCount, 25) * 1.5;

      allRanked.push({
        card,
        score: Number(totalScore.toFixed(2)),
        matchedTokens: [...entry.matchedTokens],
        matchKind: kind,
      });
    }

    allRanked.sort(
      (a, b) =>
        b.score - a.score ||
        b.card.verifiedCount - a.card.verifiedCount ||
        a.card.name.localeCompare(b.card.name),
    );

    const facetCounts = this.computeFacetCounts(queryMask, filters);
    const mcpServers = allRanked
      .filter((m) => m.card.controlSurface.includes("mcp") || m.card.categories.includes("mcp-servers"))
      .slice(0, 6);
    const agentSkills = allRanked
      .filter((m) => m.card.controlSurface.includes("skill") || m.card.categories.includes("agent-skills"))
      .slice(0, 6);
    const compares = this.buildCompareHits(allRanked.slice(0, 14), normalized);
    const workflows = this.matchWorkflows(normalized, primary, expanded);
    const didYouMean =
      allRanked.length === 0 || (allRanked[0].matchKind === "fuzzy" && allRanked[0].score < 40)
        ? this.computeTypoSuggestion(normalized)
        : null;

    const elapsedMs = Number(
      ((typeof performance !== "undefined" ? performance.now() : Date.now()) - t0).toFixed(2),
    );

    return {
      query: rawQuery,
      elapsedMs,
      total: allRanked.length,
      topMatch: allRanked[0] ?? null,
      tools: allRanked.slice(0, limit),
      mcpServers,
      agentSkills,
      compares,
      workflows,
      facetCounts,
      didYouMean,
    };
  }

  private buildCompareHits(topTools: SearchMatchItem[], normalizedQuery: string): SearchCompareHit[] {
    const scoreBySlug = new Map(topTools.map((m) => [m.card.slug, m.score]));
    const isVsQuery = /\bvs\b|对比|比较/.test(normalizedQuery);
    const out: SearchCompareHit[] = [];

    for (const [aSlug, bSlug] of this.comparePairs) {
      const a = this.cardBySlug.get(aSlug);
      const b = this.cardBySlug.get(bSlug);
      if (!a || !b) continue;
      const sa = scoreBySlug.get(aSlug) ?? 0;
      const sb = scoreBySlug.get(bSlug) ?? 0;
      if (normalizedQuery && sa === 0 && sb === 0) continue;
      const pairScore = sa + sb + (sa > 0 && sb > 0 ? 500 : 0) + (isVsQuery ? 250 : 0);
      out.push({ slug: `${aSlug}-vs-${bSlug}`, a, b, score: pairScore });
    }

    out.sort((x, y) => y.score - x.score || x.slug.localeCompare(y.slug));
    return out.slice(0, 5);
  }

  private matchWorkflows(
    normalizedQuery: string,
    primary: string[],
    expanded: string[],
  ): SearchWorkflowPreset[] {
    const terms = new Set([...primary, ...expanded]);
    const scored = this.workflows
      .map((wf) => {
        const hay = normalizeQueryText(
          `${wf.title} ${wf.titleZh} ${wf.goal} ${wf.goalZh} ${wf.tags.join(" ")} ${wf.slugs.join(" ")}`,
        );
        let hits = 0;
        for (const t of terms) {
          if (t.length >= 2 && hay.includes(t)) hits += 1;
        }
        if (normalizedQuery && hay.includes(normalizedQuery)) hits += 3;
        return { wf, hits };
      })
      .filter((x) => x.hits > 0)
      .sort((a, b) => b.hits - a.hits);

    return scored.slice(0, 3).map((x) => x.wf);
  }
}

export function createSearchEngineFromPayload(
  payload: SearchIndexPayload,
  overlay?: SearchLocaleOverlay | null,
): FrameStackSearchEngine {
  return new FrameStackSearchEngine(payload, overlay);
}

const enginePromiseCache = new Map<string, Promise<FrameStackSearchEngine>>();

/**
 * Browser loader with promise deduplication & immutable static CDN caching.
 * Loads `/search/index-zh.json` for `zh`, `/search/index-en.json` for `en`,
 * and `/search/index-en.json` + `/search/overlay-{locale}.json` for all other 20 locales.
 */
export function loadSearchEngine(
  locale = "en",
  options: { baseUrl?: string; deltaUrl?: string } = {},
): Promise<FrameStackSearchEngine> {
  const key = `${locale}|${options.baseUrl ?? ""}|${options.deltaUrl ?? ""}`;
  const cached = enginePromiseCache.get(key);
  if (cached) return cached;

  const base = (options.baseUrl ?? "").replace(/\/$/, "");
  const primaryLocale = locale === "zh" ? "zh" : "en";
  const needsOverlay = locale !== "en" && locale !== "zh";

  const promise = (async () => {
    const indexRes = await fetch(`${base}/search/index-${primaryLocale}.json`, {
      cache: "force-cache",
    });
    if (!indexRes.ok) {
      throw new Error(`Failed to load static search index (${indexRes.status})`);
    }
    const payload = (await indexRes.json()) as SearchIndexPayload;

    let overlay: SearchLocaleOverlay | null = null;
    if (needsOverlay) {
      try {
        const overlayRes = await fetch(`${base}/search/overlay-${locale}.json`, {
          cache: "force-cache",
        });
        if (overlayRes.ok) {
          overlay = (await overlayRes.json()) as SearchLocaleOverlay;
        }
      } catch {
        overlay = null;
      }
    }

    const engine = new FrameStackSearchEngine(payload, overlay);

    if (options.deltaUrl) {
      try {
        const deltaRes = await fetch(options.deltaUrl, { cache: "no-cache" });
        if (deltaRes.ok) {
          const delta = (await deltaRes.json()) as Record<string, ToolOverrideDeltaEntry>;
          engine.applyOverridesDelta(delta);
        }
      } catch {
        // Non-blocking delta failure never degrades search
      }
    }

    return engine;
  })().catch((err) => {
    enginePromiseCache.delete(key);
    throw err;
  });

  enginePromiseCache.set(key, promise);
  return promise;
}
