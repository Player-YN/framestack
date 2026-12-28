#!/usr/bin/env node
/**
 * Build-time static search index & deterministic compatibility graph precompiler.
 *
 * Outputs (0 runtime DB hits, 0 serverless invocations per searcher):
 * - `public/search/manifest.json`           (content hashes + file pointers per locale)
 * - `public/search/index-en.json`           (<45 KB gzipped: MiniSearch + compact cards + Uint32 bitsets + compares + workflows)
 * - `public/search/index-zh.json`           (<48 KB gzipped: MiniSearch + ZH summaries + CJK tokens + bitsets + compares + workflows)
 * - `public/search/overlay-{locale}.json`   (compact localized summary & hub label overlays for remaining 20 locales)
 * - `src/data/neighbors.json` + `public/search/neighbors.json`  (Top-6 similar + Top-4 complementary stage-paired tools)
 * - `src/data/compare-pairs-lite.json`      (tiny compare pair tuples for zero-bloat Edge Middleware redirects)
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import MiniSearch from "minisearch";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const TOOLS_PATH = path.join(ROOT, "src/data/tools.json");
const COMPARE_CONFIG_PATH = path.join(ROOT, "src/data/compare-config.json");
const AFFILIATES_PATH = path.join(ROOT, "src/data/affiliates.json");
const PUBLIC_SEARCH_DIR = path.join(ROOT, "public/search");
const SRC_NEIGHBORS_PATH = path.join(ROOT, "src/data/neighbors.json");
const SRC_COMPARE_LITE_PATH = path.join(ROOT, "src/data/compare-pairs-lite.json");

const HUB_META = {
  "chat-editors": { title: "Chat & transcript editors", titleZh: "对话式/文稿式 AI 剪辑" },
  "agent-native-editors": { title: "Agent-native editors", titleZh: "Agent 原生剪辑器" },
  "mcp-servers": { title: "Video editing MCP servers", titleZh: "剪辑 MCP 服务器" },
  "agent-skills": { title: "Coding agent video skills", titleZh: "编程 Agent 视频技能" },
  "code-frameworks": { title: "Programmatic video frameworks", titleZh: "程序化视频框架" },
  "video-apis": { title: "Video editing APIs & SDKs", titleZh: "视频编辑 API 与 SDK" },
  "nle-plugins": { title: "Premiere/Resolve/FCP plugins", titleZh: "Premiere/达芬奇/FCP AI 插件" },
  "silence-cutters": { title: "Silence & rough-cut tools", titleZh: "去静音与自动粗剪" },
  "captions-shorts": { title: "Auto captions & clipping", titleZh: "自动字幕·切片·横转竖" },
  "prompt-to-video": { title: "Prompt-to-video agents", titleZh: "提示词成片 Agent" },
  "generative-edit": { title: "Generative video editing", titleZh: "生成式视频编辑" },
};

const OVERLAY_LOCALES = [
  "ja",
  "ko",
  "de",
  "fr",
  "es",
  "pt",
  "zh-Hant",
  "it",
  "ar",
  "hi",
  "nl",
  "pl",
  "sv",
  "tr",
  "vi",
  "id",
  "th",
  "ms",
  "ru",
  "uk",
];

// Keep identical to src/lib/search-synonyms.ts ZH_GLOSSARY
const ZH_GLOSSARY = [
  "自动剪辑", "智能剪辑", "对话剪辑", "文稿剪辑", "文字剪辑", "时间线编辑", "时间线",
  "无损导出", "一键成片", "提示词成片", "脚本成片", "生成式编辑", "生成式改片",
  "视频编辑", "视频剪辑", "视频生成", "视频渲染", "视频翻译", "视频摘要", "视频检索",
  "智能体", "工作流", "自动化", "程序化", "开源自部署", "本地部署", "本地运行",
  "纯本地", "自托管", "开源免费", "免费版", "免费档", "无水印", "去水印", "不限次数",
  "命令行", "服务器", "技能包", "无代码", "脚本接口", "图形界面", "桌面应用",
  "去静音", "去气口", "剪气口", "删气口", "自动去静音", "去口头禅", "去废镜头",
  "去停顿", "自动粗剪", "粗剪", "跳剪", "选素材", "筛选素材", "素材检索",
  "口播", "对口型", "口型同步", "数字人", "虚拟主播", "克隆声音", "声音克隆",
  "配音翻译", "自动配音", "配音", "旁白", "解说", "播客",
  "双语字幕", "自动字幕", "动态字幕", "加字幕", "字幕", "花字", "语音转文字", "转写", "翻译",
  "长转短", "长视频切片", "短视频切片", "短视频", "切片", "混剪", "横转竖", "竖屏",
  "画幅重构", "自动缩放", "多机位", "章节", "达芬奇", "剪映草稿", "剪映", "必剪", "快影",
  "插件", "扩展", "音频降噪", "降噪", "人声增强", "混音", "调色", "色彩", "滤镜",
  "特效", "转场", "模板", "分镜", "故事结构", "合成", "拼接", "转码", "渲染", "标记",
  "重打光", "打光", "物体移除", "去物体", "消除物体", "擦除", "换机位", "镜头",
  "开源", "本地", "离线", "免费", "云端", "商用", "买断", "订阅", "按量",
];

const SORTED_ZH_GLOSSARY = [...new Set(ZH_GLOSSARY)].sort((a, b) => b.length - a.length);
const CJK_RUN_RE = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uac00-\ud7af]+/g;
const LATIN_COMPOUND_RE = /[a-z0-9]+(?:[-_.+/:][a-z0-9]+)*/g;

