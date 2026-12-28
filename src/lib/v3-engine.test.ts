import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { gzipSync } from "node:zlib";
import robots from "@/app/robots";
import { hubs, tools } from "@/lib/catalog";
import { checkFounderDomainMatch, EDITORIAL_PROTECTED_FIELDS, FOUNDER_EDITABLE_FIELDS } from "@/lib/founder-auth";
import { getPairedTools, getSimilarTools, getToolNeighbors } from "@/lib/neighbors";
import { formatOfferRange } from "@/lib/plans";
import { l2Normalize, runRecommendEngine, validateGroundedSlugs } from "@/lib/recommend-engine";
import { createSearchEngineFromPayload, type SearchIndexPayload } from "@/lib/search-engine";
import { expandQueryTerms, tokenizeBilingual } from "@/lib/search-synonyms";
import { getSlotAvailabilityMatrix, slotAvailability } from "@/lib/sponsors";
import { decodeStackToken, encodeStackToken, resolveStackById, validateStackSlugs } from "@/lib/stack-codec";
import { assertSafeFetchTarget, assertSameOrigin, isBotUserAgent } from "@/lib/url-safety";

const ROOT = process.cwd();
const EN_INDEX_PATH = path.join(ROOT, "public/search/index-en.json");
const ZH_INDEX_PATH = path.join(ROOT, "public/search/index-zh.json");

const enPayload = JSON.parse(readFileSync(EN_INDEX_PATH, "utf8")) as SearchIndexPayload;
const zhPayload = JSON.parse(readFileSync(ZH_INDEX_PATH, "utf8")) as SearchIndexPayload;
const enEngine = createSearchEngineFromPayload(enPayload);
const zhEngine = createSearchEngineFromPayload(zhPayload);

test("static precompiled search indexes meet strict gzip size budgets (<45 KB EN, <48 KB ZH)", () => {
  const enGz = gzipSync(readFileSync(EN_INDEX_PATH), { level: 9 }).byteLength;
  const zhGz = gzipSync(readFileSync(ZH_INDEX_PATH), { level: 9 }).byteLength;
  assert.ok(enGz < 45 * 1024, `index-en.json gzipped size ${enGz} exceeds 45 KB`);
  assert.ok(zhGz < 48 * 1024, `index-zh.json gzipped size ${zhGz} exceeds 48 KB`);
  assert.equal(enPayload.cards.length, tools.length);
  assert.equal(zhPayload.cards.length, tools.length);
});

test("EN/ZH bilingual tokenizer & bidirectional synonym expansion work across key editing domains", () => {
  const tokZh = tokenizeBilingual("达芬奇自动去气口加双语字幕");
  assert.ok(tokZh.includes("达芬奇"));
  assert.ok(tokZh.includes("去气口"));
  assert.ok(tokZh.includes("双语字幕"));

  const expSilence = expandQueryTerms("去气口 无水印");
  assert.ok(expSilence.expanded.includes("silence-removal"));
  assert.ok(expSilence.expanded.includes("open-source"));

  const expLipSync = expandQueryTerms("口播 对口型");
  assert.ok(expLipSync.expanded.includes("lip-sync") || expLipSync.expanded.includes("avatar"));

  const expResolve = expandQueryTerms("达芬奇");
  assert.ok(expResolve.expanded.includes("davinci"));
  assert.ok(expResolve.expanded.includes("resolve"));
});

