import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const cache = new Map();
function load(path) {
  if (cache.has(path)) return cache.get(path);
  if (path.endsWith('.json')) return JSON.parse(read(path));
  const loadedModule = { exports: {} };
  cache.set(path, loadedModule.exports);
  const code = ts.transpileModule(read(path), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2017, esModuleInterop: true } }).outputText;
  const localRequire = spec => spec.startsWith('@/') ? load(`src/${spec.slice(2)}${spec.endsWith('.json') ? '' : '.ts'}`) : require(spec);
  runInNewContext(code, { module: loadedModule, exports: loadedModule.exports, require: localRequire, URL, URLSearchParams });
  return loadedModule.exports;
}
const catalog = load('src/lib/catalog.ts');
const imported = [
  'firered-openstoryline', 'premiere-pro-mcp-hetpatel', 'velorn', 'concat', 'ffmpeg-skill',
  'openchatcut', 'fablecut', 'pireel', 'splicekit', 'fcp-mcp-server', 'jianying-mcp',
  'cutcli', 'mcp-kdenlive', 'shotcut-mcp', 'tesseract-mirage', 'vlog-auto-edit-skill',
  'unofficial-davinci-mcp', 'capcut-ai-editor', 'cartcut', 'videodb', 'rendi', 'transloadit',
  'zapcap', 'wayinvideo', 'cloudinary-video', 'clueso', 'nexrender', 'swiftia', 'revid',
];
const tools = catalog.tools;
assert.equal(new Set(tools.map(t => t.slug)).size, tools.length);
const urls = tools.map(tool => {
  const url = new URL(tool.url);
  return `${url.hostname.toLowerCase().replace(/^www\./, '')}${url.pathname.replace(/\/$/, '').toLowerCase()}`;
});
assert.equal(new Set(urls).size, urls.length, 'Duplicate tool URLs');
const redirects = JSON.parse(read('src/data/redirects.json'));
assert(!redirects.some(r => r.source.startsWith('/pricing')), 'Pricing must resolve to its page');
const paths = new Set(catalog.allSitePaths().map(p => p.path));
const pairs = new Set();
for (const p of catalog.comparePairs) {
  assert(catalog.getTool(p.a) && catalog.getTool(p.b));
  assert.notEqual(p.a, p.b);
  const key = [p.a, p.b].sort().join(':');
  assert(!pairs.has(key), `Duplicate comparison ${key}`);
  pairs.add(key);
  const slug = catalog.compareSlug(p.a, p.b);
  assert.equal(paths.has(`/compare/${slug}`), catalog.isCuratedPair(slug), `sitemap curated mismatch for ${slug}`);
}
let hidden = 0, readable = 0;
for (const tool of tools) {
  for (const hub of tool.categories) assert(catalog.getHub(hub), `${tool.slug}: invalid hub ${hub}`);
  for (const key of ['action', 'httpStatus', 'verifiedPages']) assert(!(key in tool));
  assert(tool.summary && tool.summary.trim().length >= 25, `${tool.slug}: summary must be >= 25 chars`);
  assert(!/&#\d+;|&amp;|Contribute to .+ development by creating an account on GitHub/i.test(tool.summary), `${tool.slug}: dirty summary`);
  assert.match(tool.verified_at, /^\d{4}-\d{2}-\d{2}$/, `${tool.slug}: invalid verified_at`);
}
for (const slug of imported) {
  const tool = catalog.getTool(slug);
  assert(tool, `Missing imported tool ${slug}`);
  for (const path of [`/tools/${slug}`, `/alternatives/${slug}`]) assert(paths.has(path));
  assert.equal(paths.has(`/zh/tools/${slug}`), Boolean(tool.summaryZh && tool.summaryZh.trim()), `zh sitemap mismatch for ${slug}`);
  for (const hub of tool.categories) assert(catalog.toolsInHub(hub).some(t => t.slug === slug));
  assert(catalog.relatedPairs(tool).length, `${slug} has no comparison`);
  assert(catalog.alternativesFor(tool).length, `${slug} has no alternatives`);
  assert(catalog.zhSummary(tool).includes(tool.name));
  for (const [key, raw] of Object.entries(tool.evidence)) {
    const [field, value] = key.split(':');
    const cleaned = catalog.cleanEvidenceSnippet(raw);
    assert.equal(catalog.hasEvidence(tool, field, value), cleaned);
    if (cleaned) {
      assert.match(cleaned, /[.!?。！？]$/);
      assert(cleaned.length <= 220);
      readable++;
    } else hidden++;
  }
}
assert(hidden > 0, 'Fragment fixtures must exercise the hidden-evidence path');
console.log(`PASS: ${imported.length} imported tools, ${tools.length} total, valid hubs and unique slugs.`);
console.log(`PASS: tool/zh/alternative sitemap entries, hub membership and comparison links for every imported tool (${catalog.comparePairs.length} total pairs).`);
console.log(`PASS: new evidence: ${readable} readable snippets, ${hidden} rejected snippets hidden by hasEvidence.`);