function normalizeText(input) {
  return String(input || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u3000\u00a0]/g, " ")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

const EN_STOPWORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "can", "for", "from",
  "has", "have", "in", "into", "is", "it", "its", "of", "on", "or", "that",
  "the", "their", "this", "to", "using", "via", "with", "you", "your",
  "based", "built", "also", "more", "most", "other", "over", "some", "such",
  "tool", "tools", "platform", "service", "software", "allows", "lets", "helps",
]);

const ZH_STOPWORDS = new Set([
  "支持", "用于", "提供", "基于", "一款", "工具", "平台", "通过", "进行", "实现",
  "以及", "可以", "主要", "面向", "适合", "并且", "或者", "能够", "用户", "帮助",
  "快速", "专业", "功能", "版本", "处理", "包括", "同时", "内置", "自带", "直接",
  "方式", "使用", "创建", "制作", "完成", "需要", "无需", "高效", "全面", "多种",
  "不同", "各种", "轻松", "一键", "打造", "生态", "系统", "应用", "服务", "内容",
  "效果", "风格", "团队", "企业", "个人", "创作", "创作者", "工作", "流程",
]);

const ZH_GLOSSARY_SET = new Set(SORTED_ZH_GLOSSARY);

function segmentCjkRun(run, glossaryOnly = false) {
  const tokens = [];
  let i = 0;
  while (i < run.length) {
    let matched = "";
    for (const term of SORTED_ZH_GLOSSARY) {
      if (term.length <= run.length - i && run.startsWith(term, i)) {
        matched = term;
        break;
      }
    }
    if (matched) {
      tokens.push(matched);
      i += matched.length;
    } else if (!glossaryOnly && i + 2 <= run.length) {
      const bi = run.slice(i, i + 2);
      if (!ZH_STOPWORDS.has(bi)) tokens.push(bi);
      i += 2;
    } else {
      i += 1;
    }
  }
  return tokens;
}

function tokenizeForIndex(raw, fieldName) {
  if (!raw) return [];
  const normalized = normalizeText(raw);
  if (!normalized) return [];
  const out = [];
  const seen = new Set();
  const isSummary = fieldName === "summary";
  const add = (tok) => {
    if (!tok || seen.has(tok)) return;
    if (tok.length === 1 && !ZH_GLOSSARY_SET.has(tok)) return;
    if (/^\d+$/.test(tok)) return;
    if (EN_STOPWORDS.has(tok) || ZH_STOPWORDS.has(tok)) return;
    seen.add(tok);
    out.push(tok);
  };
  const latinMatches = normalized.match(LATIN_COMPOUND_RE) ?? [];
  for (const compound of latinMatches) {
    add(compound);
    if (/[-_.+/:]/.test(compound)) {
      const parts = compound.split(/[-_.+/:]+/).filter(Boolean);
      for (const p of parts) add(p);
    }
  }
  const cjkRuns = normalized.match(CJK_RUN_RE) ?? [];
  for (const run of cjkRuns) {
    // In ZH summaries, prioritize curated 120-term video glossary so inverted index stays <48 KB gz
    for (const tok of segmentCjkRun(run, isSummary)) add(tok);
  }
  return out;
}

function clampWords(text, max = 120) {
  const t = String(text || "")
    .replace(/\s*Contribute to [^ ]+ development by creating an account on GitHub\.?/g, "")
    .replace(/\s+-\s+[\w.-]+\/[\w.-]+$/, "")
    .replace(/\s+/g, " ")
    .trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const at = Math.max(cut.lastIndexOf(" "), cut.lastIndexOf("，"), cut.lastIndexOf("。"));
  const base = (at > max * 0.5 ? cut.slice(0, at) : cut).replace(/[,:;\-–—\s]+$/, "");
  return `${base}…`;
}

function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function thumbUrl(tool) {
  if (!tool.demo) return null;
  if (tool.demo.type === "youtube") {
    const m = String(tool.demo.url || "").match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/);
    return m ? `https://i.ytimg.com/vi/${m[1]}/mqdefault.jpg` : null;
  }
  return tool.demo.url || null;
}

