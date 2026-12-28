/**
 * FrameStack v3 Recommendation & Stack Assembly Engine.
 *
 * Truth-First Architecture (per `ai-native-product-craft` skill):
 * - Path 1 (`engine: "hybrid-ai"`): Active ONLY when `GEMINI_API_KEY` is configured.
 *   Uses `@google/genai` `gemini-embedding-001` (`256` dims + mandatory `l2Normalize`) +
 *   Neon `pgvector` cosine retrieval (when embeddings exist) + `gemini-2.5-flash-lite`
 *   structured JSON rationale for `mode: "stack"` with strict server-side candidate allowlist
 *   grounding so no tool can ever be hallucinated.
 * - Path 2 (`engine: "deterministic"`): Active when `GEMINI_API_KEY` is unset (or on upstream
 *   AI error). Explicitly labeled `engine: "deterministic"` — ZERO fake AI! Uses real
 *   bilingual synonym matching, hard/soft constraint predicates, verified evidence counts,
 *   and build-time compatibility graph (`neighbors.json`) to produce a real 3-node workflow
 *   pipeline with runner-ups #2/#3 for live Swap, honest cost breakdown, and real MCP/CLI/MD
 *   snippets from `officialResources`.
 */
import { createHash } from "node:crypto";
import { GoogleGenAI } from "@google/genai";
import { and, eq, gt, sql } from "drizzle-orm";
import { getDb, isDbConfigured } from "@/db/index";
import { recommendCache } from "@/db/schema";
import { getTool, hostOf, score, summaryFor, tools } from "@/lib/catalog";
import { getPairedTools, type HydratedPairedTool } from "@/lib/neighbors";
import { expandQueryTerms, normalizeQueryText } from "@/lib/search-synonyms";
import type { Locale, Tool } from "@/lib/types";

export type RecommendMode = "search" | "stack";
export type RecommendBudget = "free" | "under-30" | "pro" | "any";
export type RecommendEngineKind = "hybrid-ai" | "deterministic";

export interface RecommendRequestInput {
  mode: RecommendMode;
  query?: string;
  goal?: string;
  controls?: string[];
  budget?: RecommendBudget;
  hosting?: string[];
  exports?: string[];
  locale?: string;
}

export interface RecommendSearchHit {
  slug: string;
  name: string;
  host: string;
  categories: string[];
  summary: string;
  matchPct: number;
  verifiedCount: number;
  freeTier: boolean | null;
  openSource: boolean;
  controlSurface: string[];
  exports: string[];
  matchedSignals: string[];
}

export interface StackNodeOption {
  slug: string;
  name: string;
  host: string;
  summary: string;
  matchPct: number;
  verifiedCount: number;
  freeTier: boolean | null;
  openSource: boolean;
  pricingModel: string[];
  controlSurface: string[];
  exports: string[];
  url: string;
}

export interface StackPipelineNode {
  step: "01" | "02" | "03";
  stage: "ingest-cut" | "edit-caption" | "mcp-export";
  stageLabel: string;
  stageLabelZh: string;
  primary: StackNodeOption;
  alternatives: StackNodeOption[]; // runner-ups #2 and #3 for live Swap
  roleSummary: string;
  handoffToNext: string | null;
}

export interface RecommendSnippets {
  mcpJson: string;
  cli: string;
  markdown: string;
}

export interface RecommendCostSummary {
  estimatedMonthlyUsd: number | null;
  rangeLabel: string;
  rangeLabelZh: string;
  freeStackPossible: boolean;
  notes: string;
  notesZh: string;
}

export interface RecommendResult {
  mode: RecommendMode;
  engine: RecommendEngineKind;
  engineNotice: string;
  cached: boolean;
  locale: string;
  queryHash: string;
  elapsedMs: number;
  hits?: RecommendSearchHit[];
  stackTitle?: string;
  nodes?: StackPipelineNode[];
  cost?: RecommendCostSummary;
  snippets?: RecommendSnippets;
}

export const MAX_RECOMMEND_QUERY_LENGTH = 240;
const EMBEDDING_MODEL = "gemini-embedding-001";
const EMBEDDING_DIMS = 256;
const RATIONALE_MODEL = "gemini-2.5-flash-lite";
const CATALOG_VERSION = "v3-225";

/** Mandatory L2 normalization for `gemini-embedding-001` vectors below 3,072 dims. */
export function l2Normalize(vec: readonly number[]): number[] {
  let sumSq = 0;
  for (let i = 0; i < vec.length; i++) {
    sumSq += vec[i] * vec[i];
  }
  const norm = Math.sqrt(sumSq);
  if (!Number.isFinite(norm) || norm === 0) {
    return vec.map(() => 0);
  }
  return vec.map((v) => v / norm);
}

