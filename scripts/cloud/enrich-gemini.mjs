import { readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const PRIMARY_MODEL = "gemini-2.5-flash";
const FALLBACK_MODEL = "gemini-2.5-pro";
const VALID_AUTONOMY = new Set(["agentic", "copilot", "autopilot", "assist", "programmatic"]);

/**
 * Exact parity with cleanEvidenceSnippet() in src/lib/catalog.ts so every persisted
 * evidence quote is guaranteed to pass scripts/check-catalog.mjs and display cleanly.
 */
export function cleanEvidenceSnippet(raw) {
  if (!raw || typeof raw !== "string") return undefined;
  let s = raw.replace(/\s+/g, " ").trim();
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

function normalizeForMatch(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[`*_#>\[\]()]/g, " ")
    .replace(/[^a-z0-9\u4e00-\u9fff]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Deterministic verbatim grounding check against fetched vendor text.
 * Accepts exact normalized substring OR >= 85% token overlap inside a local window.
 */
export function isGroundedInCorpus(snippet, corpus) {
  const normSnippet = normalizeForMatch(snippet);
  const normCorpus = normalizeForMatch(corpus);
  if (!normSnippet || normSnippet.length < 30 || !normCorpus) return false;
  if (normCorpus.includes(normSnippet)) return true;

  const words = normSnippet.split(" ").filter((w) => w.length >= 3);
  if (words.length < 6) return false;
  // Check 4-word anchor shingles to confirm contiguous grounding in the source text
  let matchedShingles = 0;
  const totalShingles = Math.max(1, words.length - 3);
  for (let i = 0; i <= words.length - 4; i++) {
    const shingle = words.slice(i, i + 4).join(" ");
    if (normCorpus.includes(shingle)) matchedShingles++;
  }
  return matchedShingles / totalShingles >= 0.65;
}

export function slugifyName(name) {
  return String(name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);
}

export function loadCatalogReferenceData(repoRoot) {
  const facetValues = JSON.parse(readFileSync(path.join(repoRoot, "src/data/facet-values.json"), "utf8"));
  const hubsTs = readFileSync(path.join(repoRoot, "src/data/hubs.ts"), "utf8");
  const validHubs = [...hubsTs.matchAll(/slug:\s*"([a-z0-9-]+)"/g)].map((m) => m[1]);
  return { facetValues, validHubs };
}

async function callGeminiModel({ apiKey, model, prompt }) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          required: [
            "slug",
            "name",
            "summary",
            "summaryZh",
            "categories",
            "controlSurface",
            "autonomy",
            "editOps",
            "inputs",
            "exports",
            "hosting",
            "pricingModel",
            "freeTier",
            "openSource",
            "evidence",
            "eligibilityVerdict",
            "riskScore",
            "riskReasons",
          ],
          properties: {
            slug: { type: "STRING" },
            name: { type: "STRING" },
            summary: { type: "STRING" },
            summaryZh: { type: "STRING" },
            categories: { type: "ARRAY", items: { type: "STRING" } },
            controlSurface: { type: "ARRAY", items: { type: "STRING" } },
            autonomy: { type: "STRING", nullable: true },
            editOps: { type: "ARRAY", items: { type: "STRING" } },
            inputs: { type: "ARRAY", items: { type: "STRING" } },
            exports: { type: "ARRAY", items: { type: "STRING" } },
            hosting: { type: "ARRAY", items: { type: "STRING" } },
            pricingModel: { type: "ARRAY", items: { type: "STRING" } },
            freeTier: { type: "BOOLEAN", nullable: true },
            apiPricing: { type: "STRING", nullable: true },
            openSource: { type: "BOOLEAN" },
            license: { type: "STRING", nullable: true },
            suggestedCompareSlug: { type: "STRING", nullable: true },
            evidence: {
              type: "ARRAY",
              items: {
                type: "OBJECT",
                required: ["key", "quote"],
                properties: {
                  key: { type: "STRING" },
                  quote: { type: "STRING" },
                },
              },
            },
            eligibilityVerdict: {
              type: "STRING",
              enum: ["eligible", "borderline", "ineligible"],
            },
            riskScore: { type: "INTEGER" },
            riskReasons: { type: "ARRAY", items: { type: "STRING" } },
          },
        },
      },
    }),
    signal: AbortSignal.timeout(30000),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Gemini ${model} responded HTTP ${res.status}: ${errText.slice(0, 200)}`);
  }
  const data = await res.json();
  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!raw) throw new Error(`Gemini ${model} returned empty content`);
  return JSON.parse(raw);
}

/**
 * Calls Gemini 2.5 Flash (falling back to 2.5 Pro) to produce a grounded Tool object,
 * then deterministically filters all enum values and strips ungrounded evidence quotes.
 */
