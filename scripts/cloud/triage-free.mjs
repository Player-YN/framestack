import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { listBlobPaths, readBlobJson, writeBlobJson } from "./blob-client.mjs";
import { enrichWithGemini, loadCatalogReferenceData } from "./enrich-gemini.mjs";
import { gatherVendorEvidence } from "./ssrf-fetch.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");
const FROM_EMAIL = "FrameStack Team <contact@framestack.tools>";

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

async function sendRejectionEmail(sub, reason) {
  if (process.env.SEND_REJECTION_EMAILS !== "true") return;
  const apiKey = (process.env.RESEND_API_KEY || "").trim();
  if (!apiKey || !sub.email) return;
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: FROM_EMAIL,
      to: [sub.email],
      reply_to: "contact@framestack.tools",
      subject: `FrameStack Editorial Review Update: ${sub.name}`,
      text: [
        `Hi ${sub.name} team,`,
        "",
        `Thanks for submitting ${sub.name} (${sub.website}) to FrameStack.`,
        "During this review batch, we weren't able to approve the free listing against our 3-point editorial rubric:",
        `Reason: ${reason}`,
        "",
        "Once your public docs/pricing page or agent interface (MCP/API/CLI/SDK/NLE plugin) is live and verifiable, you're welcome to resubmit anytime at https://framestack.tools/submit.",
        "",
        "Best regards,",
        "FrameStack Editorial Team",
      ].join("\n"),
    }),
    signal: AbortSignal.timeout(10000),
  }).catch(() => {});
}

