import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { cleanEvidenceSnippet, enrichWithGemini, loadCatalogReferenceData, slugifyName } from "./enrich-gemini.mjs";
import { gatherVendorEvidence } from "./ssrf-fetch.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");
const MIN_STARS = Number.parseInt(process.env.RADAR_MIN_STARS || "50", 10);
const MAX_CANDIDATES = Number.parseInt(process.env.RADAR_MAX_ADD || "8", 10);

const SEARCH_QUERIES = [
  { query: 'topic:mcp-server video editing stars:>=50 archived:false', defaultHub: "mcp-servers" },
  { query: '"video editing" "mcp" stars:>=50 archived:false', defaultHub: "mcp-servers" },
  { query: '"claude code" video editing skill stars:>=50 archived:false', defaultHub: "agent-skills" },
  { query: '"agent skill" ffmpeg OR remotion OR video stars:>=50 archived:false', defaultHub: "agent-skills" },
  { query: '"programmatic video" OR "ai video editor" stars:>=100 archived:false', defaultHub: "code-frameworks" },
];

function normalizeUrlKey(rawUrl) {
  try {
    const u = new URL(rawUrl);
    return `${u.hostname.toLowerCase().replace(/^www\./, "")}${u.pathname.replace(/\/$/, "").toLowerCase()}`;
  } catch {
    return String(rawUrl || "").toLowerCase().trim();
  }
}

function runCmd(cmd, args, { allowFail = false } = {}) {
  try {
    const stdout = execFileSync(cmd, args, {
      cwd: REPO_ROOT,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      maxBuffer: 20 * 1024 * 1024,
    });
    return { ok: true, stdout };
  } catch (err) {
    if (!allowFail) throw err;
    return { ok: false, stdout: err.stdout?.toString?.() || "", stderr: err.stderr?.toString?.() || err.message };
  }
}

function pruneStaleRedirects(slug) {
  const redirectsPath = path.join(REPO_ROOT, "src/data/redirects.json");
  const droppedPath = path.join(REPO_ROOT, "src/data/dropped-redirects.json");
  if (existsSync(redirectsPath)) {
    const redirects = JSON.parse(readFileSync(redirectsPath, "utf8"));
    const blocked = new Set([`/tools/${slug}`, `/zh/tools/${slug}`, `/alternatives/${slug}`, `/zh/alternatives/${slug}`]);
    const filtered = redirects.filter((r) => !blocked.has(r.source));
    if (filtered.length !== redirects.length) {
      writeFileSync(redirectsPath, `${JSON.stringify(filtered, null, 2)}\n`, "utf8");
    }
  }
  if (existsSync(droppedPath)) {
    const dropped = JSON.parse(readFileSync(droppedPath, "utf8"));
    if (Object.prototype.hasOwnProperty.call(dropped, slug)) {
      delete dropped[slug];
      writeFileSync(droppedPath, `${JSON.stringify(dropped, null, 2)}\n`, "utf8");
    }
  }
}

async function searchGitHubRepos(query) {
  const headers = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "FrameStackRadar/1.0 (+https://framestack.tools)",
    ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
  };
  const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=15`;
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(12000) });
  if (!res.ok) {
    console.warn(`[discover-hot-tools] GitHub Search HTTP ${res.status} for query: ${query}`);
    return [];
  }
  const data = await res.json();
  return Array.isArray(data.items) ? data.items : [];
}

function buildDeterministicRepoTool(repo, defaultHub, gathered) {
  const slug = slugifyName(repo.name);
  const desc = String(repo.description || "").replace(/\s+/g, " ").trim();
  const baseSentence = desc.endsWith(".") ? desc : `${desc}.`;
  const summary =
    desc.length >= 25
      ? desc.slice(0, 175)
      : `${repo.name} is an open-source GitHub project (${repo.stargazers_count} stars) for AI video editing and automation.`;

  const controlSurface = defaultHub === "mcp-servers" ? ["mcp"] : defaultHub === "agent-skills" ? ["skill", "cli"] : ["cli"];
  const evidence = {};
  const cleanedDesc = cleanEvidenceSnippet(`${repo.name}: ${baseSentence} Open-source repository with ${repo.stargazers_count} stars on GitHub.`);
  if (cleanedDesc) {
    evidence[`controlSurface:${controlSurface[0]}`] = cleanedDesc;
  }

  return {
    slug,
    name: repo.name,
    url: repo.html_url,
    pricingUrl: repo.html_url,
    summary,
    categories: [defaultHub],
    controlSurface,
    autonomy: "programmatic",
    editOps: ["rough-cut"],
    inputs: ["video"],
    exports: ["mp4"],
    hosting: ["open-source-self-host"],
    pricingModel: ["free-oss"],
    freeTier: true,
    apiPricing: null,
    openSource: true,
    license: repo.license?.spdx_id || null,
    demo: gathered.verifiedDemo || null,
    evidence,
    agent_features_since: null,
    agent_features_source: repo.html_url,
    verified_at: new Date().toISOString().slice(0, 10),
    freeNofollow: true,
  };
}

async function openPullRequest({ branch, title, body }) {
  const token = (process.env.GITHUB_TOKEN || "").trim();
  const repoSlug = process.env.GITHUB_REPOSITORY || "Player-YN/framestack";
  if (!token) return null;
  const res = await fetch(`https://api.github.com/repos/${repoSlug}/pulls`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ title, head: branch, base: "main", body, draft: false }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.html_url || null;
}

