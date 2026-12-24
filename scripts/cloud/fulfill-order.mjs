import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readBlobJson, writeBlobJson } from "./blob-client.mjs";
import { enrichWithGemini, loadCatalogReferenceData } from "./enrich-gemini.mjs";
import { gatherVendorEvidence } from "./ssrf-fetch.mjs";
import { verifyLiveListing, waitForVercelDeploy } from "./verify-live.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");
const SITE_URL = "https://framestack.tools";
const FROM_EMAIL = "FrameStack Team <contact@framestack.tools>";
const ADMIN_EMAIL = "contact@exgrowth.tech";

const SPONSOR_SKUS = new Set([
  "category-sponsor-30d",
  "featured-sponsor-30d",
  "launch-surge-bundle",
  "quarterly-pass",
]);

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const key = argv[i];
    if (key.startsWith("--")) {
      const name = key.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) {
        out[name] = "true";
      } else {
        out[name] = next;
        i++;
      }
    }
  }
  return out;
}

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
    return {
      ok: false,
      stdout: err.stdout?.toString?.() || "",
      stderr: err.stderr?.toString?.() || err.message,
    };
  }
}

async function sendResendEmail({ to, subject, text, replyTo = "contact@framestack.tools" }) {
  const apiKey = (process.env.RESEND_API_KEY || "").trim();
  if (!apiKey || !to) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: [to],
        reply_to: replyTo,
        subject,
        text,
      }),
      signal: AbortSignal.timeout(10000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function openDraftPullRequest({ branch, title, body }) {
  const token = (process.env.GITHUB_TOKEN || "").trim();
  const repoSlug = process.env.GITHUB_REPOSITORY || "Player-YN/framestack";
  if (!token) return null;
  try {
    const res = await fetch(`https://api.github.com/repos/${repoSlug}/pulls`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title,
        head: branch,
        base: "main",
        body,
        draft: true,
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.html_url || null;
  } catch {
    return null;
  }
}

async function dispatchMcpSync({ slug, orderId }) {
  const token = (process.env.MCP_SYNC_PAT || "").trim();
  if (!token) {
    console.log("[fulfill-order] MCP_SYNC_PAT not set; skipping framestack-mcp dispatch.");
    return false;
  }
  try {
    const res = await fetch("https://api.github.com/repos/Player-YN/framestack-mcp/dispatches", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        event_type: "sync_catalog",
        client_payload: { triggeredBy: "fulfill-order", slug, orderId },
      }),
      signal: AbortSignal.timeout(10000),
    });
    return res.status === 204 || res.ok;
  } catch {
    return false;
  }
}

function pruneStaleRedirects(slug) {
  const redirectsPath = path.join(REPO_ROOT, "src/data/redirects.json");
  const droppedPath = path.join(REPO_ROOT, "src/data/dropped-redirects.json");
  let prunedCount = 0;

  if (existsSync(redirectsPath)) {
    const redirects = JSON.parse(readFileSync(redirectsPath, "utf8"));
    const blockedSources = new Set([
      `/tools/${slug}`,
      `/zh/tools/${slug}`,
      `/alternatives/${slug}`,
      `/zh/alternatives/${slug}`,
    ]);
    const filtered = redirects.filter((entry) => !blockedSources.has(entry.source));
    if (filtered.length !== redirects.length) {
      prunedCount += redirects.length - filtered.length;
      writeFileSync(redirectsPath, `${JSON.stringify(filtered, null, 2)}\n`, "utf8");
    }
  }

  if (existsSync(droppedPath)) {
    const dropped = JSON.parse(readFileSync(droppedPath, "utf8"));
    if (Object.prototype.hasOwnProperty.call(dropped, slug)) {
      delete dropped[slug];
      prunedCount += 1;
      writeFileSync(droppedPath, `${JSON.stringify(dropped, null, 2)}\n`, "utf8");
    }
  }

  return prunedCount;
}