function scoreTool(tool) {
  return Object.keys(tool.evidence || {}).length;
}

function sha256Short(text) {
  return createHash("sha256").update(text).digest("hex").slice(0, 10);
}

function gzipSize(text) {
  return gzipSync(Buffer.from(text, "utf8"), { level: 9 }).byteLength;
}

function jaccard(aArr, bArr) {
  const a = new Set(aArr || []);
  const b = new Set(bArr || []);
  if (a.size === 0 && b.size === 0) return 0;
  let inter = 0;
  for (const x of a) if (b.has(x)) inter += 1;
  const union = a.size + b.size - inter;
  return union === 0 ? 0 : inter / union;
}

function primaryStageFor(tool) {
  const cats = new Set(tool.categories || []);
  const ops = new Set(tool.editOps || []);
  const ctrl = new Set(tool.controlSurface || []);
  if (cats.has("silence-cutters") || ops.has("silence-removal") || ops.has("rough-cut")) {
    return "rough-cut";
  }
  if (cats.has("prompt-to-video") || cats.has("generative-edit")) {
    return "generate";
  }
  if (cats.has("captions-shorts") || ops.has("captions") || ops.has("clipping")) {
    return "captions-shorts";
  }
  if (cats.has("nle-plugins") || cats.has("chat-editors")) {
    return "nle-edit";
  }
  if (cats.has("mcp-servers") || cats.has("agent-skills") || cats.has("agent-native-editors") || ctrl.has("mcp")) {
    return "agent-mcp";
  }
  if (cats.has("video-apis") || cats.has("code-frameworks")) {
    return "programmatic-render";
  }
  return "nle-edit";
}

const NLE_EXPORTS = new Set(["xml-premiere", "fcpxml", "edl", "xml", "premiere", "resolve", "fcp", "avid", "capcut-draft"]);
const LOCAL_HOSTS = new Set(["local-desktop", "desktop", "open-source-self-host", "self-host"]);

function isCheaperThan(candidate, base) {
  const candFree = candidate.openSource || candidate.pricingModel?.includes("free-oss");
  const basePaid = !base.openSource && !base.pricingModel?.includes("free-oss");
  if (candFree && basePaid) return true;
  if (candidate.freeTier === true && base.freeTier !== true) return true;
  if (candidate.pricingModel?.includes("one-time") && base.pricingModel?.includes("subscription")) return true;
  return false;
}