test("MiniSearch EN & ZH queries return accurate grouped results, highlights, and typo suggestions", () => {
  const resEn = enEngine.search("auto-editor");
  assert.ok(resEn.topMatch);
  assert.equal(resEn.topMatch.card.slug, "auto-editor");
  assert.equal(resEn.topMatch.matchKind, "exact");
  assert.ok(resEn.elapsedMs < 50, `expected fast search, got ${resEn.elapsedMs}ms`);

  const resZhSilence = zhEngine.search("去静音 开源");
  assert.ok(resZhSilence.total > 0);
  assert.ok(
    resZhSilence.tools.some((t) => t.card.slug === "auto-editor"),
    "expected auto-editor for ZH query '去静音 开源'",
  );

  const resZhResolve = zhEngine.search("达芬奇");
  assert.ok(resZhResolve.total > 0);
  assert.ok(
    resZhResolve.tools.some((t) => t.card.exports.includes("resolve") || t.card.slug.includes("resolve")),
    "expected DaVinci Resolve compatible tool for '达芬奇'",
  );

  const resMcp = enEngine.search("mcp");
  assert.ok(resMcp.mcpServers.length > 0);
  assert.ok(resMcp.workflows.length > 0);

  // Typo suggestion test (e.g. "descrpt" -> "Descript")
  const resTypo = enEngine.search("descrpt");
  assert.ok(
    resTypo.tools.some((t) => t.card.slug === "descript") || resTypo.didYouMean?.toLowerCase().includes("descript"),
    "expected fuzzy hit or didYouMean suggestion for 'descrpt'",
  );

  // Live overrides delta patching
  const patchedEngine = createSearchEngineFromPayload(enPayload);
  const patchedCount = patchedEngine.applyOverridesDelta({
    "auto-editor": { tagline: "Updated live tagline", promoCode: "SAVE20" },
  });
  assert.equal(patchedCount, 1);
  assert.equal(patchedEngine.cardBySlug.get("auto-editor")?.promoCode, "SAVE20");
});

test("Uint32Array bitset disjunctive facet counts match exact catalog totals", () => {
  const expectedMcpCount = tools.filter((t) => t.controlSurface.includes("mcp")).length;
  const expectedOssCount = tools.filter((t) => t.openSource).length;
  const expectedMcpAndOss = tools.filter((t) => t.controlSurface.includes("mcp") && t.openSource).length;

  const unfiltered = enEngine.search("");
  assert.equal(unfiltered.facetCounts.control.mcp, expectedMcpCount);
  assert.equal(unfiltered.facetCounts.oss["1"], expectedOssCount);

  // When filtering by oss=1, control.mcp should reflect MCP & OSS, while oss["1"] stays disjunctive (all OSS)
  const filtered = enEngine.search("", { filters: { oss: ["1"] } });
  assert.equal(filtered.total, expectedOssCount);
  assert.equal(filtered.facetCounts.control.mcp, expectedMcpAndOss);
  assert.equal(filtered.facetCounts.oss["1"], expectedOssCount);
});

test("precomputed neighbors graph returns Top-6 similar and Top-4 complementary stage-paired tools", () => {
  const similar = getSimilarTools("auto-editor", 6);
  assert.ok(similar.length >= 3 && similar.length <= 6);
  assert.ok(similar.every((s) => s.tool.slug !== "auto-editor"));

  const paired = getPairedTools("auto-editor", 4);
  assert.ok(paired.length >= 2 && paired.length <= 4);
  assert.ok(paired.every((p) => p.tool.slug !== "auto-editor" && p.stage.length > 0 && p.handoff.length > 0));

  const combined = getToolNeighbors("descript");
  assert.ok(combined.similar.length > 0);
  assert.ok(combined.pairedWith.length > 0);
});