async function main() {
  const toolsPath = path.join(REPO_ROOT, "src/data/tools.json");
  const existingTools = JSON.parse(readFileSync(toolsPath, "utf8"));
  const existingUrlKeys = new Set(existingTools.map((t) => normalizeUrlKey(t.url)));
  const existingSlugs = new Set(existingTools.map((t) => t.slug));
  const { facetValues, validHubs } = loadCatalogReferenceData(REPO_ROOT);

  const seenRepoIds = new Set();
  const candidates = [];

  for (const q of SEARCH_QUERIES) {
    const items = await searchGitHubRepos(q.query);
    for (const repo of items) {
      if (!repo || repo.fork || repo.archived || repo.disabled) continue;
      if ((repo.stargazers_count || 0) < MIN_STARS) continue;
      if (seenRepoIds.has(repo.id)) continue;
      seenRepoIds.add(repo.id);

      const repoUrlKey = normalizeUrlKey(repo.html_url);
      const homepageKey = repo.homepage ? normalizeUrlKey(repo.homepage) : null;
      const slug = slugifyName(repo.name);
      if (existingUrlKeys.has(repoUrlKey) || (homepageKey && existingUrlKeys.has(homepageKey)) || existingSlugs.has(slug)) {
        continue;
      }
      candidates.push({ repo, defaultHub: q.defaultHub });
    }
  }

  candidates.sort((a, b) => (b.repo.stargazers_count || 0) - (a.repo.stargazers_count || 0));
  console.log(`[discover-hot-tools] Found ${candidates.length} deduped GitHub candidates (>= ${MIN_STARS} stars).`);

  const discovered = [];
  const hasGemini = Boolean((process.env.GEMINI_API_KEY || "").trim());

  for (const { repo, defaultHub } of candidates) {
    if (discovered.length >= MAX_CANDIDATES) break;

    let gathered;
    try {
      gathered = await gatherVendorEvidence({ website: repo.html_url });
    } catch {
      continue;
    }
    if (!gathered.homeOk || gathered.unsafeHits.length > 0) continue;

    let tool = null;
    let riskScore = 20;
    if (hasGemini) {
      try {
        const enriched = await enrichWithGemini({
          intake: {
            toolName: repo.name,
            website: repo.html_url,
            category: defaultHub,
            tagline: repo.description || "",
          },
          gathered,
          validHubs,
          facetValues,
          existingTools,
          includeZh: true,
        });
        if (enriched.eligibilityVerdict !== "eligible" || enriched.riskScore > 30) continue;
        tool = { ...enriched.tool, freeNofollow: true };
        riskScore = enriched.riskScore;
      } catch (err) {
        console.warn(`[discover-hot-tools] Gemini skipped for ${repo.full_name}: ${err.message}`);
        continue;
      }
    } else {
      tool = buildDeterministicRepoTool(repo, defaultHub, gathered);
    }

    let finalSlug = tool.slug;
    let n = 2;
    while (existingSlugs.has(finalSlug)) finalSlug = `${tool.slug}-${n++}`;
    tool.slug = finalSlug;

    existingTools.push(tool);
    existingSlugs.add(finalSlug);
    existingUrlKeys.add(normalizeUrlKey(tool.url));
    pruneStaleRedirects(finalSlug);
    discovered.push({
      tool,
      fullName: repo.full_name,
      stars: repo.stargazers_count,
      riskScore,
    });
  }

  console.log(`[discover-hot-tools] Verified ${discovered.length} new radar entries.`);
  if (discovered.length === 0) return;

  existingTools.sort((a, b) => a.slug.localeCompare(b.slug));
  writeFileSync(toolsPath, `${JSON.stringify(existingTools, null, 2)}\n`, "utf8");

  const llmsScript = path.join(REPO_ROOT, "scripts/generate-llms.mjs");
  if (existsSync(llmsScript)) {
    runCmd("node", ["scripts/generate-llms.mjs"], { allowFail: true });
  }

  const catalogCheck = runCmd("node", ["scripts/check-catalog.mjs"], { allowFail: true });
  if (!catalogCheck.ok) {
    throw new Error(`check-catalog failed on radar batch:\n${catalogCheck.stderr}`);
  }

  const today = new Date().toISOString().slice(0, 10);
  const branch = `radar/hot-tools-${today}`;
  runCmd("git", ["checkout", "-B", branch]);
  runCmd("git", ["add", "src/data", "public"]);
  runCmd("git", ["commit", "-m", `feat(radar): weekly hot tools / MCP / skills discovery ${today} (+${discovered.length})`]);
  runCmd("git", ["push", "-u", "origin", branch, "--force"]);

  const body = [
    `## Weekly Hot Tools / MCP / Agent Skills Radar (${today})`,
    "",
    `All entries below are verified live (HTTP 200, \`stars >= ${MIN_STARS}\`), deduplicated against \`tools.json\`, and pass \`scripts/check-catalog.mjs\`.`,
    "",
    "| Repository | Slug | Hub | Stars | Evidence | Risk |",
    "| --- | --- | --- | --- | --- | --- |",
    ...discovered.map(
      (d) =>
        `| [${d.fullName}](${d.tool.url}) | \`${d.tool.slug}\` | \`${d.tool.categories.join(", ")}\` | ${d.stars} | ${Object.keys(d.tool.evidence).length} | ${d.riskScore} |`,
    ),
  ].join("\n");

  const prUrl = await openPullRequest({
    branch,
    title: `Hot Tools / MCP / Skills Radar (${today}): +${discovered.length} verified repos`,
    body,
  });
  console.log(`[discover-hot-tools] Opened radar PR: ${prUrl || "(push only)"}`);
}

main().catch((err) => {
  console.error("[discover-hot-tools] fatal:", err);
  process.exit(1);
});