/**
 * Strict server-side candidate allowlist validator so LLM output can NEVER invent
 * or hallucinate tool slugs outside the retrieved candidate set.
 */
export function validateGroundedSlugs(
  proposedSlugs: readonly string[],
  allowedCandidateSlugs: ReadonlySet<string>,
): string[] {
  const valid: string[] = [];
  const seen = new Set<string>();
  for (const raw of proposedSlugs) {
    if (typeof raw !== "string") continue;
    const slug = raw.trim().toLowerCase();
    if (!slug || seen.has(slug)) continue;
    if (!allowedCandidateSlugs.has(slug)) continue;
    if (!getTool(slug)) continue;
    seen.add(slug);
    valid.push(slug);
  }
  return valid;
}

function resolveLocale(raw?: string): Locale {
  return raw === "zh" ? "zh" : "en";
}

function buildCanonicalQueryHash(input: {
  mode: RecommendMode;
  normalizedQuery: string;
  goal: string;
  controls: string[];
  budget: RecommendBudget;
  hosting: string[];
  exports: string[];
  locale: string;
}): string {
  const canonical = JSON.stringify({
    v: CATALOG_VERSION,
    mode: input.mode,
    q: input.normalizedQuery,
    g: input.goal,
    c: [...input.controls].sort(),
    b: input.budget,
    h: [...input.hosting].sort(),
    e: [...input.exports].sort(),
    l: input.locale,
  });
  return createHash("sha256").update(canonical).digest("hex");
}

function extractImplicitConstraints(normalizedQuery: string): {
  budget?: RecommendBudget;
  controls: string[];
  hosting: string[];
  exports: string[];
} {
  const controls: string[] = [];
  const hosting: string[] = [];
  const exports: string[] = [];
  let budget: RecommendBudget | undefined;

  if (/\b(free|oss|open[- ]?source|zero cost|\$0)\b|免费|开源|白嫖|无水印/.test(normalizedQuery)) {
    budget = "free";
  }
  if (/\bmcp\b|claude|cursor|codex/.test(normalizedQuery)) controls.push("mcp");
  if (/\bcli\b|命令行|terminal/.test(normalizedQuery)) controls.push("cli");
  if (/\bapi\b|\bsdk\b/.test(normalizedQuery)) controls.push("api");
  if (/\bplugin\b|插件/.test(normalizedQuery)) controls.push("plugin");
  if (/\bskill\b|技能/.test(normalizedQuery)) controls.push("skill");

  if (/\b(local|offline|self[- ]?host)\b|本地|离线|自托管/.test(normalizedQuery)) {
    hosting.push("local-desktop", "open-source-self-host", "self-host", "desktop");
  }
  if (/\bcloud\b|云端/.test(normalizedQuery)) hosting.push("cloud");

  if (/\b(resolve|davinci)\b|达芬奇/.test(normalizedQuery)) exports.push("resolve");
  if (/\b(premiere|pr)\b/.test(normalizedQuery)) exports.push("xml-premiere", "premiere");
  if (/\b(fcp|fcpxml|final cut)\b/.test(normalizedQuery)) exports.push("fcpxml", "fcp");
  if (/\bcapcut\b|剪映/.test(normalizedQuery)) exports.push("capcut-draft");

  return { budget, controls, hosting, exports };
}

interface ScoredCandidate {
  tool: Tool;
  score: number;
  matchPct: number;
  signals: string[];
  vectorSim?: number;
}

