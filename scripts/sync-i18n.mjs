#!/usr/bin/env node
/**
 * Incremental sha256 i18n translator & validator for FrameStack (22 locales).
 *
 * Usage:
 *   node scripts/sync-i18n.mjs --verify-only
 *   node scripts/sync-i18n.mjs --dry-run --tier 1
 *   node scripts/sync-i18n.mjs --locales ja,ko,de --slugs kling-o1,imagera-mcp
 *   GEMINI_API_KEY=... node scripts/sync-i18n.mjs --tier 1 --limit 30
 *
 * Callable directly by `.github/workflows/fulfill-order.yml` with `--slugs <slug>`
 * so every newly published paid/free tool automatically syncs across locales.
 */
import crypto from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");

const TOOLS_JSON_PATH = path.join(REPO_ROOT, "src/data/tools.json");
const TOOLS_I18N_DIR = path.join(REPO_ROOT, "src/data/i18n/tools");
const HUBS_I18N_DIR = path.join(REPO_ROOT, "src/data/i18n/hubs");
const DICT_DIR = path.join(REPO_ROOT, "src/i18n/dictionaries");

const LOCALIZED_LOCALES = [
  { code: "zh", name: "Simplified Chinese (zh-CN)", tier: 1 },
  { code: "ja", name: "Japanese", tier: 1 },
  { code: "ko", name: "Korean", tier: 1 },
  { code: "de", name: "German", tier: 1 },
  { code: "fr", name: "French", tier: 1 },
  { code: "es", name: "Spanish", tier: 1 },
  { code: "pt", name: "Brazilian Portuguese", tier: 1 },
  { code: "zh-Hant", name: "Traditional Chinese (Taiwan, zh-TW)", tier: 2 },
  { code: "it", name: "Italian", tier: 2 },
  { code: "ar", name: "Arabic (Modern Standard, RTL)", tier: 2 },
  { code: "hi", name: "Hindi", tier: 2 },
  { code: "nl", name: "Dutch", tier: 2 },
  { code: "pl", name: "Polish", tier: 2 },
  { code: "sv", name: "Swedish", tier: 2 },
  { code: "tr", name: "Turkish", tier: 2 },
  { code: "vi", name: "Vietnamese", tier: 3 },
  { code: "id", name: "Indonesian", tier: 3 },
  { code: "th", name: "Thai", tier: 3 },
  { code: "ms", name: "Malay", tier: 3 },
  { code: "ru", name: "Russian", tier: 3 },
  { code: "uk", name: "Ukrainian", tier: 3 },
];

/** Technical acronyms that MUST NOT be translated or mangled when present in EN source. */
export const PROTECTED_TERMS = [
  "MCP",
  "API",
  "CLI",
  "SDK",
  "NLE",
  "FFmpeg",
  "XML",
  "FCPXML",
  "EDL",
  "UXP",
  "JSON",
];

export function computeToolSourceHash(tool) {
  const payload = JSON.stringify({
    name: tool.name,
    summary: (tool.summary || "").trim(),
    category: tool.categories?.[0] ?? "",
    controlSurface: [...(tool.controlSurface ?? [])].sort(),
    exports: [...(tool.exports ?? [])].sort(),
  });
  return crypto.createHash("sha256").update(payload).digest("hex").slice(0, 16);
}

export function validateTranslationEntry(tool, entry) {
  const errors = [];
  if (!entry || typeof entry.summary !== "string" || entry.summary.trim().length < 12) {
    errors.push("summary missing or too short (<12 chars)");
    return errors;
  }
  const src = tool.summary || "";
  const out = entry.summary;
  // Ensure critical acronyms appearing as standalone tokens in source stay intact if referenced.
  for (const term of ["MCP", "FCPXML", "FFmpeg"]) {
    const re = new RegExp(`\\b${term}\\b`);
    if (re.test(src) && !out.toLowerCase().includes(term.toLowerCase())) {
      errors.push(`missing protected term "${term}"`);
    }
  }
  if (/&#\d+;|&amp;|<script/i.test(out)) {
    errors.push("contains raw HTML entities or script markup");
  }
  if (!entry.sourceHash || typeof entry.sourceHash !== "string") {
    errors.push("missing sourceHash");
  }
  if (!entry.updatedAt || !/^\d{4}-\d{2}-\d{2}$/.test(entry.updatedAt)) {
    errors.push("invalid updatedAt date");
  }
  if (entry.status !== "curated" && entry.status !== "verified-ai") {
    errors.push(`invalid status: ${entry.status}`);
  }
  return errors;
}