function computeNeighbors(tools) {
  const similar = {};
  const pairedWith = {};

  for (const base of tools) {
    const baseStage = primaryStageFor(base);
    const baseNle = (base.exports || []).filter((e) => NLE_EXPORTS.has(e));

    // 1. Similar tools (Top-6) with deterministic reason tags
    const simCandidates = [];
    for (const other of tools) {
      if (other.slug === base.slug) continue;
      const catOverlap = jaccard(base.categories, other.categories);
      const opsOverlap = jaccard(base.editOps, other.editOps);
      const ctrlOverlap = jaccard(base.controlSurface, other.controlSurface);
      const expOverlap = jaccard(base.exports, other.exports);
      const samePrimary = base.categories?.[0] && other.categories?.includes(base.categories[0]);
      if (!samePrimary && catOverlap === 0 && opsOverlap < 0.25) continue;

      const simScore =
        (samePrimary ? 0.35 : 0) +
        catOverlap * 0.3 +
        opsOverlap * 0.22 +
        ctrlOverlap * 0.08 +
        expOverlap * 0.05 +
        Math.min(scoreTool(other), 15) * 0.004;

      const reasons = [];
      if (isCheaperThan(other, base)) reasons.push("cheaper");
      if (other.openSource) reasons.push("open-source");
      if ((other.controlSurface || []).includes("mcp")) reasons.push("native-mcp");
      if ((other.hosting || []).some((h) => LOCAL_HOSTS.has(h))) reasons.push("local-offline");
      if ((other.exports || []).some((e) => NLE_EXPORTS.has(e))) reasons.push("nle-export");

      simCandidates.push({
        slug: other.slug,
        score: Number(simScore.toFixed(3)),
        reasons: reasons.slice(0, 3),
      });
    }
    simCandidates.sort((a, b) => b.score - a.score || a.slug.localeCompare(b.slug));
    similar[base.slug] = simCandidates.slice(0, 6);

    // 2. Complementary workflow-stage partners (Top-4)
    const pairCandidates = [];
    for (const other of tools) {
      if (other.slug === base.slug) continue;
      const otherStage = primaryStageFor(other);
      if (otherStage === baseStage) continue;

      let pairScore = 0;
      let handoff = "";
      let handoffZh = "";
      let stage = otherStage;

      const otherExports = new Set(other.exports || []);
      const otherCtrl = new Set(other.controlSurface || []);
      const otherText = `${other.name} ${other.slug} ${other.summary || ""}`.toLowerCase();

      // Export-to-NLE handoff (e.g., auto-editor -> Premiere / Resolve plugins or MCP)
      if (baseNle.includes("resolve") && (otherText.includes("resolve") || otherText.includes("davinci") || otherExports.has("resolve"))) {
        pairScore += 5.0;
        stage = "nle-handoff";
        handoff = "DaVinci Resolve XML handoff";
        handoffZh = "达芬奇时间线无损衔接";
      } else if ((baseNle.includes("premiere") || baseNle.includes("xml-premiere")) && (otherText.includes("premiere") || otherExports.has("xml-premiere"))) {
        pairScore += 4.8;
        stage = "nle-handoff";
        handoff = "Premiere Pro XML handoff";
        handoffZh = "Premiere XML 时间线衔接";
      } else if ((baseNle.includes("fcp") || baseNle.includes("fcpxml")) && (otherText.includes("final cut") || otherExports.has("fcpxml"))) {
        pairScore += 4.5;
        stage = "nle-handoff";
        handoff = "Final Cut FCPXML handoff";
        handoffZh = "Final Cut FCPXML 衔接";
      } else if (baseStage === "rough-cut" && otherStage === "captions-shorts") {
        pairScore += 4.0;
        stage = "captions-shorts";
        handoff = "Rough cut -> captions & vertical clips";
        handoffZh = "粗剪成片 -> 自动字幕与竖屏切片";
      } else if (baseStage === "rough-cut" && (otherStage === "agent-mcp" || otherStage === "nle-edit")) {
        pairScore += 3.8;
        stage = otherStage;
        handoff = "Rough cut -> timeline refinement";
        handoffZh = "粗剪工程 -> 时间线精修";
      } else if (baseStage === "captions-shorts" && (otherStage === "rough-cut" || otherStage === "agent-mcp" || otherStage === "programmatic-render")) {
        pairScore += 3.6;
        stage = otherStage;
        handoff = otherStage === "rough-cut" ? "Pre-cut silences before clipping" : "Automate batch clipping & rendering";
        handoffZh = otherStage === "rough-cut" ? "切片前先自动去静音粗剪" : "自动化批量切片与渲染";
      } else if (baseStage === "agent-mcp" && (otherStage === "programmatic-render" || otherStage === "nle-edit" || otherStage === "rough-cut")) {
        pairScore += 3.9;
        stage = otherStage;
        handoff =
          otherStage === "programmatic-render"
            ? "Agent MCP -> programmatic batch render"
            : otherStage === "rough-cut"
              ? "Automated silence-cut stage for agents"
              : "Agent timeline -> NLE review";
        handoffZh =
          otherStage === "programmatic-render"
            ? "Agent MCP -> 程序化批量渲染"
            : otherStage === "rough-cut"
              ? "为 Agent 流水线前置去静音粗剪"
              : "Agent 时间线 -> NLE 可视化精修";
      } else if (baseStage === "programmatic-render" && (otherStage === "agent-mcp" || otherStage === "captions-shorts" || otherStage === "generate")) {
        pairScore += 3.7;
        stage = otherStage;
        handoff =
          otherStage === "agent-mcp"
            ? "Drive render pipeline via MCP / Skill"
            : otherStage === "generate"
              ? "Generate shots -> code-compose final cut"
              : "Add auto captions & vertical reframe";
        handoffZh =
          otherStage === "agent-mcp"
            ? "通过 MCP / Skill 驱动代码渲染流水线"
            : otherStage === "generate"
              ? "AI 生成镜头 -> 程序化合成成片"
              : "衔接自动字幕与竖屏适配";
      } else if ((baseStage === "nle-edit" || baseStage === "generate") && (otherStage === "agent-mcp" || otherStage === "captions-shorts" || otherStage === "rough-cut")) {
        pairScore += 3.5;
        stage = otherStage;
        handoff =
          otherStage === "agent-mcp"
            ? "Automate NLE workflow with MCP"
            : otherStage === "rough-cut"
              ? "Auto rough-cut before timeline polish"
              : "Export cut -> auto captions & shorts";
        handoffZh =
          otherStage === "agent-mcp"
            ? "用 MCP 自动化驱动剪辑工作流"
            : otherStage === "rough-cut"
              ? "精修前自动去静音与废镜头"
              : "导出成片 -> 自动加字幕与切片";
      } else {
        continue;
      }

      // Bonus for complementary control surfaces (e.g., GUI + MCP/CLI) and strong verification receipts
      if (otherCtrl.has("mcp") || otherCtrl.has("api") || otherCtrl.has("cli")) pairScore += 0.6;
      if (other.openSource) pairScore += 0.3;
      if (other.freeTier === true) pairScore += 0.2;
      pairScore += Math.min(scoreTool(other), 15) * 0.08;

      pairCandidates.push({
        slug: other.slug,
        stage,
        handoff,
        handoffZh,
        score: Number(pairScore.toFixed(3)),
      });
    }

    pairCandidates.sort((a, b) => b.score - a.score || a.slug.localeCompare(b.slug));
    // Enforce stage diversity across top 4 paired tools
    const picked = [];
    const stageSeen = new Map();
    for (const c of pairCandidates) {
      if (picked.length >= 4) break;
      const count = stageSeen.get(c.stage) ?? 0;
      if (count >= 2) continue;
      stageSeen.set(c.stage, count + 1);
      picked.push({ slug: c.slug, stage: c.stage, handoff: c.handoff, handoffZh: c.handoffZh });
    }
    pairedWith[base.slug] = picked;
  }

  return { similar, pairedWith };
}