function scoreCatalogDeterministic(params: {
  queryText: string;
  goalText: string;
  controls: string[];
  budget: RecommendBudget;
  hosting: string[];
  exports: string[];
  vectorSims?: Map<string, number>;
}): ScoredCandidate[] {
  const combinedText = `${params.queryText} ${params.goalText}`.trim();
  const normalized = normalizeQueryText(combinedText);
  const { primary, expanded } = expandQueryTerms(normalized);
  const implicit = extractImplicitConstraints(normalized);

  const targetControls = new Set([...params.controls, ...implicit.controls]);
  const targetHosting = new Set([...params.hosting, ...implicit.hosting]);
  const targetExports = new Set([...params.exports, ...implicit.exports]);
  const effectiveBudget: RecommendBudget =
    params.budget && params.budget !== "any" ? params.budget : (implicit.budget ?? "any");

  const scored: ScoredCandidate[] = [];

  for (const tool of tools) {
    const hay = normalizeQueryText(
      [
        tool.name,
        tool.slug,
        tool.summary,
        tool.summaryZh ?? "",
        ...tool.categories,
        ...tool.controlSurface,
        ...tool.editOps,
        ...tool.exports,
        ...tool.hosting,
        ...tool.pricingModel,
        tool.openSource ? "open-source oss free-oss" : "",
        tool.freeTier === true ? "free free-tier" : "",
      ].join(" "),
    );

    const signals: string[] = [];
    let lexicalHits = 0;
    let lexicalScore = 0;

    for (const term of primary) {
      if (term.length < 2) continue;
      if (tool.name.toLowerCase().includes(term) || tool.slug.includes(term)) {
        lexicalHits += 1;
        lexicalScore += 18;
        signals.push(`name:${term}`);
      } else if (hay.includes(term)) {
        lexicalHits += 1;
        lexicalScore += 10;
        signals.push(`term:${term}`);
      }
    }
    for (const syn of expanded) {
      if (syn.length < 2) continue;
      if (hay.includes(syn)) {
        lexicalScore += 5.5;
        if (signals.length < 6) signals.push(`syn:${syn}`);
      }
    }

    // Constraint matches
    let constraintMatches = 0;
    let constraintTotal = 0;

    if (targetControls.size > 0) {
      constraintTotal += 1;
      const matchedCtrl = tool.controlSurface.filter((c) => targetControls.has(c));
      if (matchedCtrl.length > 0) {
        constraintMatches += 1;
        lexicalScore += 16 + matchedCtrl.length * 4;
        signals.push(`control:${matchedCtrl[0]}`);
      }
    }
    if (targetExports.size > 0) {
      constraintTotal += 1;
      const matchedExp = tool.exports.filter((e) => targetExports.has(e));
      if (matchedExp.length > 0) {
        constraintMatches += 1;
        lexicalScore += 16 + matchedExp.length * 4;
        signals.push(`export:${matchedExp[0]}`);
      }
    }
    if (targetHosting.size > 0) {
      constraintTotal += 1;
      const matchedHost = tool.hosting.filter((h) => targetHosting.has(h));
      if (matchedHost.length > 0) {
        constraintMatches += 1;
        lexicalScore += 12;
        signals.push(`hosting:${matchedHost[0]}`);
      }
    }
    if (effectiveBudget === "free") {
      constraintTotal += 1;
      if (tool.openSource || tool.pricingModel.includes("free-oss")) {
        constraintMatches += 1;
        lexicalScore += 18;
        signals.push("open-source");
      } else if (tool.freeTier === true) {
        constraintMatches += 1;
        lexicalScore += 12;
        signals.push("free-tier");
      } else {
        lexicalScore -= 8;
      }
    } else if (effectiveBudget === "under-30") {
      constraintTotal += 1;
      if (tool.openSource || tool.freeTier === true || tool.pricingModel.includes("freemium") || tool.pricingModel.includes("one-time")) {
        constraintMatches += 1;
        lexicalScore += 10;
        signals.push("budget-friendly");
      }
    }

    const evCount = score(tool);
    const evidenceBoost = Math.min(evCount, 20) * 0.7;
    const vectorSim = params.vectorSims?.get(tool.slug);
    const vectorBoost = typeof vectorSim === "number" ? vectorSim * 55 : 0;

    // Combine deterministic multi-signal + optional pgvector cosine score
    const total = lexicalScore + evidenceBoost + vectorBoost;

    // Normalize match percentage cleanly into [48, 99]
    const rawPct =
      typeof vectorSim === "number"
        ? Math.round(
            Math.min(
              99,
              Math.max(
                52,
                vectorSim * 62 +
                  (constraintTotal > 0 ? (constraintMatches / constraintTotal) * 24 : 16) +
                  Math.min(evCount, 12) * 1.1,
              ),
            ),
          )
        : Math.round(
            Math.min(
              98,
              Math.max(
                50,
                50 +
                  Math.min(lexicalHits, 4) * 7 +
                  (constraintTotal > 0 ? (constraintMatches / constraintTotal) * 18 : 8) +
                  Math.min(evCount, 15) * 0.7,
              ),
            ),
          );

    scored.push({
      tool,
      score: Number(total.toFixed(2)),
      matchPct: rawPct,
      signals: [...new Set(signals)].slice(0, 5),
      vectorSim,
    });
  }

  scored.sort(
    (a, b) =>
      b.score - a.score ||
      score(b.tool) - score(a.tool) ||
      a.tool.name.localeCompare(b.tool.name),
  );
  return scored;
}

function toNodeOption(candidate: ScoredCandidate, locale: Locale): StackNodeOption {
  const { tool } = candidate;
  return {
    slug: tool.slug,
    name: tool.name,
    host: hostOf(tool.url),
    summary: summaryFor(tool, locale),
    matchPct: candidate.matchPct,
    verifiedCount: score(tool),
    freeTier: tool.freeTier,
    openSource: tool.openSource,
    pricingModel: tool.pricingModel,
    controlSurface: tool.controlSurface,
    exports: tool.exports,
    url: tool.url,
  };
}