test("recommend-engine deterministic mode builds honest 3-node pipeline with swap runner-ups & grounded allowlist", async () => {
  // L2 normalization produces unit vector
  const unit = l2Normalize([3, 4, 0]);
  assert.ok(Math.abs(unit[0] - 0.6) < 1e-6);
  assert.ok(Math.abs(unit[1] - 0.8) < 1e-6);
  assert.ok(Math.abs(Math.hypot(...unit) - 1) < 1e-6);

  // Strict candidate allowlist strips invented/hallucinated slugs
  const grounded = validateGroundedSlugs(
    ["auto-editor", "hallucinated-ai-editor-999", "descript", "auto-editor"],
    new Set(["auto-editor", "descript"]),
  );
  assert.deepEqual(grounded, ["auto-editor", "descript"]);

  // Deterministic stack output when GEMINI_API_KEY is explicitly unset (ZERO fake AI!)
  const { result } = await runRecommendEngine(
    {
      mode: "stack",
      query: "free open source silence removal and DaVinci Resolve MCP",
      budget: "free",
      controls: ["mcp", "cli"],
      locale: "en",
    },
    { skipCache: true, geminiApiKey: null },
  );

  assert.equal(result.engine, "deterministic");
  assert.equal(result.mode, "stack");
  assert.ok(result.nodes && result.nodes.length === 3);
  const primarySlugs = new Set(result.nodes.map((n) => n.primary.slug));
  assert.equal(primarySlugs.size, 3, "3 pipeline nodes must select 3 distinct tools");
  for (const node of result.nodes) {
    assert.ok(node.alternatives.length >= 1, `node ${node.step} must include runner-up alternatives for Swap`);
  }
  assert.ok(result.snippets?.mcpJson.includes("mcpServers"));
  assert.ok(result.snippets?.markdown.includes("##"));
  assert.ok(result.cost && typeof result.cost.rangeLabel === "string");
});

test("stack-codec encodes, decodes, validates catalog slugs, and resolves hydrated tools", async () => {
  const token = encodeStackToken({
    title: "Podcast Shorts Automation",
    notes: "Cut silence locally then generate vertical clips",
    useCase: "podcast-shorts",
    locale: "en",
    slugs: ["auto-editor", "descript", "opus-clip"],
    estimatedMonthlyUsd: 19,
  });

  assert.ok(token.startsWith("s_"));
  const decoded = decodeStackToken(token);
  assert.ok(decoded);
  assert.equal(decoded.title, "Podcast Shorts Automation");
  assert.equal(decoded.notes, "Cut silence locally then generate vertical clips");
  assert.equal(decoded.useCase, "podcast-shorts");
  assert.equal(decoded.estimatedMonthlyUsd, 19);
  assert.deepEqual(decoded.slugs, ["auto-editor", "descript", "opus-clip"]);

  const hydrated = await resolveStackById(token);
  assert.ok(hydrated);
  assert.equal(hydrated.tools.length, 3);
  assert.equal(hydrated.tools[0].slug, "auto-editor");

  // Validation rejects unknown slugs or invalid counts
  assert.equal(validateStackSlugs(["auto-editor"]).ok, false);
  assert.equal(validateStackSlugs(["auto-editor", "totally-fake-slug"]).ok, false);
  assert.equal(decodeStackToken("s_invalid_not_base64!!"), null);
});

test("formatOfferRange() and live slot availability matrix reflect exact plans ($9–$499) and 11 hubs", async () => {
  assert.equal(formatOfferRange("sponsor-page"), "$9–$499");
  assert.equal(formatOfferRange("launch"), "$9–$49");
  assert.equal(formatOfferRange("dataset"), "$49–$129");

  assert.equal(slotAvailability("category").capacity, hubs.length);
  assert.equal(slotAvailability("category").capacity, 11);

  const matrix = await getSlotAvailabilityMatrix(new Date("2026-12-28T00:00:00Z"));
  assert.equal(matrix.featured.capacity, 2);
  assert.equal(matrix.featured.slots.length, 2);
  assert.equal(matrix.ribbon.capacity, 1);
  assert.equal(matrix.categories.length, 11);
  assert.equal(matrix.summary.categoryCapacity, 11);
  assert.equal(matrix.summary.totalSlots, 14);
});