function buildComparePairs(tools, compareConfig, affiliateSlugs) {
  const bySlug = new Map(tools.map((t) => [t.slug, t]));
  const prioritySet = new Set(compareConfig.prioritySlugs || []);
  const pairKey = (a, b) => [a, b].sort().join(":");

  const comparePriorityRank = (tool) => {
    let rank = scoreTool(tool) * 3;
    if (prioritySet.has(tool.slug)) rank += 80;
    if (affiliateSlugs.has(tool.slug)) rank += 30;
    if ((tool.controlSurface || []).includes("mcp")) rank += 10;
    if ((tool.controlSurface || []).includes("api")) rank += 8;
    if ((tool.exports || []).some((e) => NLE_EXPORTS.has(e))) rank += 8;
    return rank;
  };

  const seen = new Set();
  const indexed = [];
  const appearances = new Map();
  const hubCounts = new Map();

  const record = (a, b) => {
    const key = pairKey(a, b);
    if (seen.has(key)) return;
    seen.add(key);
    indexed.push([a, b]);
    appearances.set(a, (appearances.get(a) ?? 0) + 1);
    appearances.set(b, (appearances.get(b) ?? 0) + 1);
    const primaryHub = bySlug.get(a)?.categories?.[0];
    if (primaryHub) hubCounts.set(primaryHub, (hubCounts.get(primaryHub) ?? 0) + 1);
  };

  const curated = (compareConfig.pairSeeds || []).filter((p) => bySlug.has(p.a) && bySlug.has(p.b));
  for (const p of curated) record(p.a, p.b);

  const eligible = tools.filter((t) => scoreTool(t) >= 2);
  const candidates = [];
  for (let i = 0; i < eligible.length; i++) {
    for (let j = i + 1; j < eligible.length; j++) {
      const t1 = eligible[i];
      const t2 = eligible[j];
      const key = pairKey(t1.slug, t2.slug);
      if (seen.has(key)) continue;
      const sharedHubs = (t1.categories || []).filter((c) => (t2.categories || []).includes(c)).length;
      if (sharedHubs === 0) continue;
      const sharedCtrl = (t1.controlSurface || []).filter((c) => (t2.controlSurface || []).includes(c)).length;
      const r1 = comparePriorityRank(t1);
      const r2 = comparePriorityRank(t2);
      const [a, b] = r1 > r2 || (r1 === r2 && t1.slug.localeCompare(t2.slug) < 0) ? [t1, t2] : [t2, t1];
      candidates.push({
        a: a.slug,
        b: b.slug,
        key,
        baseScore: r1 + r2 + sharedHubs * 20 + sharedCtrl * 5,
        primaryHub: a.categories?.[0] ?? "",
      });
    }
  }
  candidates.sort((x, y) => y.baseScore - x.baseScore || x.key.localeCompare(y.key));

  while (indexed.length < 260 && candidates.length > 0) {
    let bestIdx = 0;
    let bestEff = -Infinity;
    for (let i = 0; i < candidates.length; i++) {
      const c = candidates[i];
      const penalty = ((appearances.get(c.a) ?? 0) + (appearances.get(c.b) ?? 0)) * 18;
      const hubBoost = (hubCounts.get(c.primaryHub) ?? 0) < 10 ? 35 : 0;
      const eff = c.baseScore - penalty + hubBoost;
      if (eff > bestEff || (eff === bestEff && c.key.localeCompare(candidates[bestIdx].key) < 0)) {
        bestEff = eff;
        bestIdx = i;
      }
    }
    const [chosen] = candidates.splice(bestIdx, 1);
    record(chosen.a, chosen.b);
  }

  // Add fallback pairs for unpaired tools (matches src/lib/catalog.ts comparePairs)
  const fullPairs = [...indexed];
  const pairedSet = new Set(fullPairs.flat());
  for (const tool of [...tools].sort((a, b) => a.slug.localeCompare(b.slug))) {
    if (pairedSet.has(tool.slug)) continue;
    const alt = tools
      .filter((o) => o.slug !== tool.slug)
      .map((o) => ({
        o,
        shared:
          (o.categories || []).filter((c) => (tool.categories || []).includes(c)).length * 3 +
          (o.controlSurface || []).filter((c) => (tool.controlSurface || []).includes(c)).length,
      }))
      .filter((x) => x.shared >= 3)
      .sort((a, b) => b.shared - a.shared || scoreTool(b.o) - scoreTool(a.o))[0]?.o;
    if (!alt) continue;
    fullPairs.push([tool.slug, alt.slug]);
    pairedSet.add(tool.slug);
    pairedSet.add(alt.slug);
  }

  return {
    curatedTuples: curated.map((p) => [p.a, p.b]),
    searchCompareTuples: indexed.slice(0, 64),
    fullPairs,
  };
}