function stageAffinity(tool: Tool, stage: StackPipelineNode["stage"]): number {
  const cats = new Set(tool.categories);
  const ops = new Set(tool.editOps);
  const ctrl = new Set(tool.controlSurface);

  if (stage === "ingest-cut") {
    let pts = 0;
    if (cats.has("silence-cutters")) pts += 24;
    if (ops.has("silence-removal") || ops.has("rough-cut") || ops.has("selects") || ops.has("bad-takes")) pts += 16;
    if (cats.has("prompt-to-video") || cats.has("chat-editors")) pts += 10;
    if (cats.has("agent-skills")) pts += 8;
    return pts;
  }
  if (stage === "edit-caption") {
    let pts = 0;
    if (cats.has("captions-shorts") || cats.has("nle-plugins")) pts += 22;
    if (cats.has("chat-editors") || cats.has("generative-edit")) pts += 16;
    if (ops.has("captions") || ops.has("clipping") || ops.has("reframe") || ops.has("timeline-edit") || ops.has("dubbing")) pts += 14;
    return pts;
  }
  // mcp-export
  let pts = 0;
  if (cats.has("mcp-servers") || ctrl.has("mcp")) pts += 24;
  if (cats.has("video-apis") || cats.has("code-frameworks") || cats.has("agent-native-editors")) pts += 18;
  if (ctrl.has("api") || ctrl.has("cli") || ctrl.has("sdk") || ctrl.has("skill")) pts += 10;
  if (tool.exports.some((e) => ["xml-premiere", "fcpxml", "resolve", "premiere", "mp4"].includes(e))) pts += 8;
  return pts;
}

function buildSnippetsForNodes(nodes: StackPipelineNode[], title: string): RecommendSnippets {
  const primaries = nodes.map((n) => getTool(n.primary.slug)).filter((t): t is Tool => Boolean(t));

  // 1. Real MCP JSON config using officialResources endpoints/commands where verified
  const mcpServers: Record<string, unknown> = {};
  for (const tool of primaries) {
    const res = tool.officialResources;
    if (res?.globalEndpoint) {
      mcpServers[tool.slug] = {
        url: res.globalEndpoint,
        ...(res.chinaEndpoint ? { chinaUrl: res.chinaEndpoint } : {}),
      };
      continue;
    }
    const pkgCmd = res?.links?.find((l) => l.command)?.command;
    if (pkgCmd) {
      const parts = pkgCmd.trim().split(/\s+/);
      mcpServers[tool.slug] = {
        command: parts[0],
        args: parts.slice(1),
      };
      continue;
    }
    if (tool.controlSurface.includes("mcp")) {
      mcpServers[tool.slug] = {
        command: "npx",
        args: ["-y", `${tool.slug}`],
        docs: tool.url,
      };
    }
  }
  if (Object.keys(mcpServers).length === 0 && primaries.length > 0) {
    mcpServers["framestack-catalog"] = {
      command: "npx",
      args: ["-y", "framestack-mcp"],
      stackTools: primaries.map((t) => t.slug),
    };
  }

  // 2. CLI commands pulled verbatim from officialResources or tool metadata
  const cliLines: string[] = [`# ${title}`];
  for (const node of nodes) {
    const tool = getTool(node.primary.slug);
    const cmd = tool?.officialResources?.links?.find((l) => l.command)?.command;
    if (cmd) {
      cliLines.push(`# ${node.step} ${node.stageLabel}: ${node.primary.name}`);
      cliLines.push(cmd);
    } else if (tool?.slug === "auto-editor") {
      cliLines.push(`# ${node.step} ${node.stageLabel}: auto-editor`);
      cliLines.push("pip install auto-editor && auto-editor input.mp4 --export resolve");
    } else if (tool?.controlSurface.includes("cli")) {
      cliLines.push(`# ${node.step} ${node.stageLabel}: ${node.primary.name} (${node.primary.url})`);
    } else {
      cliLines.push(`# ${node.step} ${node.stageLabel}: ${node.primary.name} -> ${node.primary.url}`);
    }
  }

  // 3. Clean Markdown workflow spec
  const mdLines = [
    `## ${title}`,
    "",
    ...nodes.map(
      (n) =>
        `- **${n.step} ${n.stageLabel}**: [${n.primary.name}](${n.primary.url}) — ${n.roleSummary}${
          n.handoffToNext ? ` → *${n.handoffToNext}*` : ""
        }`,
    ),
    "",
    `> Built with FrameStack verified catalog (${primaries.reduce((s, t) => s + score(t), 0)} vendor-page receipts).`,
  ];

  return {
    mcpJson: JSON.stringify({ mcpServers }, null, 2),
    cli: cliLines.join("\n"),
    markdown: mdLines.join("\n"),
  };
}

