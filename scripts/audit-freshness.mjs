#!/usr/bin/env node
/**
 * Weekly catalog freshness, live HTTP/redirect, and schema hygiene auditor.
 * Usage:
 *   node scripts/audit-freshness.mjs [--offline] [--max-age-days=60] [--json]
 */
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { runInNewContext } from "node:vm";

const catalogSrc = readFileSync(new URL("../src/lib/catalog.ts", import.meta.url), "utf8");
const cleanerBody = catalogSrc.split("export function cleanEvidenceSnippet")[1].split("\nexport function hasEvidence")[0];
const cleanEvidenceSnippet = runInNewContext(
  stripTypeScriptTypes(`function cleanEvidenceSnippet${cleanerBody}\ncleanEvidenceSnippet;`),
);

const args = new Set(process.argv.slice(2));
const offline = args.has("--offline");
const jsonOut = args.has("--json");
const maxAgeArg = [...args].find((a) => a.startsWith("--max-age-days="));
const maxAgeDays = maxAgeArg ? Number.parseInt(maxAgeArg.split("=")[1], 10) || 60 : 60;

const WAF_ALLOWLIST = new Set(["adobe.com", "www.adobe.com", "www.npmjs.com"]);
const tools = JSON.parse(readFileSync(new URL("../src/data/tools.json", import.meta.url), "utf8"));
const todayMs = Date.now();

const issues = {
  schema: [],
  stale: [],
  evidenceRejected: [],
  brokenUrls: [],
  domainMoves: [],
};

function hostOf(raw) {
  try {
    return new URL(raw).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
}

async function probe(url) {
  try {
    const res = await fetch(url, {
      method: "HEAD",
      redirect: "follow",
      signal: AbortSignal.timeout(10000),
      headers: { "user-agent": "FrameStack-Freshness-Auditor/1.0 (+https://framestack.tools)" },
    });
    if (res.status === 405 || res.status === 403 || res.status >= 500) {
      const getRes = await fetch(url, {
        method: "GET",
        redirect: "follow",
        signal: AbortSignal.timeout(10000),
        headers: { "user-agent": "Mozilla/5.0 (compatible; FrameStackFreshness/1.0)" },
      });
      return { status: getRes.status, finalUrl: getRes.url };
    }
    return { status: res.status, finalUrl: res.url };
  } catch (error) {
    return { status: 0, finalUrl: url, error: error instanceof Error ? error.message : String(error) };
  }
}

for (const tool of tools) {
  if (!tool.summary || tool.summary.trim().length < 25) {
    issues.schema.push({ slug: tool.slug, field: "summary", reason: "empty or <25 chars" });
  }
  if (tool.summary && (/&#\d+;|&amp;|Contribute to .+ development by creating an account on GitHub/i.test(tool.summary))) {
    issues.schema.push({ slug: tool.slug, field: "summary", reason: "contains raw HTML entity or GitHub boilerplate" });
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tool.verified_at || "")) {
    issues.schema.push({ slug: tool.slug, field: "verified_at", reason: "invalid ISO date" });
  } else {
    const ageDays = Math.floor((todayMs - Date.parse(`${tool.verified_at}T00:00:00Z`)) / 86400000);
    if (ageDays > maxAgeDays) {
      issues.stale.push({ slug: tool.slug, verified_at: tool.verified_at, ageDays });
    }
  }
  for (const [key, snippet] of Object.entries(tool.evidence || {})) {
    if (!cleanEvidenceSnippet(snippet)) {
      issues.evidenceRejected.push({ slug: tool.slug, key });
    }
  }
}

if (!offline) {
  const queue = [];
  for (const tool of tools) {
    queue.push({ slug: tool.slug, field: "url", url: tool.url });
    if (tool.pricingUrl) queue.push({ slug: tool.slug, field: "pricingUrl", url: tool.pricingUrl });
    if (tool.demo?.url && tool.demo.type !== "youtube") queue.push({ slug: tool.slug, field: "demo.url", url: tool.demo.url });
  }
  const CONCURRENCY = 8;
  let idx = 0;
  async function worker() {
    while (idx < queue.length) {
      const item = queue[idx++];
      const origHost = hostOf(item.url);
      if (WAF_ALLOWLIST.has(origHost)) continue;
      const res = await probe(item.url);
      if (res.status === 0 || res.status >= 400) {
        issues.brokenUrls.push({ ...item, status: res.status, error: res.error });
      } else {
        const finalHost = hostOf(res.finalUrl);
        if (finalHost && origHost && finalHost !== origHost && !finalHost.endsWith(`.${origHost}`)) {
          issues.domainMoves.push({ ...item, finalUrl: res.finalUrl });
        }
      }
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
}

const report = {
  checkedAt: new Date().toISOString(),
  toolsCount: tools.length,
  offline,
  counts: {
    schema: issues.schema.length,
    stale: issues.stale.length,
    evidenceRejected: issues.evidenceRejected.length,
    brokenUrls: issues.brokenUrls.length,
    domainMoves: issues.domainMoves.length,
  },
  issues,
};

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(`FrameStack Catalog Freshness Audit (${report.toolsCount} tools, offline=${offline})`);
  console.log(`- Schema hygiene issues: ${report.counts.schema}`);
  console.log(`- Stale (> ${maxAgeDays}d): ${report.counts.stale}`);
  console.log(`- Evidence snippets filtered by cleanEvidenceSnippet: ${report.counts.evidenceRejected}`);
  if (!offline) {
    console.log(`- Broken URLs (4xx/5xx/network): ${report.counts.brokenUrls}`);
    console.log(`- Cross-host domain moves: ${report.counts.domainMoves}`);
  }
  for (const [k, list] of Object.entries(issues)) {
    if (!list.length) continue;
    console.log(`\n[${k}] (${list.length})`);
    for (const entry of list.slice(0, 25)) console.log(" ", JSON.stringify(entry));
  }
}

if (issues.schema.length > 0) {
  process.exitCode = 1;
}