async function main() {
  if (!process.env.BLOB_READ_WRITE_TOKEN?.trim()) {
    console.log("[triage-free] skipped: BLOB_READ_WRITE_TOKEN is not configured in GitHub Secrets.");
    return;
  }
  const badgeOnly = process.argv.includes("--badge-only");
  const maxBatch = Number.parseInt(process.env.FREE_TRIAGE_MAX_BATCH || "15", 10);

  const paths = await listBlobPaths("submissions/free/", 200);
  if (paths.length === 0) {
    console.log("[triage-free] No free submissions found in Blob.");
    return;
  }

  const toolsPath = path.join(REPO_ROOT, "src/data/tools.json");
  const existingTools = JSON.parse(readFileSync(toolsPath, "utf8"));
  const existingUrlKeys = new Set(existingTools.map((t) => normalizeUrlKey(t.url)));
  const existingSlugs = new Set(existingTools.map((t) => t.slug));
  const { facetValues, validHubs } = loadCatalogReferenceData(REPO_ROOT);

  const approved = [];
  const rejected = [];
  let processed = 0;

  for (const blobPath of paths) {
    if (processed >= maxBatch) break;
    const sub = await readBlobJson(blobPath);
    if (!sub || !["pending", "badge_priority"].includes(sub.status)) continue;

    let gathered;
    try {
      gathered = await gatherVendorEvidence({
        website: sub.website,
        pricingUrl: sub.pricingUrl,
        demoUrl: sub.demoUrl,
      });
    } catch (err) {
      if (!badgeOnly) {
        rejected.push({ sub, reason: `Fetch/SSRF error: ${err.message}` });
        await writeBlobJson(blobPath, {
          ...sub,
          status: "rejected",
          reviewNote: `Fetch/SSRF error: ${err.message}`,
          updatedAt: new Date().toISOString(),
        });
      }
      continue;
    }

    const isBadgeHolder = sub.status === "badge_priority" || gathered.hasFrameStackBadge;
    if (gathered.hasFrameStackBadge && sub.status === "pending") {
      await writeBlobJson(blobPath, { ...sub, status: "badge_priority", updatedAt: new Date().toISOString() });
    }
    if (badgeOnly && !isBadgeHolder) continue;

    processed++;
    const urlKey = normalizeUrlKey(gathered.finalWebsite || sub.website);
    if (existingUrlKeys.has(urlKey)) {
      rejected.push({ sub, reason: "Duplicate URL already listed in tools.json" });
      await writeBlobJson(blobPath, {
        ...sub,
        status: "rejected",
        reviewNote: "Duplicate URL already in catalog",
        updatedAt: new Date().toISOString(),
      });
      continue;
    }

    try {
      const enriched = await enrichWithGemini({
        intake: { ...sub, toolName: sub.name },
        gathered,
        validHubs,
        facetValues,
        existingTools,
        includeZh: false, // Free queue gets English-only basic card
      });

      const evidenceCount = Object.keys(enriched.tool.evidence || {}).length;
      if (enriched.eligibilityVerdict === "eligible" && enriched.riskScore <= 25 && evidenceCount >= 2) {
        let slug = enriched.tool.slug;
        let n = 2;
        while (existingSlugs.has(slug)) slug = `${enriched.tool.slug}-${n++}`;

        const freeTool = {
          ...enriched.tool,
          slug,
          freeNofollow: true, // Strictly enforce rel="nofollow ugc noopener" on free listings
        };
        delete freeTool.summaryZh;

        existingTools.push(freeTool);
        existingSlugs.add(slug);
        existingUrlKeys.add(urlKey);
        pruneStaleRedirects(slug);
        approved.push({ sub, blobPath, tool: freeTool, riskScore: enriched.riskScore, badge: isBadgeHolder });
      } else {
        const reason = enriched.riskReasons.join("; ") || `Verdict=${enriched.eligibilityVerdict}, risk=${enriched.riskScore}`;
        rejected.push({ sub, reason });
        await writeBlobJson(blobPath, {
          ...sub,
          status: "rejected",
          reviewNote: reason,
          updatedAt: new Date().toISOString(),
        });
        await sendRejectionEmail(sub, reason);
      }
    } catch (err) {
      console.error(`[triage-free] Error triaging ${sub.id}: ${err.message}`);
    }
  }

  console.log(`[triage-free] Processed=${processed}, Approved=${approved.length}, Rejected=${rejected.length}`);
  if (approved.length === 0) return;

  existingTools.sort((a, b) => a.slug.localeCompare(b.slug));
  writeFileSync(toolsPath, `${JSON.stringify(existingTools, null, 2)}\n`, "utf8");

  const llmsScript = path.join(REPO_ROOT, "scripts/generate-llms.mjs");
  if (existsSync(llmsScript)) {
    runCmd("node", ["scripts/generate-llms.mjs"], { allowFail: true });
  }

  const catalogCheck = runCmd("node", ["scripts/check-catalog.mjs"], { allowFail: true });
  if (!catalogCheck.ok) {
    throw new Error(`check-catalog failed on free triage batch:\n${catalogCheck.stderr}`);
  }

  const today = new Date().toISOString().slice(0, 10);
  const branch = `chore/free-batch-${today}${badgeOnly ? "-badge" : ""}`;
  runCmd("git", ["checkout", "-B", branch]);
  runCmd("git", ["add", "src/data", "public"]);
  runCmd("git", ["commit", "-m", `chore(catalog): free submission batch ${today} (+${approved.length})`]);
  runCmd("git", ["push", "-u", "origin", branch, "--force"]);

  const bodyLines = [
    `## Free Editorial Queue Batch (${today}${badgeOnly ? " · Badge Fast-Lane" : ""})`,
    "",
    `### Approved for Review (${approved.length})`,
    "| Tool | Slug | Hub | Badge | Evidence | Risk | URL |",
    "| --- | --- | --- | --- | --- | --- | --- |",
    ...approved.map(
      (a) =>
        `| ${a.tool.name} | \`${a.tool.slug}\` | \`${a.tool.categories.join(", ")}\` | ${a.badge ? "Yes" : "No"} | ${Object.keys(a.tool.evidence).length} | ${a.riskScore} | ${a.tool.url} |`,
    ),
    "",
    `### Rejected / Skipped (${rejected.length})`,
    ...(rejected.length
      ? rejected.map((r) => `- **${r.sub.name}** (${r.sub.website}): ${r.reason}`)
      : ["- None"]),
  ];

  const prUrl = await openPullRequest({
    branch,
    title: `Free Submissions Batch (${today}): +${approved.length} verified tool(s)`,
    body: bodyLines.join("\n"),
  });

  for (const item of approved) {
    await writeBlobJson(item.blobPath, {
      ...item.sub,
      status: "pr_opened",
      prUrl,
      updatedAt: new Date().toISOString(),
    });
  }

  console.log(`[triage-free] Opened consolidated review PR: ${prUrl || "(push only)"}`);
}

main().catch((err) => {
  console.error("[triage-free] fatal:", err);
  process.exit(1);
});