function estimateCostSummary(nodes: StackPipelineNode[]): RecommendCostSummary {
  let allFreeOrOss = true;
  let hasPaidOnly = false;
  let estimated = 0;

  for (const n of nodes) {
    const p = n.primary;
    if (p.openSource || p.pricingModel.includes("free-oss")) {
      estimated += 0;
    } else if (p.freeTier === true || p.pricingModel.includes("freemium")) {
      estimated += 0;
    } else if (p.pricingModel.includes("usage-based") || p.pricingModel.includes("credits")) {
      allFreeOrOss = false;
      hasPaidOnly = true;
      estimated += 15;
    } else if (p.pricingModel.includes("subscription")) {
      allFreeOrOss = false;
      hasPaidOnly = true;
      estimated += 24;
    } else {
      allFreeOrOss = false;
      estimated += 19;
    }
  }

  if (allFreeOrOss) {
    return {
      estimatedMonthlyUsd: 0,
      rangeLabel: "$0/mo (OSS / verified free tiers)",
      rangeLabelZh: "$0/月（开源或已核验免费档）",
      freeStackPossible: true,
      notes: "All 3 selected tools list open-source licenses or verified free tiers on their official pages.",
      notesZh: "所选 3 款工具均已核验支持开源免费或官网免费档，可零成本跑通。",
    };
  }

  const label = hasPaidOnly ? `~$${estimated}/mo est.` : `$0–$${Math.max(estimated, 20)}/mo est.`;
  const labelZh = hasPaidOnly ? `约 $${estimated}/月（参考）` : `$0–$${Math.max(estimated, 20)}/月（参考）`;
  return {
    estimatedMonthlyUsd: estimated,
    rangeLabel: label,
    rangeLabelZh: labelZh,
    freeStackPossible: !hasPaidOnly,
    notes: "Directional estimate from verified pricing models (exact vendor tiers vary by render volume).",
    notesZh: "基于官网已核验计费模式估算，具体价格以各工具官网用量阶梯为准。",
  };
}

function assembleDeterministicThreeNodeStack(
  ranked: ScoredCandidate[],
  locale: Locale,
  queryLabel: string,
): { stackTitle: string; nodes: StackPipelineNode[]; cost: RecommendCostSummary; snippets: RecommendSnippets } {
  const isZh = locale === "zh";
  const stageConfigs: Array<{
    step: "01" | "02" | "03";
    stage: StackPipelineNode["stage"];
    stageLabel: string;
    stageLabelZh: string;
    defaultHandoff: string | null;
    defaultHandoffZh: string | null;
  }> = [
    {
      step: "01",
      stage: "ingest-cut",
      stageLabel: "Ingest & Rough Cut",
      stageLabelZh: "素材粗剪 / 去静音",
      defaultHandoff: "Export rough timeline / clean cut to Edit stage",
      defaultHandoffZh: "导出粗剪时间线或无静音素材进入精修字幕阶段",
    },
    {
      step: "02",
      stage: "edit-caption",
      stageLabel: "Edit & Captions",
      stageLabelZh: "剪辑 / 字幕 / 切片",
      defaultHandoff: "Hand off captioned cut to MCP / programmatic export",
      defaultHandoffZh: "将带字幕成片交由 MCP 或程序化渲染导出",
    },
    {
      step: "03",
      stage: "mcp-export",
      stageLabel: "MCP & Export",
      stageLabelZh: "MCP 自动化 / 导出",
      defaultHandoff: null,
      defaultHandoffZh: null,
    },
  ];

  const usedPrimaries = new Set<string>();
  const nodes: StackPipelineNode[] = [];
  let prevPrimarySlug: string | null = null;

  for (const cfg of stageConfigs) {
    const prevPairs: Map<string, HydratedPairedTool> = prevPrimarySlug
      ? new Map(getPairedTools(prevPrimarySlug, 4).map((p) => [p.tool.slug, p]))
      : new Map();

    const stageCandidates = ranked
      .filter((c) => !usedPrimaries.has(c.tool.slug))
      .map((c) => {
        const affinity = stageAffinity(c.tool, cfg.stage);
        const pairBonus = prevPairs.has(c.tool.slug) ? 14 : 0;
        return {
          candidate: c,
          stageScore: c.score + affinity + pairBonus,
          pairMeta: prevPairs.get(c.tool.slug),
        };
      })
      .sort((a, b) => b.stageScore - a.stageScore || score(b.candidate.tool) - score(a.candidate.tool));

    const chosen = stageCandidates[0];
    const alternatives = stageCandidates.slice(1, 3).map((x) => toNodeOption(x.candidate, locale));
    usedPrimaries.add(chosen.candidate.tool.slug);
    prevPrimarySlug = chosen.candidate.tool.slug;

    const primaryOption = toNodeOption(chosen.candidate, locale);
    const handoff = isZh ? cfg.defaultHandoffZh : cfg.defaultHandoff;
    const roleSummary = isZh
      ? `${primaryOption.name} 负责「${cfg.stageLabelZh}」：${primaryOption.summary.slice(0, 72)}`
      : `${primaryOption.name} handles ${cfg.stageLabel.toLowerCase()}: ${primaryOption.summary.slice(0, 96)}`;

    nodes.push({
      step: cfg.step,
      stage: cfg.stage,
      stageLabel: cfg.stageLabel,
      stageLabelZh: cfg.stageLabelZh,
      primary: primaryOption,
      alternatives,
      roleSummary,
      handoffToNext: handoff,
    });
  }

  // Refine handoff text using precomputed neighbor handoff when available
  for (let i = 0; i < nodes.length - 1; i++) {
    const nextSlug = nodes[i + 1].primary.slug;
    const pair = getPairedTools(nodes[i].primary.slug, 4).find((p) => p.tool.slug === nextSlug);
    if (pair) {
      nodes[i].handoffToNext = isZh ? pair.handoffZh : pair.handoff;
    }
  }

  const stackTitle = queryLabel
    ? isZh
      ? `推荐工作流：${queryLabel.slice(0, 42)}`
      : `Workflow Stack: ${queryLabel.slice(0, 52)}`
    : isZh
      ? "3 步 AI 视频自动化工作流"
      : "3-Step Verified AI Video Workflow";

  const cost = estimateCostSummary(nodes);
  const snippets = buildSnippetsForNodes(nodes, stackTitle);

  return { stackTitle, nodes, cost, snippets };
}