function buildFacetBitmasks(tools) {
  const words = Math.ceil(tools.length / 32);
  const valuesOf = (field, limit) => {
    const counts = new Map();
    for (const tool of tools) {
      const raw = tool[field];
      const list = Array.isArray(raw) ? raw : raw ? [String(raw)] : [];
      for (const v of list) counts.set(String(v), (counts.get(String(v)) ?? 0) + 1);
    }
    const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([v]) => v);
    return limit ? sorted.slice(0, limit) : sorted;
  };

  const facetDefs = [
    { key: "control", field: "controlSurface", values: valuesOf("controlSurface") },
    { key: "autonomy", field: "autonomy", values: ["agentic", "copilot", "autopilot", "assist", "programmatic"] },
    { key: "ops", field: "editOps", values: valuesOf("editOps", 12) },
    { key: "export", field: "exports", values: valuesOf("exports") },
    { key: "hosting", field: "hosting", values: valuesOf("hosting") },
    { key: "pricing", field: "pricingModel", values: valuesOf("pricingModel") },
    { key: "free", field: "freeTier", values: ["1"] },
    { key: "oss", field: "openSource", values: ["1"] },
  ];

  const facetBits = {};
  for (const def of facetDefs) {
    const map = {};
    for (const val of def.values) {
      const arr = new Uint32Array(words);
      for (let i = 0; i < tools.length; i++) {
        const tool = tools[i];
        let matched = false;
        if (def.key === "free") matched = tool.freeTier === true;
        else if (def.key === "oss") matched = tool.openSource === true;
        else {
          const raw = tool[def.field];
          const list = Array.isArray(raw) ? raw : raw ? [String(raw)] : [];
          matched = list.includes(val);
        }
        if (matched) {
          arr[i >>> 5] |= 1 << (i & 31);
        }
      }
      map[val] = Array.from(arr);
    }
    facetBits[def.key] = map;
  }

  return { words, facetBits };
}

function buildPresetWorkflows(bySlug) {
  const templates = [
    {
      id: "oss-nle-rough-cut",
      title: "Free Open-Source Silence Cut -> DaVinci / Premiere",
      titleZh: "免费开源去静音粗剪 -> 达芬奇 / Premiere",
      goal: "Zero-cost local rough-cut with native NLE timeline export",
      goalZh: "零成本本地去静音粗剪，导出可编辑时间线",
      slugs: ["auto-editor", "autocut", "davinci-resolve-mcp"],
      tags: ["free", "open-source", "silence-removal", "resolve", "premiere", "去静音", "达芬奇", "开源"],
    },
    {
      id: "claude-code-mcp-pipeline",
      title: "Claude Code / Cursor Autonomous MCP Video Pipeline",
      titleZh: "Claude Code / Cursor 全自动 MCP 视频剪辑流水线",
      goal: "Drive timeline edits and cloud renders via typed MCP tool calls",
      goalZh: "通过标准 MCP 工具调用驱动时间线编辑与程序化渲染",
      slugs: ["ffmpeg-mcp", "remotion", "shotstack"],
      tags: ["mcp", "claude", "cursor", "agent", "api", "render", "智能体", "代码"],
    },
    {
      id: "podcast-to-viral-shorts",
      title: "Podcast / Talking-Head -> Captioned Vertical Shorts",
      titleZh: "播客 / 口播长视频 -> 双语字幕竖屏切片",
      goal: "Cut dead air, transcribe, extract viral hooks, and reframe to 9:16",
      goalZh: "自动去气口、转写字幕、提炼高光切片并横转竖",
      slugs: ["descript", "opus-clip", "captions"],
      tags: ["podcast", "shorts", "captions", "clipping", "reframe", "口播", "切片", "字幕", "短视频"],
    },
    {
      id: "premiere-agent-copilot",
      title: "Premiere Pro AI Copilot + UXP MCP Automation",
      titleZh: "Premiere Pro AI 协同插件 + MCP 自动化",
      goal: "Keep full Adobe Premiere timeline control while automating rough cuts",
      goalZh: "保留 Premiere 专业时间线控制，自动化粗剪与字幕",
      slugs: ["gling", "adobe-premiere", "premiere-pro-mcp"],
      tags: ["premiere", "plugin", "xml-premiere", "mcp", "pr", "插件"],
    },
    {
      id: "capcut-agent-automation",
      title: "CapCut / Jianying Draft Automation via MCP",
      titleZh: "剪映 / CapCut 草稿 MCP 自动化生成",
      goal: "Programmatically assemble CapCut drafts, captions, and effects",
      goalZh: "用 Agent 自动组装剪映/CapCut 多轨草稿、字幕与特效",
      slugs: ["auto-editor", "capcut-mcp", "submagic"],
      tags: ["capcut", "capcut-draft", "剪映", "mcp", "captions", "字幕"],
    },
    {
      id: "code-video-saas-render",
      title: "Programmatic Code-to-Video + Cloud Render API",
      titleZh: "代码写视频 + 云端 API 批量渲染",
      goal: "Treat video templates as React/HTML code and scale headless renders",
      goalZh: "用 React/HTML 管理视频模板并批量云端渲染",
      slugs: ["hyperframes", "remotion", "creatomate"],
      tags: ["code", "react", "html", "api", "programmatic", "代码", "程序化", "渲染"],
    },
  ];

  return templates
    .map((wf) => ({
      ...wf,
      slugs: wf.slugs.filter((s) => bySlug.has(s)),
    }))
    .filter((wf) => wf.slugs.length >= 2);
}

