import assert from "node:assert/strict";
import test from "node:test";
import { getHub, tools } from "./catalog.ts";
import { rankSearchHits, type SearchHit } from "./search-rank.ts";

const hits: SearchHit[] = tools.map((t) => {
  const primaryHub = getHub(t.categories[0]);
  return {
    slug: t.slug,
    name: t.name,
    host: new URL(t.url).hostname.replace(/^www\./, ""),
    category: t.categories[0] ?? "",
    categoryLabel: primaryHub?.title ?? "",
    summary: t.summary,
    summaryZh: t.summaryZh,
    controlSurface: t.controlSurface,
    editOps: t.editOps,
    exports: t.exports,
    freeTier: t.freeTier,
    openSource: t.openSource,
    verifiedCount: Object.keys(t.evidence ?? {}).length,
  };
});

test("exact & prefix brand queries rank the target tool #1", () => {
  for (const [query, expectedSlug] of [
    ["Kling", "kling-o1"],
    ["Remotion", "remotion"],
    ["Descript", "descript"],
    ["ElevenLabs", "elevenlabs"],
    ["Synthesia", "synthesia"],
  ] as const) {
    const res = rankSearchHits(hits, query, 10);
    assert.ok(res.total > 0, `expected hits for ${query}`);
    assert.equal(res.items[0]?.slug, expectedSlug, `expected ${expectedSlug} first for "${query}", got ${res.items[0]?.slug}`);
  }
});

test("broad capability query 'MCP' returns all MCP tools, not capped to a tiny substring set", () => {
  const mcpTools = tools.filter((t) => t.controlSurface.includes("mcp"));
  const res = rankSearchHits(hits, "MCP", 120);
  assert.ok(res.total >= mcpTools.length, `expected at least ${mcpTools.length} MCP hits, got ${res.total}`);
  for (const tool of mcpTools) {
    assert.ok(res.items.some((i) => i.slug === tool.slug), `missing MCP tool ${tool.slug}`);
  }
});

test("multi-token and alias queries return accurate hits", () => {
  const premiereMcp = rankSearchHits(hits, "Premiere MCP", 24);
  assert.ok(premiereMcp.total >= 2, "expected Premiere MCP hits");
  assert.ok(premiereMcp.items.some((i) => i.slug.includes("premiere")));

  const freeApi = rankSearchHits(hits, "free API", 24);
  assert.ok(freeApi.total >= 5, "expected free API hits");

  const subtitles = rankSearchHits(hits, "subtitles", 24);
  assert.ok(subtitles.total >= 5, "expected alias match for subtitles -> captions");
});