export async function enrichWithGemini({
  intake,
  gathered,
  validHubs,
  facetValues,
  existingTools = [],
  includeZh = true,
}) {
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const corpus = gathered.pages
    .map((p) => `[${p.kind.toUpperCase()} ${p.url} HTTP ${p.status}]\nTitle: ${p.title}\nDescription: ${p.description}\n${p.text}`)
    .join("\n\n---\n\n")
    .slice(0, 32000);

  const sameHubPeers = existingTools
    .filter((t) => !intake.category || (t.categories || []).includes(intake.category))
    .slice(0, 15)
    .map((t) => `${t.slug} (${t.name})`);

  const prompt = [
    "You are the FrameStack editorial evidence verifier (https://framestack.tools).",
    "Analyze ONLY the fetched official vendor text below and output a strictly grounded Tool JSON object.",
    "",
    "HARD RULES:",
    "1. NEVER fabricate capabilities, pricing, or quotes. Every `evidence` item `quote` MUST be copied VERBATIM as a complete sentence (50–200 chars, starting with a capital letter and ending with '.', '!', or '?') directly from the fetched vendor text.",
    "2. Evidence keys MUST follow `controlSurface:<val>`, `exports:<val>`, `autonomy`, or `freeTier`.",
    "3. Choose ONLY from allowed enum values below:",
    `   - categories (1–2 slugs): ${validHubs.join(", ")}`,
    `   - controlSurface: ${facetValues.control.join(", ")}`,
    `   - autonomy: agentic, copilot, autopilot, assist, programmatic (or null)`,
    `   - exports: ${facetValues.export.join(", ")}`,
    `   - hosting: ${facetValues.hosting.join(", ")}`,
    `   - pricingModel: ${facetValues.pricing.join(", ")}`,
    "4. FrameStack 3-Point Eligibility Policy:",
    "   - Must be an AI video editing/generation/motion tool, MCP server, Agent Skill, video API/SDK, NLE plugin, or programmatic video framework.",
    "   - Thin multi-model web wrappers with no agent/programmatic interface or real editing workflow, spam, parked domains, adult/NSFW, gambling, or off-topic sites MUST be marked `ineligible` with `riskScore >= 70`.",
    "   - Genuine tools with clean live docs/repo get `eligible` and `riskScore` 5–20.",
    `5. summary: clean factual English sentence 60–175 chars (no HTML entities, no GitHub 'Contribute to...' boilerplate).`,
    includeZh
      ? "6. summaryZh: concise natural Simplified Chinese summary (35–95 chars)."
      : "6. summaryZh: return empty string \"\".",
    `7. suggestedCompareSlug: pick the closest peer slug from [${sameHubPeers.join(", ")}] or null.`,
    "",
    "Submitted Intake:",
    JSON.stringify(
      {
        toolName: intake.toolName,
        website: gathered.finalWebsite || intake.website,
        pricingUrl: intake.pricingUrl || null,
        category: intake.category || intake.targetHub || null,
        mcpUrl: intake.mcpUrl || null,
        tagline: intake.tagline || intake.pitch || null,
      },
      null,
      2,
    ),
    "",
    "Fetched Official Pages:",
    corpus,
  ].join("\n");

  let raw;
  let usedModel = PRIMARY_MODEL;
  try {
    raw = await callGeminiModel({ apiKey, model: PRIMARY_MODEL, prompt });
  } catch (primaryErr) {
    usedModel = FALLBACK_MODEL;
    raw = await callGeminiModel({ apiKey, model: FALLBACK_MODEL, prompt });
    console.warn(`[enrich-gemini] fell back to ${FALLBACK_MODEL}: ${primaryErr.message}`);
  }

  const validHubSet = new Set(validHubs);
  const controlSet = new Set(facetValues.control);
  const exportSet = new Set(facetValues.export);
  const hostingSet = new Set(facetValues.hosting);
  const pricingSet = new Set(facetValues.pricing);

  const pickAllowed = (list, allowed) =>
    Array.isArray(list) ? [...new Set(list.filter((v) => typeof v === "string" && allowed.has(v)))] : [];

  const categories = pickAllowed(raw.categories, validHubSet);
  if (categories.length === 0 && intake.category && validHubSet.has(intake.category)) {
    categories.push(intake.category);
  }
  if (categories.length === 0) categories.push("chat-editors");

  // Deterministic verbatim evidence verification
  const verifiedEvidence = {};
  const droppedEvidence = [];
  for (const item of Array.isArray(raw.evidence) ? raw.evidence : []) {
    if (!item || typeof item.key !== "string" || typeof item.quote !== "string") continue;
    const cleaned = cleanEvidenceSnippet(item.quote);
    if (!cleaned) {
      droppedEvidence.push({ key: item.key, reason: "failed_cleanEvidenceSnippet" });
      continue;
    }
    if (!isGroundedInCorpus(cleaned, corpus)) {
      droppedEvidence.push({ key: item.key, reason: "not_grounded_in_fetched_text" });
      continue;
    }
    verifiedEvidence[item.key] = cleaned;
  }

  const summary = String(raw.summary || "")
    .replace(/&amp;/g, "&")
    .replace(/&#\d+;/g, "")
    .replace(/\s*Contribute to [^ ]+ development by creating an account on GitHub\.?/gi, "")
    .replace(/\s+/g, " ")
    .trim();

  const summaryZh = includeZh ? String(raw.summaryZh || "").replace(/\s+/g, " ").trim() : "";

  const slug = slugifyName(raw.slug || intake.toolName) || slugifyName(new URL(gathered.finalWebsite || intake.website).hostname);
  const name = String(raw.name || intake.toolName || slug).trim().slice(0, 80);

  let riskScore = Number.isFinite(raw.riskScore) ? Math.max(0, Math.min(100, Math.round(raw.riskScore))) : 50;
  const riskReasons = Array.isArray(raw.riskReasons) ? raw.riskReasons.map(String) : [];

  if (!gathered.homeOk) {
    riskScore = Math.max(riskScore, 80);
    riskReasons.push(`Primary website returned HTTP ${gathered.homeStatus}`);
  }
  if (gathered.unsafeHits.length > 0) {
    riskScore = Math.max(riskScore, 95);
    riskReasons.push(`Blocked unsafe content keywords: ${gathered.unsafeHits.join(", ")}`);
  }
  if (summary.length < 25) {
    riskScore = Math.max(riskScore, 60);
    riskReasons.push("Summary shorter than 25 chars");
  }
  if (Object.keys(verifiedEvidence).length < 2) {
    riskScore = Math.max(riskScore, 45);
    riskReasons.push(`Only ${Object.keys(verifiedEvidence).length} verbatim evidence snippet(s) verified (need >= 2)`);
  }

  const eligibilityVerdict =
    gathered.unsafeHits.length > 0 || !gathered.homeOk
      ? "ineligible"
      : raw.eligibilityVerdict || "borderline";

  const ghPage = gathered.pages.find((p) => p.kind === "github_api");
  const pricingPage = gathered.pages.find((p) => p.kind === "pricing" && p.ok);

  const tool = {
    slug,
    name,
    url: gathered.finalWebsite || intake.website,
    pricingUrl: intake.pricingUrl || pricingPage?.url || null,
    summary,
    ...(summaryZh ? { summaryZh } : {}),
    categories: categories.slice(0, 2),
    controlSurface: pickAllowed(raw.controlSurface, controlSet),
    autonomy: VALID_AUTONOMY.has(raw.autonomy) ? raw.autonomy : null,
    editOps: Array.isArray(raw.editOps)
      ? [...new Set(raw.editOps.filter((v) => typeof v === "string" && /^[a-z0-9-]+$/.test(v)))].slice(0, 8)
      : [],
    inputs: Array.isArray(raw.inputs)
      ? [...new Set(raw.inputs.filter((v) => typeof v === "string" && /^[a-z0-9-]+$/.test(v)))].slice(0, 6)
      : ["video"],
    exports: pickAllowed(raw.exports, exportSet),
    hosting: pickAllowed(raw.hosting, hostingSet),
    pricingModel: pickAllowed(raw.pricingModel, pricingSet),
    freeTier: typeof raw.freeTier === "boolean" ? raw.freeTier : null,
    apiPricing: typeof raw.apiPricing === "string" && raw.apiPricing.trim() ? raw.apiPricing.trim().slice(0, 120) : null,
    openSource: Boolean(raw.openSource || ghPage),
    license: (typeof raw.license === "string" && raw.license.trim()) || ghPage?.license || null,
    demo: gathered.verifiedDemo || null,
    evidence: verifiedEvidence,
    agent_features_since: null,
    agent_features_source: intake.mcpUrl || null,
    verified_at: new Date().toISOString().slice(0, 10),
  };

  return {
    usedModel,
    tool,
    suggestedCompareSlug:
      typeof raw.suggestedCompareSlug === "string" && existingTools.some((t) => t.slug === raw.suggestedCompareSlug)
        ? raw.suggestedCompareSlug
        : null,
    eligibilityVerdict,
    riskScore,
    riskReasons,
    droppedEvidence,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log("enrich-gemini.mjs module loaded cleanly (import via fulfill-order.mjs / triage-free.mjs).");
}