function parseArgs(argv) {
  const args = {
    locales: null,
    slugs: null,
    tier: null,
    limit: 50,
    dryRun: false,
    verifyOnly: false,
    backfillZh: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--dry-run") args.dryRun = true;
    else if (a === "--verify-only") args.verifyOnly = true;
    else if (a === "--backfill-zh") args.backfillZh = true;
    else if (a === "--locales" && argv[i + 1]) args.locales = argv[++i].split(",").map((s) => s.trim()).filter(Boolean);
    else if (a === "--slugs" && argv[i + 1]) args.slugs = argv[++i].split(",").map((s) => s.trim()).filter(Boolean);
    else if (a === "--tier" && argv[i + 1]) args.tier = Number(argv[++i]);
    else if (a === "--limit" && argv[i + 1]) args.limit = Math.max(1, Number(argv[++i]) || 50);
  }
  return args;
}

function readJsonSafe(filePath) {
  if (!existsSync(filePath)) return {};
  return JSON.parse(readFileSync(filePath, "utf8"));
}

async function translateBatchWithGemini({ apiKey, localeMeta, batch }) {
  const model = process.env.GEMINI_I18N_MODEL || "gemini-2.5-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const prompt = [
    `You are a senior technical localization editor for FrameStack (an AI agent video editing tools directory).`,
    `Translate each tool's English summary into natural, idiomatic ${localeMeta.name}.`,
    `STRICT RULES:`,
    `1. NEVER translate or alter technical acronyms/tokens: ${PROTECTED_TERMS.join(", ")}, React, HTML, TypeScript, Python, Premiere Pro, DaVinci Resolve, Final Cut Pro, CapCut, Claude Code, Cursor, Codex.`,
    `2. NEVER translate brand/product names (keep each tool's "name" exact).`,
    `3. Keep each summary factual, concise (1–2 sentences, max 190 chars), and strictly faithful to the English source — zero hype or fabricated features.`,
    `4. Return ONLY a JSON object mapping each slug to its translated summary string.`,
    ``,
    `Input items:`,
    JSON.stringify(batch.map((t) => ({ slug: t.slug, name: t.name, summary: t.summary })), null, 2),
  ].join("\n");

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.15,
        responseMimeType: "application/json",
      },
    }),
    signal: AbortSignal.timeout(45000),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Gemini API HTTP ${res.status}: ${body.slice(0, 240)}`);
  }
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Empty Gemini response");
  return JSON.parse(text);
}

function runVerifyOnly(tools) {
  const bySlug = new Map(tools.map((t) => [t.slug, t]));
  const enDict = readJsonSafe(path.join(DICT_DIR, "en.json"));
  const enTopKeys = Object.keys(enDict).sort();
  let failures = 0;

  for (const loc of LOCALIZED_LOCALES) {
    const dictPath = path.join(DICT_DIR, `${loc.code}.json`);
    if (!existsSync(dictPath)) {
      console.error(`[FAIL] Missing dictionary: ${dictPath}`);
      failures++;
      continue;
    }
    const dict = readJsonSafe(dictPath);
    for (const k of enTopKeys) {
      if (!(k in dict)) {
        console.error(`[FAIL] ${loc.code} dictionary missing section "${k}"`);
        failures++;
      }
    }

    const hubPath = path.join(HUBS_I18N_DIR, `${loc.code}.json`);
    if (!existsSync(hubPath)) {
      console.error(`[FAIL] Missing hubs overlay: ${hubPath}`);
      failures++;
    } else {
      const hubs = readJsonSafe(hubPath);
      if (Object.keys(hubs).length < 11) {
        console.error(`[FAIL] ${loc.code} hubs overlay has only ${Object.keys(hubs).length}/11 hubs`);
        failures++;
      }
    }

    const toolPath = path.join(TOOLS_I18N_DIR, `${loc.code}.json`);
    if (!existsSync(toolPath)) {
      console.error(`[FAIL] Missing tools overlay: ${toolPath}`);
      failures++;
      continue;
    }
    const entries = readJsonSafe(toolPath);
    let validCount = 0;
    for (const [slug, entry] of Object.entries(entries)) {
      const tool = bySlug.get(slug);
      if (!tool) continue;
      const errs = validateTranslationEntry(tool, entry);
      if (errs.length) {
        console.error(`[FAIL] ${loc.code}/${slug}: ${errs.join("; ")}`);
        failures++;
      } else {
        validCount++;
      }
    }
    console.log(`[OK] ${loc.code.padEnd(7)} dict=${Object.keys(dict).length} sections | tools=${validCount} valid`);
  }

  if (failures > 0) {
    console.error(`i18n verification failed with ${failures} error(s).`);
    process.exit(1);
  }
  console.log(`PASS: All 22 dictionaries, 21 hub overlays, and 21 tool overlays verified cleanly.`);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const tools = JSON.parse(readFileSync(TOOLS_JSON_PATH, "utf8"));

  if (args.verifyOnly) {
    runVerifyOnly(tools);
    return;
  }

  mkdirSync(TOOLS_I18N_DIR, { recursive: true });
  const targetLocales = LOCALIZED_LOCALES.filter((l) => {
    if (args.locales && !args.locales.includes(l.code)) return false;
    if (args.tier && l.tier !== args.tier) return false;
    return true;
  });

  const targetTools = (args.slugs ? tools.filter((t) => args.slugs.includes(t.slug)) : tools)
    .toSorted((a, b) => Object.keys(b.evidence ?? {}).length - Object.keys(a.evidence ?? {}).length)
    .slice(0, args.limit);

  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  const today = new Date().toISOString().slice(0, 10);

  for (const loc of targetLocales) {
    const filePath = path.join(TOOLS_I18N_DIR, `${loc.code}.json`);
    const existing = readJsonSafe(filePath);
    const pending = targetTools.filter((tool) => {
      const hash = computeToolSourceHash(tool);
      const cur = existing[tool.slug];
      if (!cur) return true;
      if (cur.status === "curated" && cur.summary?.trim()) return false;
      return cur.sourceHash !== hash;
    });

    console.log(`[sync-i18n] ${loc.code}: ${Object.keys(existing).length} existing, ${pending.length} pending`);
    if (!pending.length) continue;

    if (args.dryRun || !apiKey) {
      if (!apiKey && !args.dryRun) {
        console.log(`[sync-i18n] GEMINI_API_KEY not set; skipping live translation for ${loc.code} (${pending.length} pending).`);
      }
      continue;
    }

    const BATCH_SIZE = 15;
    let updated = 0;
    for (let i = 0; i < pending.length; i += BATCH_SIZE) {
      const batch = pending.slice(i, i + BATCH_SIZE);
      const translated = await translateBatchWithGemini({ apiKey, localeMeta: loc, batch });
      for (const tool of batch) {
        const text = translated?.[tool.slug];
        if (typeof text !== "string" || text.trim().length < 12) continue;
        const candidate = {
          summary: text.trim(),
          sourceHash: computeToolSourceHash(tool),
          updatedAt: today,
          status: "verified-ai",
        };
        const errs = validateTranslationEntry(tool, candidate);
        if (errs.length) {
          console.warn(`[sync-i18n] rejected ${loc.code}/${tool.slug}: ${errs.join("; ")}`);
          continue;
        }
        existing[tool.slug] = candidate;
        updated++;
      }
    }

    if (updated > 0) {
      const sorted = Object.fromEntries(Object.entries(existing).sort(([a], [b]) => a.localeCompare(b)));
      writeFileSync(filePath, `${JSON.stringify(sorted, null, 2)}\n`);
      console.log(`[sync-i18n] wrote ${updated} updated entries to src/data/i18n/tools/${loc.code}.json`);
    }
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error("[sync-i18n] failed:", err);
    process.exit(1);
  });
}