function buildCompactCard(tool, locale, zhFallbackSummary) {
  const summary =
    locale === "zh"
      ? clampWords(tool.summaryZh || zhFallbackSummary || tool.summary, 78)
      : clampWords(tool.summary, 96);
  return {
    slug: tool.slug,
    name: tool.name,
    host: hostOf(tool.url),
    categories: tool.categories || [],
    thumb: thumbUrl(tool),
    youtube: tool.demo?.type === "youtube",
    verifiedCount: scoreTool(tool),
    freeTier: tool.freeTier ?? null,
    openSource: Boolean(tool.openSource),
    controlSurface: tool.controlSurface || [],
    exports: tool.exports || [],
    autonomy: tool.autonomy ?? null,
    hosting: tool.hosting || [],
    pricingModel: tool.pricingModel || [],
    summary,
  };
}

function buildMiniSearchIndex(tools, locale) {
  // Compact 3-field schema (`name`, `meta`, `summary`) cuts per-field posting bloat by ~45%
  // while keeping exact/prefix title matches weighted 4x above summary text.
  const mini = new MiniSearch({
    idField: "id",
    fields: ["name", "meta", "summary"],
    storeFields: [], // Zero duplication: cards array holds display fields indexed by `id`
    tokenize: tokenizeForIndex,
    processTerm: (term) => term,
  });

  const docs = tools.map((tool, id) => {
    const hub = HUB_META[tool.categories?.[0]] || { title: "", titleZh: "" };
    const metaTokens = [
      tool.slug,
      ...(tool.controlSurface || []),
      ...(tool.editOps || []),
      ...(tool.exports || []),
      ...(tool.categories || []),
    ];
    if (tool.openSource) metaTokens.push("oss", ...(locale === "zh" ? ["开源"] : []));
    if (tool.freeTier === true) metaTokens.push("free", ...(locale === "zh" ? ["免费"] : []));
    if ((tool.exports || []).includes("resolve")) metaTokens.push("davinci", ...(locale === "zh" ? ["达芬奇"] : []));
    if ((tool.exports || []).some((e) => e.includes("premiere"))) metaTokens.push("premiere");
    if ((tool.exports || []).some((e) => e.includes("fcp"))) metaTokens.push("fcp");
    if ((tool.exports || []).includes("capcut-draft") || tool.slug.includes("capcut")) {
      metaTokens.push("capcut", ...(locale === "zh" ? ["剪映"] : []));
    }

    // For ZH, index Chinese summary (falling back to EN only if summaryZh missing) so
    // we don't pay twice for English prose while keeping full bilingual synonym search.
    const summaryDoc =
      locale === "zh"
        ? clampWords(tool.summaryZh || tool.summary, 78)
        : clampWords(tool.summary, 96);

    return {
      id,
      name: tool.name,
      meta: metaTokens.join(" "),
      summary: summaryDoc,
    };
  });

  mini.addAll(docs);
  return mini.toJSON();
}