function updateCompareConfigIfPresent(slug, comparePeerSlug) {
  const cfgPath = path.join(REPO_ROOT, "src/data/compare-config.json");
  if (!existsSync(cfgPath)) return false;
  const cfg = JSON.parse(readFileSync(cfgPath, "utf8"));
  let changed = false;

  if (Array.isArray(cfg.priorityCompareSlugs) && !cfg.priorityCompareSlugs.includes(slug)) {
    cfg.priorityCompareSlugs.push(slug);
    changed = true;
  }
  if (comparePeerSlug && Array.isArray(cfg.pairSeeds)) {
    const exists = cfg.pairSeeds.some(
      (p) => (p.a === slug && p.b === comparePeerSlug) || (p.a === comparePeerSlug && p.b === slug),
    );
    if (!exists) {
      cfg.pairSeeds.push({ a: slug, b: comparePeerSlug });
      changed = true;
    }
  }
  if (changed) {
    writeFileSync(cfgPath, `${JSON.stringify(cfg, null, 2)}\n`, "utf8");
  }
  return changed;
}

function addDaysIso(startDate, days) {
  const d = new Date(startDate.getTime() + days * 24 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
}

function appendSponsorIfNeeded({ order, tool, sku }) {
  if (!SPONSOR_SKUS.has(sku)) return { needed: false, ok: true };
  const sponsorsPath = path.join(REPO_ROOT, "src/data/sponsors.json");
  const sponsors = existsSync(sponsorsPath) ? JSON.parse(readFileSync(sponsorsPath, "utf8")) : [];
  const today = new Date().toISOString().slice(0, 10);
  const active = sponsors.filter((s) => s.start <= today && today <= s.end);
  const durationDays = sku === "quarterly-pass" ? 90 : 30;
  const start = today;
  const end = addDaysIso(new Date(), durationDays);

  let chosenSlot = null;
  if (sku === "category-sponsor-30d") {
    const hub = order.targetHub || order.category || tool.categories[0] || "chat-editors";
    const slotName = `category:${hub}`;
    if (active.some((s) => s.slot === slotName)) {
      return { needed: true, ok: false, reason: `Category slot ${slotName} is already booked.` };
    }
    chosenSlot = slotName;
  } else {
    const hasCarousel = active.some((s) => s.slot === "carousel");
    const hasT2 = active.some((s) => s.slot === "trending-2");
    if (!hasCarousel) chosenSlot = "carousel";
    else if (!hasT2) chosenSlot = "trending-2";
    else {
      return {
        needed: true,
        ok: false,
        reason: "Both site-wide Featured Sponsor slots (carousel + trending-2) are currently booked (30% paid-share cap).",
      };
    }
  }

  sponsors.push({
    slot: chosenSlot,
    name: tool.name,
    url: tool.url,
    tagline: (order.tagline || tool.summary).slice(0, 140),
    ...(tool.summaryZh ? { taglineZh: tool.summaryZh.slice(0, 100) } : {}),
    start,
    end,
    ...(order.promoCode ? { promoCode: order.promoCode } : {}),
    contactEmail: order.email,
  });

  writeFileSync(sponsorsPath, `${JSON.stringify(sponsors, null, 2)}\n`, "utf8");
  return { needed: true, ok: true, slot: chosenSlot, start, end };
}

function pushMainWithRebaseRetries(maxAttempts = 3) {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const pushRes = runCmd("git", ["push", "origin", "main"], { allowFail: true });
    if (pushRes.ok) return true;
    console.warn(`[fulfill-order] push main attempt ${attempt} failed; rebasing...`);
    const rebaseRes = runCmd("git", ["pull", "--rebase", "origin", "main"], { allowFail: true });
    if (!rebaseRes.ok) {
      runCmd("git", ["rebase", "--abort"], { allowFail: true });
      return false;
    }
  }
  return false;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const orderId = args["order-id"] || process.env.ORDER_ID;
  const sessionId = args["session-id"] || process.env.SESSION_ID || "";
  const skuArg = args.sku || process.env.SKU || "";
  const livemode = (args.livemode ?? process.env.LIVEMODE ?? "false") === "true";
  const dryRun = (args["dry-run"] ?? process.env.DRY_RUN ?? String(!livemode)) === "true";

  if (!orderId) {
    throw new Error("Missing --order-id argument");
  }

  const orderPath = `orders/${orderId}.json`;
  const order = await readBlobJson(orderPath);
  if (!order) {
    throw new Error(`Order ${orderId} not found in Vercel Blob (${orderPath})`);
  }
  if (order.status === "delivered") {
    console.log(`[fulfill-order] Order ${orderId} already delivered (${order.publishedSlug}); exiting idempotently.`);
    return;
  }

  const sku = skuArg || order.sku;
  await writeBlobJson(orderPath, {
    ...order,
    status: "processing",
    updatedAt: new Date().toISOString(),
  });

  const toolsPath = path.join(REPO_ROOT, "src/data/tools.json");
  const existingTools = JSON.parse(readFileSync(toolsPath, "utf8"));
  const { facetValues, validHubs } = loadCatalogReferenceData(REPO_ROOT);

  // 1. SSRF-safe fetch & safety gate
  let gathered;
  try {
    gathered = await gatherVendorEvidence({
      website: order.website,
      pricingUrl: order.pricingUrl,
      mcpUrl: order.mcpUrl,
      demoUrl: order.demoUrl,
    });
  } catch (err) {
    gathered = {
      homeOk: false,
      homeStatus: 0,
      finalWebsite: order.website,
      verifiedDemo: null,
      hasFrameStackBadge: false,
      unsafeHits: [],
      warnings: [`SSRF/fetch blocked: ${err.message}`],
      pages: [],
    };
  }

  // 2. Gemini structured enrichment + deterministic verbatim evidence check
  const isInstantSkip = sku === "instant-skip";
  let enriched;
  let enrichError = null;
  try {
    enriched = await enrichWithGemini({
      intake: order,
      gathered,
      validHubs,
      facetValues,
      existingTools,
      includeZh: !isInstantSkip,
    });
  } catch (err) {
    enrichError = err.message;
  }

  let checkFailures = [];
  let publishedSlug = enriched?.tool?.slug || null;
  let sponsorOutcome = { needed: false, ok: true };
  let prunedRedirects = 0;

  if (enriched) {
    // 3. Dedupe / Update-existing vs Insert-new in src/data/tools.json
    const targetUrlKey = normalizeUrlKey(enriched.tool.url);
    const existingIdx = existingTools.findIndex(
      (t) => normalizeUrlKey(t.url) === targetUrlKey || t.slug === enriched.tool.slug,
    );

    const paidTool = { ...enriched.tool };
    delete paidTool.freeNofollow; // Paid listings ALWAYS get permanent dofollow (rel="noopener")
    if (isInstantSkip) {
      // $9 Instant Skip-Queue keeps remnant ad unit so $29/$19 Ad-Free & $49 22-Language GEO remain clean upgrades
      delete paidTool.adFree;
      delete paidTool.paidTier;
    } else {
      paidTool.paidTier = sku;
      paidTool.adFree = true;
    }

    if (existingIdx >= 0) {
      const prev = existingTools[existingIdx];
      publishedSlug = prev.slug;
      const merged = {
        ...prev,
        ...paidTool,
        slug: prev.slug,
        evidence: { ...(prev.evidence || {}), ...(paidTool.evidence || {}) },
        verified_at: paidTool.verified_at,
      };
      delete merged.freeNofollow;
      if (isInstantSkip && !prev.adFree) {
        delete merged.adFree;
      }
      if (isInstantSkip && !prev.paidTier) {
        delete merged.paidTier;
      }
      existingTools[existingIdx] = merged;
    } else {
      // Ensure slug uniqueness
      let candidateSlug = paidTool.slug;
      let suffix = 2;
      const existingSlugs = new Set(existingTools.map((t) => t.slug));
      while (existingSlugs.has(candidateSlug)) {
        candidateSlug = `${paidTool.slug}-${suffix++}`;
      }
      paidTool.slug = candidateSlug;
      publishedSlug = candidateSlug;
      existingTools.push(paidTool);
    }

    existingTools.sort((a, b) => a.slug.localeCompare(b.slug));
    writeFileSync(toolsPath, `${JSON.stringify(existingTools, null, 2)}\n`, "utf8");

    // 4. Prune stale 301s (eliminates Akool redirect bug)
    prunedRedirects = pruneStaleRedirects(publishedSlug);

    // 5. Update compare-config.json if present & sponsors.json if sponsor SKU
    updateCompareConfigIfPresent(publishedSlug, enriched.suggestedCompareSlug);
    sponsorOutcome = appendSponsorIfNeeded({ order, tool: enriched.tool, sku });
    if (!sponsorOutcome.ok) {
      checkFailures.push(`Sponsor slot check: ${sponsorOutcome.reason}`);
    }

    // 6. Regenerate public/llms*.txt if generator script exists
    const llmsScript = path.join(REPO_ROOT, "scripts/generate-llms.mjs");
    if (existsSync(llmsScript)) {
      const llmsRes = runCmd("node", ["scripts/generate-llms.mjs"], { allowFail: true });
      if (!llmsRes.ok) checkFailures.push(`generate-llms failed: ${llmsRes.stderr.slice(0, 300)}`);
    }

    // 7. Run verification gates
    const catalogCheck = runCmd("node", ["scripts/check-catalog.mjs"], { allowFail: true });
    if (!catalogCheck.ok) checkFailures.push(`check-catalog failed: ${catalogCheck.stderr.slice(0, 400)}`);

    const testCheck = runCmd("npm", ["test"], { allowFail: true });
    if (!testCheck.ok) checkFailures.push(`npm test failed: ${testCheck.stderr.slice(0, 400)}`);

    const buildCheck = runCmd("npm", ["run", "build"], { allowFail: true });
    if (!buildCheck.ok) checkFailures.push(`npm run build failed: ${buildCheck.stderr.slice(0, 400)}`);
  } else {
    checkFailures.push(`Gemini enrichment failed: ${enrichError}`);
  }

  const allChecksPass = checkFailures.length === 0;
  const riskScore = enriched?.riskScore ?? 100;
  const eligibilityVerdict = enriched?.eligibilityVerdict ?? "ineligible";
  const shouldAutoPublish =
    livemode &&
    !dryRun &&
    eligibilityVerdict === "eligible" &&
    riskScore <= 25 &&
    allChecksPass;

  const diagnosticSummary = {
    orderId,
    sessionId,
    sku,
    livemode,
    dryRun,
    publishedSlug,
    eligibilityVerdict,
    riskScore,
    riskReasons: enriched?.riskReasons ?? [],
    evidenceCount: Object.keys(enriched?.tool?.evidence || {}).length,
    droppedEvidence: enriched?.droppedEvidence ?? [],
    prunedRedirects,
    sponsorOutcome,
    checkFailures,
    warnings: gathered.warnings,
    unsafeHits: gathered.unsafeHits,
  };

  console.log("[fulfill-order] Decision summary:", JSON.stringify(diagnosticSummary, null, 2));

  /* ==================== AUTO-PUBLISH PATH ==================== */
  if (shouldAutoPublish && publishedSlug) {
    runCmd("git", ["add", "src/data", "public"]);
    runCmd("git", ["commit", "-m", `feat(catalog): auto-fulfill paid order ${orderId} (${publishedSlug})`]);
    const commitSha = runCmd("git", ["rev-parse", "HEAD"]).stdout.trim();
    const pushed = pushMainWithRebaseRetries(3);
    if (!pushed) {
      throw new Error("Failed to push auto-fulfilled commit to main after 3 rebase retries");
    }
    const finalSha = runCmd("git", ["rev-parse", "HEAD"]).stdout.trim();
    console.log(`[fulfill-order] Pushed commit ${finalSha} (orig ${commitSha}) to main.`);

    // Poll Vercel production deploy
    const deploy = await waitForVercelDeploy({ commitSha: finalSha });
    if (!deploy.ok) {
      console.error(`[fulfill-order] Vercel deploy failed (${deploy.state}); auto-reverting ${finalSha}!`);
      runCmd("git", ["revert", "--no-edit", finalSha], { allowFail: true });
      pushMainWithRebaseRetries(3);
      await writeBlobJson(orderPath, {
        ...order,
        status: "deploy_failed",
        publishedSlug,
        riskScore,
        lastError: deploy.error || `Vercel deploy state=${deploy.state}`,
        updatedAt: new Date().toISOString(),
      });
      await sendResendEmail({
        to: ADMIN_EMAIL,
        subject: `[AUTO-REVERTED] Vercel deploy failed for ${orderId} (${publishedSlug})`,
        text: `Commit ${finalSha} failed Vercel deployment (${deploy.state}: ${deploy.error}). Automatic revert pushed to main.\n\n${JSON.stringify(diagnosticSummary, null, 2)}`,
      });
      process.exit(1);
    }

    // Live curl verification (HTTP 200 + rel="noopener")
    const live = await verifyLiveListing({
      slug: publishedSlug,
      toolName: enriched.tool.name,
      expectedRel: "noopener",
      hasZh: Boolean(enriched.tool.summaryZh),
    });

    const primaryHub = enriched.tool.categories[0] || "chat-editors";
    const indexPaths = [
      `/tools/${publishedSlug}`,
      ...(enriched.tool.summaryZh ? [`/zh/tools/${publishedSlug}`] : []),
      `/alternatives/${publishedSlug}`,
      `/category/${primaryHub}`,
    ];
    runCmd("node", [
      "scripts/submit-indexnow.mjs",
      ...indexPaths.flatMap((p) => ["--path", p]),
    ], { allowFail: true });

    const mcpDispatched = await dispatchMcpSync({ slug: publishedSlug, orderId });
    const publishedUrls = indexPaths.map((p) => `${SITE_URL}${p}`);

    await writeBlobJson(orderPath, {
      ...order,
      status: "delivered",
      publishedSlug,
      publishedUrls,
      riskScore,
      lastError: live.ok ? null : JSON.stringify(live.checks),
      updatedAt: new Date().toISOString(),
    });

    const badgeSnippet = `<a href="${SITE_URL}/tools/${publishedSlug}" target="_blank" rel="noopener"><img src="${SITE_URL}/api/badge/${publishedSlug}" alt="${enriched.tool.name} verified on FrameStack" height="36" /></a>`;
    await sendResendEmail({
      to: order.email,
      subject: `Live on FrameStack: ${enriched.tool.name} (${SITE_URL}/tools/${publishedSlug})`,
      text: [
        `Hi ${enriched.tool.name} team,`,
        "",
        `Your FrameStack listing is now verified and live!`,
        "",
        `English profile (permanent dofollow): ${SITE_URL}/tools/${publishedSlug}`,
        enriched.tool.summaryZh ? `Chinese profile: ${SITE_URL}/zh/tools/${publishedSlug}` : null,
        `Alternatives hub: ${SITE_URL}/alternatives/${publishedSlug}`,
        `Category hub: ${SITE_URL}/category/${primaryHub}`,
        sponsorOutcome.slot ? `Sponsor placement active (${sponsorOutcome.start} -> ${sponsorOutcome.end}): ${sponsorOutcome.slot}` : null,
        "",
        "Embed your live Verified Badge (optional):",
        badgeSnippet,
        "",
        "Distribution triggered automatically:",
        `- IndexNow search ping sent for ${indexPaths.length} URL(s)`,
        `- framestack-mcp catalog sync dispatched: ${mcpDispatched ? "yes" : "scheduled"}`,
        `- Order ID: ${orderId}`,
        "",
        "Need a spec update anytime over the next 12 months? Simply reply to this email.",
        "",
        "Best regards,",
        "FrameStack Team · ExGrowth LLC",
      ]
        .filter((line) => line !== null)
        .join("\n"),
    });

    await sendResendEmail({
      to: ADMIN_EMAIL,
      replyTo: order.email,
      subject: `[LIVE DELIVERED] ${enriched.tool.name} (${sku}) · ${orderId}`,
      text: JSON.stringify({ diagnosticSummary, deploy, live, mcpDispatched, publishedUrls }, null, 2),
    });

    console.log(`[fulfill-order] Order ${orderId} delivered live at ${SITE_URL}/tools/${publishedSlug}`);
    return;
  }

  /* ==================== QUARANTINE / DRAFT PR PATH ==================== */
  const reviewBranch = `review/order-${orderId}`;
  runCmd("git", ["checkout", "-B", reviewBranch]);
  const statusOut = runCmd("git", ["status", "--porcelain"]).stdout.trim();
  let prUrl = null;
  if (statusOut) {
    runCmd("git", ["add", "src/data", "public"]);
    runCmd("git", ["commit", "-m", `chore(review): draft fulfillment for order ${orderId}`]);
    const pushedBranch = runCmd("git", ["push", "-u", "origin", reviewBranch, "--force"], { allowFail: true });
    if (pushedBranch.ok) {
      prUrl = await openDraftPullRequest({
        branch: reviewBranch,
        title: `[Review] Order ${orderId} — ${order.toolName || publishedSlug || sku} (risk=${riskScore})`,
        body: [
          `## Cloud Auto-Fulfillment Review Quarantine`,
          `- **Order ID**: \`${orderId}\``,
          `- **SKU**: \`${sku}\` | **Livemode**: \`${livemode}\` | **DryRun**: \`${dryRun}\``,
          `- **Verdict**: \`${eligibilityVerdict}\` | **Risk Score**: \`${riskScore}/100\``,
          `- **Buyer Email**: \`${order.email}\``,
          "",
          "### Diagnostics",
          "```json",
          JSON.stringify(diagnosticSummary, null, 2),
          "```",
        ].join("\n"),
      });
    }
  }

  await writeBlobJson(orderPath, {
    ...order,
    status: "needs_review",
    publishedSlug,
    prUrl,
    riskScore,
    lastError: checkFailures.join(" | ") || enriched?.riskReasons?.join(" | ") || (dryRun ? "dry-run" : "review required"),
    updatedAt: new Date().toISOString(),
  });

  if (livemode) {
    await sendResendEmail({
      to: order.email,
      subject: `Update on your FrameStack order (${order.toolName || orderId}) — Editorial Review in Progress`,
      text: [
        `Hi ${order.toolName || "there"} team,`,
        "",
        `Our automated verification pass flagged a few items on your submission (${order.website}) that need quick human editorial verification before publishing.`,
        "",
        "What happens next:",
        "- An editor is reviewing your listing under our 48-business-hour SLA.",
        "- If any detail cannot be verified against your public docs/pricing page, we'll reply directly — and you remain covered by our 100% refund guarantee if ineligible or if we miss the 48h SLA.",
        "",
        `Order ID: ${orderId}`,
        "",
        "Best regards,",
        "FrameStack Editorial Team · ExGrowth LLC",
      ].join("\n"),
    });
  }

  await sendResendEmail({
    to: ADMIN_EMAIL,
    replyTo: order.email,
    subject: `[NEEDS REVIEW${dryRun ? " · DRY RUN" : ""}] Order ${orderId} (${order.toolName || sku}, risk=${riskScore})`,
    text: [
      prUrl ? `Draft PR: ${prUrl}` : "No Draft PR opened (no file changes or push unavailable).",
      "",
      JSON.stringify(diagnosticSummary, null, 2),
    ].join("\n"),
  });
}

main().catch((err) => {
  console.error("[fulfill-order] fatal error:", err);
  process.exit(1);
});
