import { pathToFileURL } from "node:url";

const DEFAULT_BASE_URL = "https://framestack.tools";
const DEFAULT_PROJECT_ID = "prj_VAT5TNlg2ZCDowTGih1OdED6lEFn";
const DEFAULT_TEAM_ID = "team_715uXIYOQaF1R6yMmZkvgRa8";

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function waitForVercelDeploy({
  commitSha,
  vercelToken = process.env.VERCEL_TOKEN,
  projectId = process.env.VERCEL_PROJECT_ID || DEFAULT_PROJECT_ID,
  teamId = process.env.VERCEL_TEAM_ID || DEFAULT_TEAM_ID,
  timeoutMs = 5 * 60 * 1000,
  pollIntervalMs = 10_000,
}) {
  if (!vercelToken) {
    return { ok: true, skipped: true, reason: "VERCEL_TOKEN not configured; skipped deploy polling" };
  }
  const deadline = Date.now() + timeoutMs;
  const query = new URLSearchParams({ projectId, limit: "15" });
  if (teamId) query.set("teamId", teamId);
  const endpoint = `https://api.vercel.com/v6/deployments?${query.toString()}`;

  while (Date.now() < deadline) {
    const res = await fetch(endpoint, {
      headers: { Authorization: `Bearer ${vercelToken}` },
      signal: AbortSignal.timeout(10000),
    });
    if (res.ok) {
      const data = await res.json();
      const match = (data.deployments || []).find(
        (d) =>
          d.meta?.githubCommitSha === commitSha ||
          (commitSha && d.meta?.githubCommitSha?.startsWith(commitSha.slice(0, 7))),
      );
      if (match) {
        const state = match.readyState || match.state;
        console.log(`[verify-live] Vercel deployment ${match.uid} for ${commitSha.slice(0, 7)}: ${state}`);
        if (state === "READY") {
          return { ok: true, state, deploymentId: match.uid, url: `https://${match.url}` };
        }
        if (state === "ERROR" || state === "CANCELED") {
          return {
            ok: false,
            state,
            deploymentId: match.uid,
            error: `Vercel production deployment entered terminal state ${state}`,
          };
        }
      }
    }
    await sleep(pollIntervalMs);
  }

  return { ok: false, state: "TIMEOUT", error: `Timed out waiting for Vercel deployment of ${commitSha}` };
}

export async function verifyLiveListing({
  slug,
  toolName,
  expectedRel = "noopener",
  hasZh = true,
  baseUrl = DEFAULT_BASE_URL,
}) {
  const checks = [];
  const toolUrl = `${baseUrl.replace(/\/$/, "")}/tools/${encodeURIComponent(slug)}`;
  const zhUrl = `${baseUrl.replace(/\/$/, "")}/zh/tools/${encodeURIComponent(slug)}`;
  const badgeUrl = `${baseUrl.replace(/\/$/, "")}/api/badge/${encodeURIComponent(slug)}`;

  const checkPage = async (url, { mustContain = [], expectedRelAttr = null } = {}) => {
    const res = await fetch(url, {
      redirect: "manual",
      headers: { "User-Agent": "FrameStackLiveVerifier/1.0" },
      signal: AbortSignal.timeout(15000),
    });
    const body = await res.text();
    const errors = [];
    if (res.status !== 200) {
      errors.push(`Expected HTTP 200, got HTTP ${res.status} (location=${res.headers.get("location") || "none"})`);
    }
    for (const needle of mustContain) {
      if (needle && !body.toLowerCase().includes(needle.toLowerCase())) {
        errors.push(`Missing expected content "${needle}"`);
      }
    }
    if (expectedRelAttr) {
      const hasExpectedRel = body.includes(`rel="${expectedRelAttr}"`);
      if (!hasExpectedRel) {
        errors.push(`Expected link attribute rel="${expectedRelAttr}" not found in HTML`);
      }
      if (expectedRelAttr === "noopener" && body.includes('rel="nofollow ugc noopener"')) {
        errors.push(`Paid listing unexpectedly contains rel="nofollow ugc noopener"`);
      }
    }
    return { url, status: res.status, ok: errors.length === 0, errors };
  };

  checks.push(await checkPage(toolUrl, { mustContain: [toolName], expectedRelAttr: expectedRel }));
  if (hasZh) {
    checks.push(await checkPage(zhUrl, { mustContain: [toolName] }));
  }
  checks.push(await checkPage(badgeUrl, { mustContain: ["<svg"] }));

  const ok = checks.every((c) => c.ok);
  return { ok, checks };
}

async function main() {
  const args = process.argv.slice(2);
  const getArg = (flag) => {
    const i = args.indexOf(flag);
    return i >= 0 ? args[i + 1] : null;
  };
  const sha = getArg("--sha");
  const slug = getArg("--slug");
  const name = getArg("--name") || slug;
  const rel = getArg("--rel") || "noopener";
  const hasZh = getArg("--has-zh") !== "false";

  if (sha) {
    const deploy = await waitForVercelDeploy({ commitSha: sha });
    console.log(JSON.stringify({ deploy }, null, 2));
    if (!deploy.ok) process.exit(1);
  }
  if (slug) {
    const live = await verifyLiveListing({ slug, toolName: name, expectedRel: rel, hasZh });
    console.log(JSON.stringify({ live }, null, 2));
    if (!live.ok) process.exit(1);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(`[verify-live] fatal: ${err.message}`);
    process.exit(1);
  });
}