async function queryPgvectorSimilarities(queryVec: number[]): Promise<Map<string, number>> {
  const sims = new Map<string, number>();
  if (!isDbConfigured()) return sims;
  try {
    const db = getDb();
    const literal = `[${queryVec.join(",")}]`;
    const rows = await db.execute(
      sql`SELECT slug, (1 - (embedding <=> ${literal}::halfvec(256))) AS similarity FROM tool_embeddings ORDER BY embedding <=> ${literal}::halfvec(256) LIMIT 24`,
    );
    const list = (rows as unknown as { rows?: Array<{ slug: string; similarity: number }> }).rows ?? (rows as unknown as Array<{ slug: string; similarity: number }>);
    for (const row of list) {
      if (row && typeof row.slug === "string") {
        const sim = Number(row.similarity);
        if (Number.isFinite(sim)) sims.set(row.slug, Math.max(0, Math.min(1, sim)));
      }
    }
  } catch {
    // Table empty or vector extension not initialized yet; fall back seamlessly
  }
  return sims;
}

async function generateGeminiRationale(params: {
  apiKey: string;
  queryText: string;
  locale: Locale;
  nodes: StackPipelineNode[];
  topCandidates: ScoredCandidate[];
}): Promise<{ stackTitle?: string; roleBySlug: Map<string, { roleSummary: string; handoffToNext?: string | null }> } | null> {
  const ai = new GoogleGenAI({ apiKey: params.apiKey });
  const allowedSlugs = new Set(params.topCandidates.slice(0, 12).map((c) => c.tool.slug));
  const candidateSpecs = params.topCandidates.slice(0, 6).map((c) => ({
    slug: c.tool.slug,
    name: c.tool.name,
    categories: c.tool.categories,
    controlSurface: c.tool.controlSurface,
    exports: c.tool.exports,
    freeTier: c.tool.freeTier,
    openSource: c.tool.openSource,
    summary: c.tool.summary.slice(0, 140),
  }));

  const selectedSlugs = params.nodes.map((n) => n.primary.slug);
  const langInstruction = params.locale === "zh" ? "Respond in Simplified Chinese." : "Respond in concise English.";

  const prompt = [
    "You are FrameStack's verified video-tool workflow architect.",
    "STRICT RULE: ONLY reference tool slugs present in `selectedSlugs` or `candidates`. NEVER invent tools or unverified prices.",
    langInstruction,
    `<user_query>${params.queryText.slice(0, MAX_RECOMMEND_QUERY_LENGTH)}</user_query>`,
    `selectedSlugs: ${JSON.stringify(selectedSlugs)}`,
    `candidates: ${JSON.stringify(candidateSpecs)}`,
    'Return strict JSON: { "stackTitle": string (<=64 chars), "steps": [{ "slug": string, "roleSummary": string (<=130 chars), "handoffToNext": string | null (<=90 chars) }] }',
  ].join("\n");

  const response = await ai.models.generateContent({
    model: RATIONALE_MODEL,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      maxOutputTokens: 320,
      thinkingConfig: { thinkingBudget: 0 },
    },
  });

  const text = response.text?.trim();
  if (!text) return null;
  const parsed = JSON.parse(text) as {
    stackTitle?: string;
    steps?: Array<{ slug?: string; roleSummary?: string; handoffToNext?: string | null }>;
  };

  const grounded = validateGroundedSlugs(
    (parsed.steps ?? []).map((s) => s.slug ?? ""),
    allowedSlugs,
  );
  const groundedSet = new Set(grounded);
  const roleBySlug = new Map<string, { roleSummary: string; handoffToNext?: string | null }>();
  for (const step of parsed.steps ?? []) {
    const slug = step.slug?.trim().toLowerCase() ?? "";
    if (!groundedSet.has(slug)) continue;
    if (typeof step.roleSummary === "string" && step.roleSummary.trim()) {
      roleBySlug.set(slug, {
        roleSummary: step.roleSummary.trim().slice(0, 140),
        handoffToNext:
          typeof step.handoffToNext === "string" ? step.handoffToNext.trim().slice(0, 100) : step.handoffToNext,
      });
    }
  }

  return {
    stackTitle: typeof parsed.stackTitle === "string" ? parsed.stackTitle.trim().slice(0, 72) : undefined,
    roleBySlug,
  };
}

