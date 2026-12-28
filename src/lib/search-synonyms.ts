/**
 * Bilingual EN/ZH Video-Editing Tokenizer & Bidirectional Synonym Engine.
 * Zero Node-only imports so it runs identically in browser client bundles,
 * Edge/Node runtimes, and `scripts/build-search-index.mjs`.
 */

/** Curated ~120-term Chinese video-editing & AI-agent glossary for longest-match CJK segmentation. */
export const ZH_GLOSSARY: readonly string[] = [
  // Core AI editing & agent terms
  "自动剪辑",
  "智能剪辑",
  "对话剪辑",
  "文稿剪辑",
  "文字剪辑",
  "时间线编辑",
  "时间线",
  "无损导出",
  "一键成片",
  "提示词成片",
  "脚本成片",
  "生成式编辑",
  "生成式改片",
  "视频编辑",
  "视频剪辑",
  "视频生成",
  "视频渲染",
  "视频翻译",
  "视频摘要",
  "视频检索",
  "智能体",
  "工作流",
  "自动化",
  "程序化",
  "开源自部署",
  "本地部署",
  "本地运行",
  "纯本地",
  "自托管",
  "开源免费",
  "免费版",
  "免费档",
  "无水印",
  "去水印",
  "不限次数",
  "命令行",
  "服务器",
  "技能包",
  "无代码",
  "脚本接口",
  "图形界面",
  "桌面应用",
  // Rough cut & silence removal
  "去静音",
  "去气口",
  "剪气口",
  "删气口",
  "自动去静音",
  "去口头禅",
  "去废镜头",
  "去停顿",
  "自动粗剪",
  "粗剪",
  "跳剪",
  "选素材",
  "筛选素材",
  "素材检索",
  // Talking head, avatar, lip-sync, dubbing
  "口播",
  "对口型",
  "口型同步",
  "数字人",
  "虚拟主播",
  "克隆声音",
  "声音克隆",
  "配音翻译",
  "自动配音",
  "配音",
  "旁白",
  "解说",
  "播客",
  // Captions & transcription
  "双语字幕",
  "自动字幕",
  "动态字幕",
  "加字幕",
  "字幕",
  "花字",
  "语音转文字",
  "转写",
  "翻译",
  // Shorts, clipping & reframe
  "长转短",
  "长视频切片",
  "短视频切片",
  "短视频",
  "切片",
  "混剪",
  "横转竖",
  "竖屏",
  "画幅重构",
  "自动缩放",
  "多机位",
  "章节",
  // NLE & ecosystems
  "达芬奇",
  "剪映草稿",
  "剪映",
  "必剪",
  "快影",
  "插件",
  "扩展",
  // Audio & visual polish
  "音频降噪",
  "降噪",
  "人声增强",
  "混音",
  "调色",
  "色彩",
  "滤镜",
  "特效",
  "转场",
  "模板",
  "分镜",
  "故事结构",
  "合成",
  "拼接",
  "转码",
  "渲染",
  "标记",
  "重打光",
  "打光",
  "物体移除",
  "去物体",
  "消除物体",
  "擦除",
  "换机位",
  "镜头",
  "开源",
  "本地",
  "离线",
  "免费",
  "云端",
  "商用",
  "买断",
  "订阅",
  "按量",
  "插件",
];

// Deduplicated and sorted longest-first for greedy maximal-munch CJK segmentation
const SORTED_ZH_GLOSSARY: readonly string[] = [...new Set(ZH_GLOSSARY)].sort(
  (a, b) => b.length - a.length,
);

/**
 * Synonym clusters: every member expands bidirectionally to every other member in the cluster
 * (keeping expansions compact and high-precision for both EN and ZH searches).
 */