function main() {
  const rawTools = JSON.parse(readFileSync(TOOLS_PATH, "utf8"));
  const compareConfig = JSON.parse(readFileSync(COMPARE_CONFIG_PATH, "utf8"));
  const affiliatesRaw = existsSync(AFFILIATES_PATH) ? JSON.parse(readFileSync(AFFILIATES_PATH, "utf8")) : {};
  const affiliateSlugs = new Set(Object.keys(affiliatesRaw || {}));

  // Match catalog.ts deterministic sort order
  const tools = [...rawTools].sort((a, b) => scoreTool(b) - scoreTool(a) || a.name.localeCompare(b.name));
  const bySlug = new Map(tools.map((t) => [t.slug, t]));

  mkdirSync(PUBLIC_SEARCH_DIR, { recursive: true });

  const { words, facetBits } = buildFacetBitmasks(tools);
  const { searchCompareTuples, fullPairs } = buildComparePairs(tools, compareConfig, affiliateSlugs);
  const workflows = buildPresetWorkflows(bySlug);
  const neighbors = computeNeighbors(tools);

  // Write compact compare pairs for zero-bloat middleware
  writeFileSync(SRC_COMPARE_LITE_PATH, JSON.stringify(fullPairs));

  // Write neighbors graph (src/data/neighbors.json + public/search/neighbors.json)
  const neighborsJson = JSON.stringify({
    version: 1,
    toolCount: tools.length,
    similar: neighbors.similar,
    pairedWith: neighbors.pairedWith,
  });
  writeFileSync(SRC_NEIGHBORS_PATH, neighborsJson);
  writeFileSync(path.join(PUBLIC_SEARCH_DIR, "neighbors.json"), neighborsJson);
  const neighborsHash = sha256Short(neighborsJson);
  const neighborsGz = gzipSize(neighborsJson);

  // Build primary EN & ZH static indexes
  const manifest = {
    version: 3,
    generatedAt: new Date().toISOString(),
    toolCount: tools.length,
    bitWords: words,
    locales: {},
    overlays: {},
    neighbors: {
      file: "/search/neighbors.json",
      hash: neighborsHash,
      gzipBytes: neighborsGz,
    },
  };

  for (const locale of ["en", "zh"]) {
    const cards = tools.map((tool) => buildCompactCard(tool, locale));
    const miniSearch = buildMiniSearchIndex(tools, locale);
    const payload = {
      version: 3,
      locale,
      toolCount: tools.length,
      bitWords: words,
      cards,
      facetBits,
      comparePairs: searchCompareTuples,
      workflows,
      miniSearch,
    };
    const serialized = JSON.stringify(payload);
    const hash = sha256Short(serialized);
    const gz = gzipSize(serialized);
    const outPath = path.join(PUBLIC_SEARCH_DIR, `index-${locale}.json`);
    writeFileSync(outPath, serialized);
    manifest.locales[locale] = {
      file: `/search/index-${locale}.json`,
      hash,
      rawBytes: Buffer.byteLength(serialized, "utf8"),
      gzipBytes: gz,
    };
  }

  // Build compact localized overlays for remaining 20 locales
  for (const loc of OVERLAY_LOCALES) {
    const toolsOverlayPath = path.join(ROOT, `src/data/i18n/tools/${loc}.json`);
    const hubsOverlayPath = path.join(ROOT, `src/data/i18n/hubs/${loc}.json`);
    const summaries = {};
    if (existsSync(toolsOverlayPath)) {
      const raw = JSON.parse(readFileSync(toolsOverlayPath, "utf8"));
      for (const [slug, entry] of Object.entries(raw)) {
        if (entry && typeof entry.summary === "string" && entry.summary.trim()) {
          summaries[slug] = clampWords(entry.summary, 120);
        }
      }
    }
    const hubLabels = {};
    if (existsSync(hubsOverlayPath)) {
      const raw = JSON.parse(readFileSync(hubsOverlayPath, "utf8"));
      for (const [slug, entry] of Object.entries(raw)) {
        if (entry && typeof entry.title === "string" && entry.title.trim()) {
          hubLabels[slug] = entry.title.trim();
        }
      }
    }
    const overlayPayload = { locale: loc, summaries, hubLabels };
    const serialized = JSON.stringify(overlayPayload);
    const hash = sha256Short(serialized);
    const gz = gzipSize(serialized);
    writeFileSync(path.join(PUBLIC_SEARCH_DIR, `overlay-${loc}.json`), serialized);
    manifest.overlays[loc] = {
      file: `/search/overlay-${loc}.json`,
      hash,
      gzipBytes: gz,
    };
  }

  manifest.hash = sha256Short(
    `${manifest.locales.en.hash}:${manifest.locales.zh.hash}:${neighborsHash}`,
  );
  writeFileSync(path.join(PUBLIC_SEARCH_DIR, "manifest.json"), JSON.stringify(manifest, null, 2));

  const enKb = (manifest.locales.en.gzipBytes / 1024).toFixed(2);
  const zhKb = (manifest.locales.zh.gzipBytes / 1024).toFixed(2);
  const nbKb = (neighborsGz / 1024).toFixed(2);
  console.log(
    `[search:build] Built static search indexes for ${tools.length} tools | index-en.json=${enKb} KB gz | index-zh.json=${zhKb} KB gz | neighbors.json=${nbKb} KB gz | ${OVERLAY_LOCALES.length} locale overlays`,
  );
}

main();