test("SSRF assertSafeFetchTarget blocks private/loopback/metadata DNS resolutions & allows public IPs", async () => {
  const blockedLoopback = await assertSafeFetchTarget("https://rebind.example.com", {
    lookupImpl: async () => [{ address: "127.0.0.1", family: 4 }],
  });
  assert.equal(blockedLoopback.ok, false);
  if (!blockedLoopback.ok) assert.equal(blockedLoopback.code, "PRIVATE_IP_BLOCKED");

  const blockedMetadata = await assertSafeFetchTarget("https://meta.example.com", {
    lookupImpl: async () => [{ address: "169.254.169.254", family: 4 }],
  });
  assert.equal(blockedMetadata.ok, false);
  if (!blockedMetadata.ok) assert.equal(blockedMetadata.code, "PRIVATE_IP_BLOCKED");

  const blockedRfc1918 = await assertSafeFetchTarget("https://internal.example.com", {
    lookupImpl: async () => [
      { address: "93.184.216.34", family: 4 },
      { address: "10.0.0.12", family: 4 },
    ],
  });
  assert.equal(blockedRfc1918.ok, false);
  if (!blockedRfc1918.ok) assert.equal(blockedRfc1918.code, "PRIVATE_IP_BLOCKED");

  const blockedIpv6Ula = await assertSafeFetchTarget("https://ula.example.com", {
    lookupImpl: async () => [{ address: "fd12:3456:789a::1", family: 6 }],
  });
  assert.equal(blockedIpv6Ula.ok, false);

  const allowedPublic = await assertSafeFetchTarget("https://example.com/badge", {
    lookupImpl: async () => [{ address: "93.184.216.34", family: 4 }],
  });
  assert.equal(allowedPublic.ok, true);
  if (allowedPublic.ok) assert.deepEqual(allowedPublic.addresses, ["93.184.216.34"]);
});

test("founder domain matching blocks free/shared hosts & robots.ts enforces crawler cost firewall", () => {
  assert.equal(checkFounderDomainMatch("founder@descript.com", "https://www.descript.com/").matched, true);
  assert.equal(checkFounderDomainMatch("dev@gmail.com", "https://www.descript.com/").matched, false);
  assert.equal(checkFounderDomainMatch("dev@github.com", "https://github.com/WyattBlue/auto-editor").matched, false);
  assert.equal(checkFounderDomainMatch("founder@other.com", "https://www.descript.com/").matched, false);

  // Editorial firewall disjointness invariant
  for (const field of FOUNDER_EDITABLE_FIELDS) {
    assert.equal(EDITORIAL_PROTECTED_FIELDS.has(field), false);
  }
  assert.ok(EDITORIAL_PROTECTED_FIELDS.has("controlSurface"));
  assert.ok(EDITORIAL_PROTECTED_FIELDS.has("evidence"));

  // CSRF Origin guard & Bot UA check
  const goodReq = new Request("https://framestack.tools/api/t", {
    method: "POST",
    headers: { origin: "https://framestack.tools", "sec-fetch-site": "same-origin" },
  });
  assert.equal(assertSameOrigin(goodReq).ok, true);

  const badReq = new Request("https://framestack.tools/api/t", {
    method: "POST",
    headers: { origin: "https://evil.example", "sec-fetch-site": "cross-site" },
  });
  assert.equal(assertSameOrigin(badReq).ok, false);

  assert.equal(isBotUserAgent("Mozilla/5.0 (compatible; Bytespider)"), true);
  assert.equal(isBotUserAgent("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36"), false);

  // robots.ts allowlist & cost firewall checks
  const r = robots();
  const rules = Array.isArray(r.rules) ? r.rules : [r.rules];
  const googleRule = rules.find((x) => x.userAgent === "Googlebot");
  const oaiRule = rules.find((x) => x.userAgent === "OAI-SearchBot");
  const bytespiderRule = rules.find((x) => x.userAgent === "Bytespider");
  assert.ok(googleRule && googleRule.allow === "/");
  assert.ok(oaiRule && oaiRule.allow === "/");
  assert.ok(Array.isArray(googleRule?.disallow) && googleRule.disallow.includes("/dashboard"));
  assert.ok(Array.isArray(googleRule?.disallow) && googleRule.disallow.includes("/*?*q="));
  assert.equal(bytespiderRule?.disallow, "/");
});