export const SYNONYM_CLUSTERS: ReadonlyArray<readonly string[]> = [
  ["口播", "对口型", "口型同步", "数字人", "lip-sync", "lipsync", "talking-head", "avatar", "dubbing"],
  ["达芬奇", "resolve", "davinci", "davinci-resolve"],
  ["去静音", "去气口", "剪气口", "跳剪", "去停顿", "silence-removal", "silence", "jump-cut", "rough-cut"],
  ["去口头禅", "去废镜头", "filler-removal", "bad-takes", "rough-cut"],
  ["字幕", "双语字幕", "自动字幕", "花字", "captions", "caption", "subtitle", "subtitles", "transcription"],
  ["无水印", "去水印", "no-watermark", "open-source", "self-host", "free-oss"],
  ["剪映", "剪映草稿", "capcut", "capcut-draft"],
  ["pr", "premiere", "xml-premiere", "adobe-premiere"],
  ["fcp", "fcpx", "fcpxml", "final-cut", "final-cut-pro"],
  ["开源", "开源免费", "开源自部署", "open-source", "opensource", "oss", "free-oss", "open-source-self-host"],
  ["本地", "本地部署", "本地运行", "离线", "纯本地", "自托管", "local", "offline", "local-desktop", "self-host", "desktop"],
  ["免费", "免费版", "免费档", "free", "free-tier", "freemium", "free-oss"],
  ["配音", "配音翻译", "旁白", "克隆声音", "声音克隆", "dubbing", "voiceover", "translate"],
  ["切片", "短视频", "长转短", "混剪", "横转竖", "竖屏", "画幅重构", "clipping", "shorts", "reels", "tiktok", "reframe", "vertical"],
  ["降噪", "音频降噪", "人声增强", "混音", "audio-cleanup", "audio-mix", "denoise"],
  ["调色", "色彩", "color", "grading"],
  ["多机位", "multicam"],
  ["插件", "扩展", "plugin", "nle-plugins"],
  ["对话剪辑", "文稿剪辑", "文字剪辑", "chat", "chat-editors", "transcript"],
  ["智能体", "自动剪辑", "智能剪辑", "agent", "agentic", "mcp", "skill", "autopilot"],
  ["代码", "程序化", "命令行", "脚本", "code-frameworks", "programmatic", "cli", "sdk", "api"],
  ["分镜", "脚本成片", "一键成片", "提示词成片", "storyboard", "prompt-to-video", "b-roll"],
  ["物体移除", "去物体", "擦除", "重打光", "换机位", "生成式改片", "object-remove", "relight", "angle", "generative-edit"],
  ["渲染", "拼接", "转码", "合成", "render", "concat", "transcode", "compose", "ffmpeg"],
  ["云端", "cloud"],
  ["买断", "one-time"],
  ["订阅", "subscription"],
  ["按量", "usage-based", "credits"],
];

function buildBidirectionalSynonymMap(): Readonly<Record<string, readonly string[]>> {
  const map: Record<string, Set<string>> = {};
  for (const cluster of SYNONYM_CLUSTERS) {
    const normalized = cluster.map((term) => term.toLowerCase().trim()).filter(Boolean);
    for (const term of normalized) {
      if (!map[term]) map[term] = new Set<string>();
      for (const peer of normalized) {
        if (peer !== term) map[term].add(peer);
      }
    }
  }
  const frozen: Record<string, readonly string[]> = {};
  for (const [key, set] of Object.entries(map)) {
    frozen[key] = [...set];
  }
  return frozen;
}

/** Bidirectional EN ↔ ZH and domain alias lookup map. */
export const SYNONYM_MAP: Readonly<Record<string, readonly string[]>> = buildBidirectionalSynonymMap();

const CJK_CHAR_RE = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uac00-\ud7af]/;
const CJK_RUN_RE = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uac00-\ud7af]+/g;
const LATIN_COMPOUND_RE = /[a-z0-9]+(?:[-_.+/:][a-z0-9]+)*/g;

export const EN_STOPWORDS = new Set<string>([
  "a", "an", "and", "are", "as", "at", "be", "by", "can", "for", "from",
  "has", "have", "in", "into", "is", "it", "its", "of", "on", "or", "that",
  "the", "their", "this", "to", "using", "via", "with", "you", "your",
]);

export function isCjkToken(token: string): boolean {
  return CJK_CHAR_RE.test(token);
}

/** Lowercase, strip diacritics, normalize full-width punctuation and whitespace. */
export function normalizeQueryText(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u3000\u00a0]/g, " ")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Segment a contiguous CJK run using greedy longest-match against `ZH_GLOSSARY`.
 * Non-glossary spans fall back to non-overlapping bigrams at index time (keeping index <48KB gz)
 * or sliding bigrams when `sliding = true` (at query time for high recall).
 */