/**
 * Main recommender entry point used by `POST /api/recommend` and unit tests.
 */
export async function runRecommendEngine(
  input: RecommendRequestInput,
  options: { skipCache?: boolean; geminiApiKey?: string | null } = {},
): Promise<{ result: RecommendResult; shouldWriteCache: boolean }> {
  const t0 = Date.now();
  const mode: RecommendMode = input.mode === "stack" ? "stack" : "search";
  const locale = resolveLocale(input.locale);
  const queryText = String(input.query ?? "").trim().slice(0, MAX_RECOMMEND_QUERY_LENGTH);
  const goalText = String(input.goal ?? "").trim().slice(0, 120);
  const controls = Array.isArray(input.controls) ? input.controls.filter((s) => typeof s === "string").slice(0, 6) : [];
  const hosting = Array.isArray(input.hosting) ? input.hosting.filter((s) => typeof s === "string").slice(0, 6) : [];
  const exportsList = Array.isArray(input.exports) ? input.exports.filter((s) => typeof s === "string").slice(0, 6) : [];
  const budget: RecommendBudget =
    input.budget === "free" || input.budget === "under-30" || input.budget === "pro"
      ? input.budget
      : "any";

  const normalizedQuery = normalizeQueryText(queryText);
  const queryHash = buildCanonicalQueryHash({
    mode,
    normalizedQuery,
    goal: normalizeQueryText(goalText),
    controls,
    budget,
    hosting,
    exports: exportsList,
    locale,
  });

  // 1. Check 24h Neon semantic cache when DB is configured
  if (!options.skipCache && isDbConfigured()) {
    try {
      const db = getDb();
      const cachedRows = await db
        .select()
        .from(recommendCache)
        .where(and(eq(recommendCache.queryHash, queryHash), gt(recommendCache.expiresAt, new Date())))
        .limit(1);
      const hit = cachedRows[0];
      if (hit && hit.responseJson && typeof hit.responseJson === "object") {
        const payload = hit.responseJson as RecommendResult;
        return {
          result: {
            ...payload,
            cached: true,
            elapsedMs: Date.now() - t0,
          },
          shouldWriteCache: false,
        };
      }
    } catch {
      // Cache table missing or cold-start failure: proceed cleanly
    }
  }

  const apiKey =
    options.geminiApiKey !== undefined
      ? options.geminiApiKey
      : (process.env.GEMINI_API_KEY?.trim() || null);

  let engine: RecommendEngineKind = "deterministic";
  let vectorSims: Map<string, number> | undefined;

  // 2. Path 1: Hybrid AI (ONLY when GEMINI_API_KEY is configured!)
  if (apiKey && (queryText.length >= 2 || goalText.length >= 2)) {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const embedRes = await ai.models.embedContent({
        model: EMBEDDING_MODEL,
        contents: `${queryText} ${goalText}`.trim(),
        config: {
          taskType: "RETRIEVAL_QUERY",
          outputDimensionality: EMBEDDING_DIMS,
        },
      });
      const rawVec = embedRes.embeddings?.[0]?.values;
      if (Array.isArray(rawVec) && rawVec.length === EMBEDDING_DIMS) {
        const normalizedVec = l2Normalize(rawVec);
        const pgSims = await queryPgvectorSimilarities(normalizedVec);
        if (pgSims.size > 0) {
          vectorSims = pgSims;
        }
        engine = "hybrid-ai";
      }
    } catch {
      // Transparent degradation to deterministic engine (NEVER claim hybrid-ai on failure!)
      engine = "deterministic";
    }
  }

  // 3. Multi-signal scoring (incorporating pgvector cosine similarity if available)
  const ranked = scoreCatalogDeterministic({
    queryText,
    goalText,
    controls,
    budget,
    hosting,
    exports: exportsList,
    vectorSims,
  });

  if (mode === "search") {
    const hits: RecommendSearchHit[] = ranked.slice(0, 8).map((c) => ({
      slug: c.tool.slug,
      name: c.tool.name,
      host: hostOf(c.tool.url),
      categories: c.tool.categories,
      summary: summaryFor(c.tool, locale),
      matchPct: c.matchPct,
      verifiedCount: score(c.tool),
      freeTier: c.tool.freeTier,
      openSource: c.tool.openSource,
      controlSurface: c.tool.controlSurface,
      exports: c.tool.exports,
      matchedSignals: c.signals,
    }));

    const result: RecommendResult = {
      mode: "search",
      engine,
      engineNotice:
        engine === "hybrid-ai"
          ? locale === "zh"
            ? "混合语义检索（Gemini Embedding + 官网证据加权）"
            : "Hybrid semantic retrieval (Gemini Embedding + verified evidence ranking)"
          : locale === "zh"
            ? "确定性目录匹配（双语同义词 + 约束筛选 + 官网证据排序；未配置 GEMINI_API_KEY）"
            : "Deterministic catalog matching (bilingual synonyms + constraint filters + verified receipts; GEMINI_API_KEY not configured)",
      cached: false,
      locale,
      queryHash,
      elapsedMs: Date.now() - t0,
      hits,
    };

    return { result, shouldWriteCache: engine === "hybrid-ai" };
  }

  // 4. Mode "stack": Build real 3-node workflow pipeline with runner-ups #2/#3 for Swap
  const queryLabel = queryText || goalText;
  const assembled = assembleDeterministicThreeNodeStack(ranked, locale, queryLabel);

  // Optional Gemini 2.5 Flash Lite structured rationale overlay (strictly grounded to candidate allowlist!)
  if (apiKey && engine === "hybrid-ai") {
    try {
      const aiRationale = await generateGeminiRationale({
        apiKey,
        queryText: queryLabel || "AI video editing workflow",
        locale,
        nodes: assembled.nodes,
        topCandidates: ranked,
      });
      if (aiRationale) {
        if (aiRationale.stackTitle) assembled.stackTitle = aiRationale.stackTitle;
        for (const node of assembled.nodes) {
          const patch = aiRationale.roleBySlug.get(node.primary.slug);
          if (patch) {
            node.roleSummary = patch.roleSummary;
            if (node.step !== "03" && patch.handoffToNext) {
              node.handoffToNext = patch.handoffToNext;
            }
          }
        }
      }
    } catch {
      // Keep honest deterministic stack & label honestly if LLM rationale fails
      if (!vectorSims || vectorSims.size === 0) {
        engine = "deterministic";
      }
    }
  }

  const result: RecommendResult = {
    mode: "stack",
    engine,
    engineNotice:
      engine === "hybrid-ai"
        ? locale === "zh"
          ? "混合 AI 工作流编排（Gemini 语义召回 + 官网核验候选集约束）"
          : "Hybrid AI workflow orchestration (Gemini retrieval + grounded verified catalog allowlist)"
        : locale === "zh"
          ? "确定性工作流引擎（基于多维约束、阶段衔接图谱与官网证据；未启用外置 LLM）"
          : "Deterministic workflow engine (multi-signal constraints + stage handoff graph + verified receipts; no external LLM configured)",
    cached: false,
    locale,
    queryHash,
    elapsedMs: Date.now() - t0,
    stackTitle: assembled.stackTitle,
    nodes: assembled.nodes,
    cost: assembled.cost,
    snippets: assembled.snippets,
  };

  return { result, shouldWriteCache: isDbConfigured() };
}

/** Non-blocking 24h cache write called inside Next.js `after()`. */
export async function persistRecommendCache(
  input: RecommendRequestInput,
  result: RecommendResult,
): Promise<void> {
  if (!isDbConfigured()) return;
  try {
    const db = getDb();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await db
      .insert(recommendCache)
      .values({
        queryHash: result.queryHash,
        normalizedQuery: normalizeQueryText(String(input.query ?? input.goal ?? "")).slice(0, MAX_RECOMMEND_QUERY_LENGTH),
        filtersJson: {
          goal: input.goal ?? null,
          controls: input.controls ?? [],
          budget: input.budget ?? "any",
          hosting: input.hosting ?? [],
          exports: input.exports ?? [],
        },
        locale: result.locale,
        mode: result.mode,
        responseJson: result,
        hitCount: 1,
        expiresAt,
      })
      .onConflictDoUpdate({
        target: recommendCache.queryHash,
        set: {
          responseJson: result,
          hitCount: sql`${recommendCache.hitCount} + 1`,
          expiresAt,
        },
      });
  } catch {
    // Non-blocking cache error is safe to ignore
  }
}
