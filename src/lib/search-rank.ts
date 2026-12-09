export interface SearchHit {
  slug: string;
  name: string;
  host: string;
  category: string;
  categoryLabel: string;
  summary: string;
  summaryZh?: string;
  controlSurface: string[];
  editOps: string[];
  exports: string[];
  freeTier: boolean | null;
  openSource: boolean;
  verifiedCount: number;
}

const TOKEN_ALIASES: Record<string, string[]> = {
  subtitles: ["captions", "subtitle", "subtitles"],
  subtitle: ["captions", "subtitle", "subtitles"],
  captions: ["captions", "subtitle", "subtitles"],
  resolve: ["resolve", "davinci"],
  davinci: ["resolve", "davinci"],
  premiere: ["premiere", "xml-premiere"],
  fcp: ["fcp", "fcpxml", "final-cut"],
  oss: ["open-source", "oss"],
  "open-source": ["open-source", "oss"],
  opensource: ["open-source", "oss"],
  free: ["free"],
};

function buildHaystack(hit: SearchHit): string {
  return [
    hit.name,
    hit.slug.replace(/-/g, " "),
    hit.slug,
    hit.host,
    hit.category,
    hit.categoryLabel,
    hit.summary,
    hit.summaryZh ?? "",
    ...hit.controlSurface,
    ...hit.editOps,
    ...hit.exports,
    hit.freeTier === true ? "free free-tier" : "",
    hit.openSource ? "open-source oss" : "",
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function tokenMatches(token: string, hay: string, hit: SearchHit): boolean {
  if (token === "free") {
    return hit.freeTier === true || hit.openSource || hay.includes("free");
  }
  const aliases = TOKEN_ALIASES[token];
  if (aliases) {
    return aliases.some((alias) => hay.includes(alias));
  }
  return hay.includes(token);
}

/**
 * Deterministic weighted relevance ranking for Command Palette search.
 * Exact / prefix name hits always outrank partial / body matches.
 */
export function rankSearchHits(hits: readonly SearchHit[], rawQuery: string, limit = 24): { items: SearchHit[]; total: number } {
  const q = rawQuery.trim().toLowerCase();
  if (!q) {
    const top = hits.slice(0, Math.min(limit, 8));
    return { items: top, total: hits.length };
  }

  const tokens = q.split(/\s+/).filter(Boolean);
  const scored: Array<{ hit: SearchHit; score: number }> = [];

  for (const hit of hits) {
    const name = hit.name.toLowerCase();
    const slug = hit.slug.toLowerCase();
    const slugSpaced = slug.replace(/-/g, " ");
    const hay = buildHaystack(hit);

    if (!tokens.every((tok) => tokenMatches(tok, hay, hit))) continue;

    let score = 0;
    if (name === q || slug === q || slugSpaced === q) score += 2000;
    else if (name.startsWith(q) || slug.startsWith(q) || slugSpaced.startsWith(q)) score += 1200;
    else if (name.split(/[\s().\/-]+/).some((w) => w.startsWith(q))) score += 900;
    else if (name.includes(q) || slug.includes(q)) score += 600;

    for (const tok of tokens) {
      if (name === tok || slug === tok) score += 450;
      else if (name.startsWith(tok) || slug.startsWith(tok)) score += 260;
      else if (name.includes(tok) || slug.includes(tok)) score += 160;
      if (hit.controlSurface.includes(tok)) score += 180;
      if (hit.editOps.includes(tok)) score += 110;
      if (hit.exports.some((e) => e.includes(tok))) score += 110;
      if (tok === "free" && hit.freeTier === true) score += 140;
      if ((tok === "oss" || tok === "open" || tok === "open-source") && hit.openSource) score += 140;
    }

    score += Math.min(hit.verifiedCount, 25) * 4;
    scored.push({ hit, score });
  }

  scored.sort((a, b) => b.score - a.score || b.hit.verifiedCount - a.hit.verifiedCount || a.hit.name.localeCompare(b.hit.name));
  return { items: scored.slice(0, limit).map((entry) => entry.hit), total: scored.length };
}