function segmentCjkRun(run: string, sliding = false): string[] {
  const tokens: string[] = [];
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
    } else if (i + 2 <= run.length) {
      tokens.push(run.slice(i, i + 2));
      i += sliding ? 1 : 2;
    } else {
      if (run.length === 1) tokens.push(run);
      i += 1;
    }
  }
  if (sliding && run.length >= 3 && run.length <= 8) {
    for (let k = 0; k < run.length - 1; k++) {
      tokens.push(run.slice(k, k + 2));
    }
  }
  return tokens;
}

/**
 * Bilingual EN/ZH tokenizer shared by build-time MiniSearch indexing and client-time querying.
 * - Latin/Numeric: preserves hyphenated tokens, splits components, emits merged compound
 *   (e.g. `open-source` -> `open-source`, `open`, `source`, `opensource`).
 * - CJK: longest-match 120-term video editing glossary + CJK bigrams.
 */
export function tokenizeBilingual(raw: string, options?: { indexMode?: boolean }): string[] {
  if (!raw) return [];
  const normalized = normalizeQueryText(raw);
  if (!normalized) return [];
  const indexMode = options?.indexMode ?? false;

  const out: string[] = [];
  const seen = new Set<string>();
  const add = (tok: string) => {
    if (!tok || seen.has(tok)) return;
    if (indexMode && EN_STOPWORDS.has(tok)) return;
    seen.add(tok);
    out.push(tok);
  };

  // 1. Extract ASCII/Latin/Numeric tokens & normalize compounds
  const latinMatches = normalized.match(LATIN_COMPOUND_RE) ?? [];
  for (const compound of latinMatches) {
    add(compound);
    if (/[-_.+/:]/.test(compound)) {
      const parts = compound.split(/[-_.+/:]+/).filter(Boolean);
      for (const p of parts) add(p);
      if (!indexMode) {
        const joined = parts.join("");
        if (joined.length >= 3) add(joined);
      }
    }
  }

  // 2. Extract CJK runs via glossary longest-match + bigrams
  const cjkRuns = normalized.match(CJK_RUN_RE) ?? [];
  for (const run of cjkRuns) {
    for (const tok of segmentCjkRun(run, !indexMode)) {
      add(tok);
    }
  }

  return out;
}

/**
 * Expand tokenized query terms into primary (user-typed) terms and bidirectional synonym terms.
 * Also handles multi-word English phrases such as "no watermark", "final cut", "lip sync".
 */
export function expandQueryTerms(rawQuery: string): {
  primary: string[];
  expanded: string[];
  allTerms: string[];
} {
  const normalized = normalizeQueryText(rawQuery);
  const primary = tokenizeBilingual(normalized);
  const primarySet = new Set(primary);
  const expandedSet = new Set<string>();

  const addSynonymsFor = (key: string) => {
    const peers = SYNONYM_MAP[key];
    if (!peers) return;
    for (const peer of peers) {
      if (!primarySet.has(peer)) expandedSet.add(peer);
      // Also include sub-parts of hyphenated synonyms so MiniSearch matches both forms
      if (peer.includes("-")) {
        for (const sub of peer.split("-")) {
          if (sub.length >= 2 && !primarySet.has(sub)) expandedSet.add(sub);
        }
      }
    }
  };

  // Phrase-level checks
  if (normalized.includes("no watermark") || normalized.includes("without watermark")) {
    addSynonymsFor("no-watermark");
  }
  if (normalized.includes("final cut")) {
    addSynonymsFor("final-cut");
  }
  if (normalized.includes("lip sync")) {
    addSynonymsFor("lip-sync");
  }
  if (normalized.includes("open source")) {
    addSynonymsFor("open-source");
  }
  if (normalized.includes("talking head")) {
    addSynonymsFor("talking-head");
  }
  if (normalized.includes("jump cut")) {
    addSynonymsFor("jump-cut");
  }
  if (normalized.includes("rough cut")) {
    addSynonymsFor("rough-cut");
  }
  if (normalized.includes("silence removal") || normalized.includes("remove silence")) {
    addSynonymsFor("silence-removal");
  }

  for (const term of primary) {
    addSynonymsFor(term);
  }

  const expanded = [...expandedSet];
  return {
    primary,
    expanded,
    allTerms: [...primary, ...expanded],
  };
}
