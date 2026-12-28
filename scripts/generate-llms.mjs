#!/usr/bin/env node
/**
 * Regenerates public/llms.txt and public/llms-full.txt from live catalog data:
 *   - src/data/tools.json
 *   - src/data/hubs.ts
 *   - src/data/compare-config.json
 *   - src/lib/best-collections.ts
 *
 * Usage: node scripts/generate-llms.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const require = createRequire(import.meta.url);
const root = new URL("../", import.meta.url);
const read = (rel) => readFileSync(new URL(rel, root), "utf8");

function loadTs(rel, customModules = {}) {
  const mod = { exports: {} };
  const code = ts.transpileModule(read(rel), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  }).outputText;
  const localRequire = (specifier) => {
    if (Object.prototype.hasOwnProperty.call(customModules, specifier)) {
      return customModules[specifier];
    }
    return require(specifier);
  };
  runInNewContext(code, { module: mod, exports: mod.exports, require: localRequire, URL, URLSearchParams });
  return mod.exports;
}

const rawTools = JSON.parse(read("src/data/tools.json"));
const compareConfig = JSON.parse(read("src/data/compare-config.json"));
const { hubs } = loadTs("src/data/hubs.ts");
const i18nConfig = loadTs("src/i18n/config.ts");
const labelsMod = loadTs("src/lib/labels.ts");

const receiptCount = (tool) => Object.keys(tool.evidence ?? {}).length;

const tools = [...rawTools].sort(
  (a, b) => receiptCount(b) - receiptCount(a) || a.name.localeCompare(b.name),
);
const bySlug = new Map(tools.map((t) => [t.slug, t]));

const curatedPairs = (compareConfig.pairSeeds ?? []).filter(
  (p) => bySlug.has(p.a) && bySlug.has(p.b),
);

function compareSlug(a, b) {
  return `${a}-vs-${b}`;
}

function cleanEvidenceSnippet(raw) {
  if (!raw) return undefined;
  let s = String(raw).replace(/\s+/g, " ").trim();
  if (s.length < 48) return undefined;
  if (/\b\d{1,2}:\s*\d{2}\b/.test(s)) return undefined;
  if (/(Features|Pricing|Resources|Login|Sign Up)(?:\s+\1|\s+(?:Features|Pricing|Resources|Login))/i.test(s)) return undefined;
  if (/\b[\w-]+\.(?:mp4|mov|mxf|webm)\b/i.test(s)) return undefined;
  if (/Dubbing\s+Transcription|Work anywhere\s+Web app/i.test(s)) return undefined;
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

function hasEvidence(tool, field, value) {
  const key = value ? `${field}:${value}` : field;
  return cleanEvidenceSnippet(tool.evidence?.[key]);
}

const bestCollectionsMod = loadTs("src/lib/best-collections.ts", {
  "@/config/site": { siteConfig: { url: "https://framestack.tools" } },
  "@/i18n/config": i18nConfig,
  "@/lib/labels": labelsMod,
  "@/lib/catalog": {
    compareSlug,
    curatedComparePairs: curatedPairs,
    getTool: (slug) => bySlug.get(slug),
    hasEvidence,
    score: receiptCount,
    tools,
  },
});

const bestCollections = bestCollectionsMod.getAllBestCollections();

const NLE_EXPORTS = new Set([
  "xml-premiere",
  "fcpxml",
  "edl",
  "xml",
  "premiere",
  "resolve",
  "fcp",
  "avid",
]);

const totalTools = tools.length;
const toolsWithReceipts = tools.filter((t) => receiptCount(t) > 0).length;
const totalReceipts = tools.reduce((sum, t) => sum + receiptCount(t), 0);
const mcpCount = tools.filter((t) => (t.controlSurface ?? []).includes("mcp")).length;
const apiCount = tools.filter((t) => (t.controlSurface ?? []).includes("api")).length;
const cliCount = tools.filter((t) => (t.controlSurface ?? []).includes("cli")).length;
const skillCount = tools.filter((t) => (t.controlSurface ?? []).includes("skill")).length;
const sdkCount = tools.filter((t) => (t.controlSurface ?? []).includes("sdk")).length;
const pluginCount = tools.filter((t) => (t.controlSurface ?? []).includes("plugin")).length;
const nleExportCount = tools.filter((t) => (t.exports ?? []).some((e) => NLE_EXPORTS.has(e))).length;
const ossCount = tools.filter((t) => Boolean(t.openSource)).length;
const freeCount = tools.filter((t) => t.freeTier === true).length;
const zhPagesCount = tools.filter((t) => Boolean(t.summaryZh && t.summaryZh.trim())).length;

const hubCounts = hubs.map((hub) => ({
  hub,
  count: tools.filter((t) => (t.categories ?? []).includes(hub.slug)).length,
}));
const hubCountsDesc = [...hubCounts].sort(
  (a, b) => b.count - a.count || a.hub.title.localeCompare(b.hub.title),
);

const featuredPairNotes = new Map([
  ["remotion-vs-hyperframes", "React programmatic video vs Apache-2.0 HTML composition with official agent skill"],
  ["descript-vs-opencut", "Hosted transcript/MCP editor vs open-source timeline editor"],
  ["opus-clip-vs-vizard", "Long-to-shorts clipping platforms with API and MCP automation"],
  ["shotstack-vs-creatomate", "Cloud video rendering APIs with official MCP servers"],
  ["davinci-resolve-mcp-vs-premiere-mcp", "Local MCP servers for professional NLE timelines"],
  ["eddie-vs-cardboard", "AI rough-cut and MCP-enabled studio editing assistants"],
]);

function cleanOneLine(text) {
  return String(text ?? "")
    .replace(/\s+/g, " ")
    .trim();
}

function fmtList(arr) {
  return arr && arr.length ? arr.join(", ") : "not verified";
}

function fmtFree(val) {
  if (val === true) return "yes";
  if (val === false) return "no";
  return "not verified";
}

function fmtOss(tool) {
  if (!tool.openSource) return "no";
  return tool.license ? `yes (${tool.license})` : "yes";
}

const featuredLines = curatedPairs
  .filter((p) => featuredPairNotes.has(`${p.a}-vs-${p.b}`))
  .map((p) => {
    const slug = `${p.a}-vs-${p.b}`;
    const a = bySlug.get(p.a);
    const b = bySlug.get(p.b);
    return `- [${a.name} vs ${b.name}](https://framestack.tools/compare/${slug}): ${featuredPairNotes.get(slug)}`;
  });

const bestConciseLines = bestCollections.map(
  (col) =>
    `- [${col.title}](https://framestack.tools/best/${col.slug}) (${col.stats.total} tools, ${col.stats.receiptTotal} receipts): ${cleanOneLine(col.quickVerdict)}`,
);

const bestFullBlocks = bestCollections.map((col, idx) => {
  const topFive = col.tools
    .slice(0, 5)
    .map((t) => `${t.name} (${receiptCount(t)} receipts)`)
    .join(", ");
  return [
    `### ${idx + 1}. ${col.title} (\`/best/${col.slug}\`)`,
    `- Canonical URL: https://framestack.tools/best/${col.slug} (ZH: https://framestack.tools/zh/best/${col.slug})`,
    `- Verified Counts: ${col.stats.total} tools | ${col.stats.mcpCount} MCP | ${col.stats.apiCount} API | ${col.stats.freeCount} free tier | ${col.stats.ossCount} OSS | ${col.stats.receiptTotal} receipts`,
    `- Quick Verdict (Quotable): ${cleanOneLine(col.quickVerdict)}`,
    `- Top 5 Verified Leaders: ${topFive}`,
  ].join("\n");
});

const llmsTxt = `# FrameStack

> Authoritative, evidence-backed directory of AI agent video editing tools: MCP servers, video editing APIs, programmatic video frameworks, agent skills, and studio NLE plugins. Canonical site: https://framestack.tools
> Operated by ExGrowth LLC (https://exgrowth.tech), a Wyoming Limited Liability Company, USA. Principal Office: 447 Broadway, 2nd Floor 3595, New York, NY 10013, United States.

FrameStack catalogs ${totalTools} tools across ${hubs.length} workflow hubs and ${bestCollections.length} audited 2026 buyer guides (\`/best/*\`), backed by ${totalReceipts} verbatim evidence snippets from official vendor homepages, documentation, pricing pages, and GitHub READMEs. Across the catalog: ${mcpCount} MCP servers, ${apiCount} APIs, ${cliCount} CLIs, ${skillCount} agent skills, ${sdkCount} SDKs, ${pluginCount} NLE plugins, ${nleExportCount} NLE-export workflows (Premiere XML, FCPXML, EDL, Resolve, FCP, Avid), ${ossCount} open-source (OSS) projects, and ${freeCount} tools with confirmed free tiers.

Verified attributes (control surface, export formats, autonomy, free tier, API pricing) carry a ✓ only when confirmed on the vendor's own page; unconfirmed fields remain labeled Not verified. Organic rankings, attributes, and verification status are strictly separated from paid sponsorships (#1 is never for sale; sponsored cards carry \`rel="sponsored noopener"\`).

The primary catalog is English and Simplified Chinese (\`/zh\`, with ${zhPagesCount} dedicated \`/zh/tools/{slug}\` pages and ${bestCollections.length} \`/zh/best/{slug}\` buyer guides). Regional market guides exist in 10 additional languages (\`/es\`, \`/pt\`, \`/de\`, \`/fr\`, \`/it\`, \`/ar\`, \`/ja\`, \`/ko\`, \`/hi\`, \`/zh-Hant\`).

## Full index, MCP & dynamic badges

- [Full Catalog Index (llms-full.txt)](https://framestack.tools/llms-full.txt): Complete structured summary of all ${totalTools} tools, all ${bestCollections.length} /best/* buyer guides with quotable Quick-Verdicts, evidence receipt counts, control surfaces, exports, licensing, categories, and top comparisons.
- [Player-YN/framestack-mcp](https://github.com/Player-YN/framestack-mcp): Open-source Model Context Protocol (MCP) server exposing the FrameStack verified tool catalog for Claude Code, Codex, Cursor, and MCP-compatible agents.
- [Live Dynamic Evidence Badge API](https://framestack.tools/api/badge/{slug}): Dynamic shields.io-style SVG badge endpoint (\`?theme=dark\` default or \`?theme=light\`) rendering verified receipt counts and top 2 control surfaces (e.g., \`FrameStack Verified | 11 receipts · MCP · API\`).
- [Badge Builder](https://framestack.tools/badge): Generator for live dynamic evidence badges and static Listed on FrameStack badges with \`?tool={slug}\` deep-linking. Chinese: https://framestack.tools/zh/badge

## Buyer Guides & Best-of Collections (/best)

Audited 2026 buyer guides derived strictly from official-page receipts (English index: https://framestack.tools/best | Chinese index: https://framestack.tools/zh/best | Stack Builder: https://framestack.tools/recommend):

${bestConciseLines.join("\n")}

## Workflow architecture tracks

- [MCP Agent Pipeline](https://framestack.tools/tools?control=mcp): ${mcpCount} tools exposing verified Model Context Protocol servers for Claude Code, Codex, Cursor, Premiere Pro, DaVinci Resolve, FFmpeg, and cloud editors.
- [Programmatic API & Code](https://framestack.tools/tools?control=api): ${apiCount} cloud rendering APIs, embeddable SDKs, and React/HTML/Python video frameworks.
- [CLI & Agent Skills](https://framestack.tools/tools?control=cli): ${cliCount} CLI toolkits and ${skillCount} installable agent skills for headless local or CI video pipelines.
- [Studio & NLE Export](https://framestack.tools/category/nle-plugins): ${nleExportCount} tools exporting Premiere XML, FCPXML, EDL, or direct NLE timelines across Premiere, DaVinci Resolve, and Final Cut Pro.
- [Open-Source Tools](https://framestack.tools/tools?oss=1): ${ossCount} open-source video editing tools, MCP servers, and programmatic frameworks.

## Browse & top comparison hubs

- [Home](https://framestack.tools/): Directory home with workflow architecture selector
- [Chinese Home](https://framestack.tools/zh): Simplified Chinese mirror of the home page
- [Best Guides Hub (2026)](https://framestack.tools/best): Index of all ${bestCollections.length} high-intent programmatic buyer guides (Chinese: https://framestack.tools/zh/best)
- [AI Stack Builder](https://framestack.tools/recommend): Grounded workflow recommender matching verified tools from the catalog
- [Tools Index](https://framestack.tools/tools): Full filterable ${totalTools}-tool index. Individual tool evidence page: \`/tools/{slug}\`
- [Tools Index (zh)](https://framestack.tools/zh/tools): Chinese tool index. Individual Chinese tool page: \`/zh/tools/{slug}\`
- [Alternatives Hub](https://framestack.tools/alternatives): Side-by-side alternatives index across all ${totalTools} tools (\`/alternatives/{slug}\`)
- [Alternatives Hub (zh)](https://framestack.tools/zh/alternatives): Chinese alternatives index
- [Compare Hub](https://framestack.tools/compare): Head-to-head comparison index (\`/compare/{a}-vs-{b}\`), featuring ${curatedPairs.length} curated matchups plus deterministic same-hub pairings
- [Compare Hub (zh)](https://framestack.tools/zh/compare): Chinese comparison index
- [Sitemap](https://framestack.tools/sitemap.xml): Canonical indexable URLs

### Featured comparisons

${featuredLines.join("\n")}

## Categories (${hubs.length} workflow hubs)

Each category page is \`/category/{slug}\` with a Simplified Chinese mirror at \`/zh/category/{slug}\`:

${hubCountsDesc
  .map(({ hub, count }) => `- [${hub.title}](https://framestack.tools/category/${hub.slug}) (${count} tools)`)
  .join("\n")}

## Methodology, partnerships & commercial inquiries

- [About & Benchmark Methodology](https://framestack.tools/about#methodology): Four-pillar audit rubric, verification status definitions, and commercial firewall. Chinese: https://framestack.tools/zh/about#methodology
- [Submit a listing](https://framestack.tools/submit): Free vendor listing application and attribute corrections. Chinese: https://framestack.tools/zh/submit
- [Sponsor & Verified Express](https://framestack.tools/sponsor): Fixed 30-day native sponsor slots, Verified Express 48-hour expedited audits, Pro Dataset / local framestack-mcp inquiries, and editorial firewall rules. Chinese: https://framestack.tools/zh/sponsor
- [Contact](https://framestack.tools/contact): Structured inquiry desk (\`contact@framestack.tools\`). Chinese: https://framestack.tools/zh/contact
- [Newsletter](https://framestack.tools/newsletter): FrameStack Dispatch pre-launch waitlist. Chinese: https://framestack.tools/zh/newsletter
- [Privacy](https://framestack.tools/privacy): Chinese: https://framestack.tools/zh/privacy
- [Terms](https://framestack.tools/terms): Chinese: https://framestack.tools/zh/terms

## Multilingual Market Guides (12 Languages)

FrameStack publishes the primary directory in English (\`/\`) and Simplified Chinese (\`/zh\`), plus 10 independent regional market guides (each with localized tool analyses and head-to-head comparisons):

- [English Directory](https://framestack.tools/) (\`en\`)
- [Simplified Chinese Directory (简体中文)](https://framestack.tools/zh) (\`zh-CN\`)
- [Spanish Market Guide (Español)](https://framestack.tools/es) (\`es\`)
- [Portuguese Market Guide (Português)](https://framestack.tools/pt) (\`pt\`)
- [German Market Guide (Deutsch)](https://framestack.tools/de) (\`de\`)
- [French Market Guide (Français)](https://framestack.tools/fr) (\`fr\`)
- [Italian Market Guide (Italiano)](https://framestack.tools/it) (\`it\`)
- [Arabic Market Guide (العربية)](https://framestack.tools/ar) (\`ar\`, RTL)
- [Japanese Market Guide (日本語)](https://framestack.tools/ja) (\`ja\`)
- [Korean Market Guide (한국어)](https://framestack.tools/ko) (\`ko\`)
- [Hindi Market Guide (हिन्दी)](https://framestack.tools/hi) (\`hi\`)
- [Traditional Chinese Market Guide (繁體中文)](https://framestack.tools/zh-Hant) (\`zh-Hant\`)
`;

const hubDetailLines = hubCounts.map(
  ({ hub, count }) =>
    `- **${hub.title}** (${count} tools) — https://framestack.tools/category/${hub.slug} (ZH: https://framestack.tools/zh/category/${hub.slug})\n  - ${cleanOneLine(hub.intro)}`,
);

const curatedPairLines = curatedPairs.map((p) => {
  const a = bySlug.get(p.a);
  const b = bySlug.get(p.b);
  const slug = `${p.a}-vs-${p.b}`;
  return `- **${a.name} vs ${b.name}**: https://framestack.tools/compare/${slug} (${a.name}: ${receiptCount(a)} receipts | ${b.name}: ${receiptCount(b)} receipts)`;
});

const toolEntries = tools.map((tool, index) => {
  const lines = [
    `### ${index + 1}. ${tool.name} (\`${tool.slug}\`)`,
    `- FrameStack Profile: https://framestack.tools/tools/${tool.slug}`,
  ];
  if (tool.summaryZh && tool.summaryZh.trim()) {
    lines.push(`- FrameStack Profile (ZH): https://framestack.tools/zh/tools/${tool.slug}`);
  }
  lines.push(
    `- Official URL: ${tool.url}`,
    `- Alternatives: https://framestack.tools/alternatives/${tool.slug}`,
    `- Live Badge SVG: https://framestack.tools/api/badge/${tool.slug}`,
    `- Summary: ${cleanOneLine(tool.summary)}`,
    `- Categories: ${fmtList(tool.categories)}`,
    `- Evidence Receipts: ${receiptCount(tool)} (verified_at: ${tool.verified_at})`,
    `- Control Surfaces: ${fmtList(tool.controlSurface)} | Autonomy: ${tool.autonomy ?? "not verified"}`,
    `- Exports: ${fmtList(tool.exports)} | Hosting: ${fmtList(tool.hosting)}`,
    `- Pricing: ${fmtList(tool.pricingModel)} | Free Tier: ${fmtFree(tool.freeTier)} | Open Source: ${fmtOss(tool)}`,
  );
  return lines.join("\n");
});

const llmsFullTxt = `# FrameStack — Full Verified Catalog Reference (llms-full.txt)

> Canonical site: https://framestack.tools | Concise index: https://framestack.tools/llms.txt
> Operated by ExGrowth LLC (https://exgrowth.tech), 447 Broadway, 2nd Floor 3595, New York, NY 10013, United States.

## Catalog Overview & Verified Counts

- Total cataloged tools: ${totalTools} (${toolsWithReceipts} with verified official-page receipts; ${totalReceipts} verbatim evidence snippets total)
- Audited 2026 Buyer Guides (\`/best/*\`): ${bestCollections.length} high-intent programmatic collections (EN + ZH)
- Control surfaces: MCP (${mcpCount}), API (${apiCount}), CLI (${cliCount}), Agent Skills (${skillCount}), SDK (${sdkCount}), NLE Plugins (${pluginCount})
- NLE export workflows (Premiere XML, FCPXML, EDL, Resolve, FCP, Avid): ${nleExportCount}
- Open-source (OSS): ${ossCount}
- Confirmed free tier: ${freeCount}
- Bilingual Simplified Chinese tool pages (/zh/tools/{slug}): ${zhPagesCount}

## Official Integrations, MCP & Dynamic Badge API

- **Open-Source MCP Server (\`Player-YN/framestack-mcp\`)**: https://github.com/Player-YN/framestack-mcp — Local stdio MCP server for Claude Code, Codex, Cursor, and MCP clients to query FrameStack verified tools, control surfaces, exports, and evidence snippets.
- **Live Dynamic Evidence Badge API**: \`https://framestack.tools/api/badge/<slug>?theme=dark|light\` — Returns a shields.io-style SVG badge (\`image/svg+xml\`) showing \`FrameStack Verified | <N> receipts · <Top 2 Control Surfaces>\` (or \`FrameStack | AI Video Directory\` fallback). Interactive builder: https://framestack.tools/badge
- **Buyer Guides, Comparison & Alternatives Hubs**:
  - Best Guides Hub (2026): https://framestack.tools/best (ZH: https://framestack.tools/zh/best)
  - AI Stack Builder: https://framestack.tools/recommend (ZH: https://framestack.tools/zh/recommend)
  - Compare Hub: https://framestack.tools/compare (ZH: https://framestack.tools/zh/compare)
  - Alternatives Hub: https://framestack.tools/alternatives (ZH: https://framestack.tools/zh/alternatives)
  - Full Filterable Directory: https://framestack.tools/tools (ZH: https://framestack.tools/zh/tools)
  - Canonical XML Sitemap: https://framestack.tools/sitemap.xml

## Buyer Guides & Quotable Verdicts (${bestCollections.length} /best/* Collections)

${bestFullBlocks.join("\n\n")}

## Category Hubs (${hubs.length} Workflow Hubs)

${hubDetailLines.join("\n")}

## Curated Head-to-Head Comparisons (${curatedPairs.length} Featured Pairs)

${curatedPairLines.join("\n")}

## Complete Directory of All ${totalTools} Tools

Sorted by verified evidence receipt count (descending), then alphabetically by tool name.

${toolEntries.join("\n\n")}
`;

writeFileSync(new URL("public/llms.txt", root), llmsTxt, "utf8");
writeFileSync(new URL("public/llms-full.txt", root), llmsFullTxt, "utf8");
console.log(
  `Generated public/llms.txt and public/llms-full.txt (${totalTools} tools, ${totalReceipts} receipts, ${bestCollections.length} /best guides, ${curatedPairs.length} curated pairs).`,
);
