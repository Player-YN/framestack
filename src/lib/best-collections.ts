import { siteConfig } from "@/config/site";
import { LOCALE_META, localizePath, type SupportedLocale } from "@/i18n/config";
import { compareSlug, curatedComparePairs, getTool, hasEvidence, score, tools } from "@/lib/catalog";
import { vl } from "@/lib/labels";
import type { Locale, Tool } from "@/lib/types";

export const BEST_COLLECTION_SLUGS = [
  "best-mcp-servers-for-video-editing",
  "best-free-silence-cutters",
  "best-davinci-resolve-ai-plugins",
  "best-open-source-ai-video-editors",
  "best-ai-shorts-clippers",
  "best-local-offline-video-ai",
  "best-ai-avatar-lip-sync-apis",
  "best-premiere-pro-ai-plugins",
  "best-programmatic-video-apis",
  "best-auto-caption-tools",
  "best-claude-code-video-tools",
  "best-free-ai-video-generators",
] as const;

export type BestCollectionSlug = (typeof BEST_COLLECTION_SLUGS)[number];

export interface BestFaqItem {
  q: string;
  a: string;
}

export interface BestCollectionStats {
  total: number;
  mcpCount: number;
  apiCount: number;
  freeCount: number;
  ossCount: number;
  nleCount: number;
  receiptTotal: number;
}

export interface BestComparisonLink {
  slug: string;
  label: string;
}

export interface BestCollection {
  slug: BestCollectionSlug;
  title: string;
  titleZh: string;
  shortTitle: string;
  shortTitleZh: string;
  eyebrow: string;
  eyebrowZh: string;
  metaDescription: string;
  metaDescriptionZh: string;
  intro: string;
  introZh: string;
  quickVerdict: string;
  quickVerdictZh: string;
  faqs: BestFaqItem[];
  faqsZh: BestFaqItem[];
  relatedSlugs: BestCollectionSlug[];
  relatedHubs: string[];
  relatedComparisons: BestComparisonLink[];
  tools: Tool[];
  stats: BestCollectionStats;
  lastmod: string;
}

interface BestCollectionSpec {
  slug: BestCollectionSlug;
  title: string;
  titleZh: string;
  shortTitle: string;
  shortTitleZh: string;
  eyebrow: string;
  eyebrowZh: string;
  intro: string;
  introZh: string;
  relatedSlugs: BestCollectionSlug[];
  relatedHubs: string[];
  predicate: (tool: Tool) => boolean;
  protocolFit: (tool: Tool) => number;
  buildVerdict: (matched: Tool[], stats: BestCollectionStats) => { en: string; zh: string };
  buildFaqs: (matched: Tool[], stats: BestCollectionStats) => { en: BestFaqItem[]; zh: BestFaqItem[] };
}

const NLE_EXPORTS = new Set([
  "xml-premiere",
  "fcpxml",
  "edl",
  "xml",
  "premiere",
  "resolve",
  "fcp",
  "avid",
]);

function toolSearchText(tool: Tool): string {
  return `${tool.slug} ${tool.name} ${tool.summary}`;
}

function joinNames(list: Tool[], limit = 3, sep = ", "): string {
  const names = list.slice(0, limit).map((t) => t.name);
  if (sep !== ", " || names.length < 2) return names.join(sep);
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
}

function joinNamesWithReceipts(list: Tool[], limit = 3, zh = false): string {
  return list
    .slice(0, limit)
    .map((t) => (zh ? `${t.name}（${score(t)} 条证据）` : `${t.name} (${score(t)} receipts)`))
    .join(zh ? "、" : ", ");
}

function topFreeNames(list: Tool[], limit = 4, zh = false): string {
  const free = list.filter((t) => t.freeTier === true);
  if (!free.length) return zh ? "当前分类暂无官网明确确认的免费档" : "none currently confirm a free tier on official pricing pages";
  return free
    .slice(0, limit)
    .map((t) => t.name)
    .join(zh ? "、" : ", ");
}

function topOssNames(list: Tool[], limit = 4, zh = false): string {
  const oss = list.filter((t) => t.openSource);
  if (!oss.length) return zh ? "当前分类中暂无开源实现" : "none are currently listed as open source";
  return oss
    .slice(0, limit)
    .map((t) => (t.license ? `${t.name} (${t.license})` : t.name))
    .join(zh ? "、" : ", ");
}

function topControlSummary(list: Tool[], locale: Locale): string {
  const counts = new Map<string, number>();
  for (const tool of list) {
    for (const cs of tool.controlSurface) {
      counts.set(cs, (counts.get(cs) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .toSorted((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 4)
    .map(([key, count]) => `${vl(key, locale)} (${count})`)
    .join(locale === "zh" ? "、" : ", ");
}

function topNleNames(list: Tool[], limit = 4, zh = false): string {
  const nle = list.filter((t) => t.exports.some((e) => NLE_EXPORTS.has(e)));
  if (!nle.length) return zh ? "暂无直接 NLE 时间线导出" : "none currently verify direct NLE timeline exports";
  return nle
    .slice(0, limit)
    .map((t) => t.name)
    .join(zh ? "、" : ", ");
}

function computeStats(matched: Tool[]): BestCollectionStats {
  return {
    total: matched.length,
    mcpCount: matched.filter((t) => t.controlSurface.includes("mcp")).length,
    apiCount: matched.filter((t) => t.controlSurface.includes("api")).length,
    freeCount: matched.filter((t) => t.freeTier === true).length,
    ossCount: matched.filter((t) => t.openSource).length,
    nleCount: matched.filter((t) => t.exports.some((e) => NLE_EXPORTS.has(e))).length,
    receiptTotal: matched.reduce((sum, t) => sum + score(t), 0),
  };
}

function defaultMethodologyFaq(): { en: BestFaqItem; zh: BestFaqItem } {
  return {
    en: {
      q: "How does FrameStack rank and verify tools in this 2026 buyer guide?",
      a: "Every tool is filtered strictly from FrameStack's audited catalog using verified control surfaces, edit operations, export formats, hosting flags, and pricing disclosures—then ranked by official-page evidence receipt count plus protocol fit. Paid placements never alter organic ordering or verification status.",
    },
    zh: {
      q: "FrameStack 如何核验并排序这份 2026 工具榜单？",
      a: "所有入选工具均严格依据官网原文核验的控制方式、剪辑能力、导出格式、部署形态与免费档披露自动筛选，并按官网证据条数叠加协议匹配度排序。付费赞助与自然排序严格隔离，绝不售卖第一名。",
    },
  };
}

const COLLECTION_SPECS: readonly BestCollectionSpec[] = [
  {
    slug: "best-mcp-servers-for-video-editing",
    title: "Best MCP Servers for Video Editing (2026)",
    titleZh: "2026 年最佳视频剪辑 MCP 服务器榜单",
    shortTitle: "Best Video Editing MCP Servers",
    shortTitleZh: "视频剪辑 MCP 服务器",
    eyebrow: "MCP PROTOCOL · AGENT PIPELINES",
    eyebrowZh: "MCP 协议 · Agent 剪辑链路",
    intro:
      "Audited Model Context Protocol servers that let Claude Code, Codex, Cursor, and MCP clients cut timelines, drive Premiere Pro or DaVinci Resolve, generate clips, and trigger cloud renders from structured tool calls.",
    introZh:
      "经官网原文核验的视频剪辑 Model Context Protocol (MCP) 服务器合集，帮助 Claude Code、Codex 与 Cursor 通过标准工具调用驱动时间线粗剪、Premiere/DaVinci 控制与云端渲染。",
    relatedSlugs: [
      "best-claude-code-video-tools",
      "best-davinci-resolve-ai-plugins",
      "best-premiere-pro-ai-plugins",
      "best-programmatic-video-apis",
    ],
    relatedHubs: ["mcp-servers", "agent-skills", "nle-plugins"],
    predicate: (t) => t.controlSurface.includes("mcp"),
    protocolFit: (t) =>
      (hasEvidence(t, "controlSurface", "mcp") ? 4 : 2) +
      (t.categories.includes("mcp-servers") ? 2 : 0) +
      (t.openSource ? 1 : 0),
    buildVerdict: (matched, stats) => ({
      en: `Across ${stats.total} audited video editing MCP servers backed by ${stats.receiptTotal} official-page receipts, ${joinNames(matched, 3)} lead on verified protocol depth. ${stats.freeCount} confirm a free tier and ${stats.ossCount} are open source—giving Claude Code, Cursor, and Codex teams verifiable local NLE control or cloud rendering over MCP.`,
      zh: `在 ${stats.total} 款经官网核验的视频剪辑 MCP 服务器（共 ${stats.receiptTotal} 条原文证据）中，${joinNames(matched, 3, "、")}在协议完备度与证据密度上领先。其中 ${stats.freeCount} 款确认提供免费档、${stats.ossCount} 款开源，覆盖本地 NLE 操控与云端视频渲染。`,
    }),
    buildFaqs: (matched, stats) => {
      const meth = defaultMethodologyFaq();
      return {
        en: [
          {
            q: "Which video editing MCP servers have the highest verified evidence counts?",
            a: `The top verified MCP servers in FrameStack's catalog are ${joinNamesWithReceipts(matched, 5, false)}, out of ${stats.total} total MCP-enabled video tools (${stats.receiptTotal} combined official-page receipts).`,
          },
          {
            q: "Which video editing MCP servers are open source or free to try?",
            a: `${stats.ossCount} MCP servers in this guide are open source—including ${topOssNames(matched, 4, false)}—and ${stats.freeCount} confirm a free tier on official pricing pages, such as ${topFreeNames(matched, 4, false)}.`,
          },
          {
            q: "Can MCP servers export directly to DaVinci Resolve, Premiere Pro, or Final Cut Pro?",
            a: `Yes. ${stats.nleCount} MCP-enabled tools verify NLE timeline exports or direct host integration (Resolve, Premiere, FCPXML, EDL), led by ${topNleNames(matched, 4, false)}.`,
          },
          meth.en,
        ],
        zh: [
          {
            q: "哪些视频剪辑 MCP 服务器的官网核验密度最高？",
            a: `当前共收录 ${stats.total} 款支持 MCP 的视频剪辑工具（累计 ${stats.receiptTotal} 条官网原文证据），核验最充分的包括 ${joinNamesWithReceipts(matched, 5, true)}。`,
          },
          {
            q: "有哪些免费或开源的视频剪辑 MCP 服务器？",
            a: `本榜单中有 ${stats.ossCount} 款开源项目（如 ${topOssNames(matched, 4, true)}），以及 ${stats.freeCount} 款官网明确提供免费档的工具（如 ${topFreeNames(matched, 4, true)}）。`,
          },
          {
            q: "视频剪辑 MCP 服务器能否直接对接 DaVinci Resolve 或 Premiere Pro？",
            a: `可以。共有 ${stats.nleCount} 款支持 MCP 的工具核验了专业 NLE 导出或宿主直连能力，代表工具包括 ${topNleNames(matched, 4, true)}。`,
          },
          meth.zh,
        ],
      };
    },
  },
  {
    slug: "best-free-silence-cutters",
    title: "Best Free AI Silence Cutters & Jump-Cut Editors (2026)",
    titleZh: "2026 年最佳免费 AI 去静音与自动粗剪工具",
    shortTitle: "Best Free Silence Cutters",
    shortTitleZh: "免费 AI 去静音工具",
    eyebrow: "FREE TIER VERIFIED · ROUGH-CUT AUTOMATION",
    eyebrowZh: "免费档已核验 · 粗剪提效",
    intro:
      "Silence-removal and bad-take editors with a verified free tier on official vendor pages—comparing local CLI cutters, NLE XML exporters, and MCP-enabled podcast & talking-head rough-cut tools.",
    introZh:
      "全部经官网核验提供免费档的 AI 去静音与去口头禅工具，涵盖本地命令行自动剪辑、Premiere/DaVinci 时间线导出与 MCP 粗剪工作流。",
    relatedSlugs: [
      "best-auto-caption-tools",
      "best-local-offline-video-ai",
      "best-davinci-resolve-ai-plugins",
      "best-premiere-pro-ai-plugins",
    ],
    relatedHubs: ["silence-cutters", "nle-plugins", "agent-native-editors"],
    predicate: (t) =>
      (t.categories.includes("silence-cutters") || t.editOps.includes("silence-removal")) &&
      t.freeTier === true,
    protocolFit: (t) =>
      (t.categories.includes("silence-cutters") ? 4 : 0) +
      (t.editOps.includes("silence-removal") ? 2 : 0) +
      (t.editOps.includes("filler-removal") || t.editOps.includes("bad-takes") ? 2 : 0) +
      (t.openSource ? 1 : 0),
    buildVerdict: (matched, stats) => ({
      en: `All ${stats.total} silence cutters here verify a free tier on official vendor pages (${stats.receiptTotal} total receipts). ${joinNames(matched, 3)} lead for automated dead-air and bad-take removal, with ${stats.ossCount} open-source tools, ${stats.mcpCount} MCP integrations, and ${stats.nleCount} direct Premiere, Resolve, or FCPXML timeline exporters.`,
      zh: `本榜单收录的 ${stats.total} 款去静音工具均经官网核验提供免费档（共 ${stats.receiptTotal} 条证据）。${joinNames(matched, 3, "、")}在自动去停顿与去废镜头方面最受认可，包含 ${stats.ossCount} 款开源方案、${stats.mcpCount} 款 MCP 工具与 ${stats.nleCount} 款 NLE 时间线导出方案。`,
    }),
    buildFaqs: (matched, stats) => {
      const meth = defaultMethodologyFaq();
      return {
        en: [
          {
            q: "Which free AI silence cutters have the strongest verified documentation?",
            a: `Among ${stats.total} silence-removal tools with confirmed free tiers, ${joinNamesWithReceipts(matched, 5, false)} hold the highest verified evidence counts.`,
          },
          {
            q: "Which free silence cutters are completely open source?",
            a: `${stats.ossCount} free silence cutters are open source, led by ${topOssNames(matched, 4, false)}, allowing local processing with no per-minute cloud rendering fees.`,
          },
          {
            q: "Can free silence cutters export non-destructive timelines to Premiere or DaVinci Resolve?",
            a: `Yes. ${stats.nleCount} tools in this free-tier list export Premiere XML, FCPXML, EDL, or direct NLE timelines—including ${topNleNames(matched, 4, false)}.`,
          },
          meth.en,
        ],
        zh: [
          {
            q: "哪几款免费 AI 去静音工具的官网核验最完整？",
            a: `在 ${stats.total} 款确认含免费档的去静音工具中，核验记录最充分的是 ${joinNamesWithReceipts(matched, 5, true)}。`,
          },
          {
            q: "有没有完全开源的免费去静音工具？",
            a: `有 ${stats.ossCount} 款开源项目，代表包括 ${topOssNames(matched, 4, true)}，可本地无时长限制运行。`,
          },
          {
            q: "免费去静音工具能否无损导出到 Premiere 或 DaVinci Resolve？",
            a: `可以。其中 ${stats.nleCount} 款支持 Premiere XML、FCPXML 或直写 NLE 时间线，包括 ${topNleNames(matched, 4, true)}。`,
          },
          meth.zh,
        ],
      };
    },
  },
  {
    slug: "best-davinci-resolve-ai-plugins",
    title: "Best DaVinci Resolve AI Plugins & MCP Bridges (2026)",
    titleZh: "2026 年最佳 DaVinci Resolve AI 插件与 MCP 桥接工具",
    shortTitle: "Best DaVinci Resolve AI Plugins",
    shortTitleZh: "DaVinci Resolve AI 插件",
    eyebrow: "DAVINCI RESOLVE · NLE ECOSYSTEM",
    eyebrowZh: "达芬奇生态 · 专业时间线集成",
    intro:
      "Native DaVinci Resolve plugins, scripting API MCP bridges, and verified Resolve timeline exporters audited for rough cuts, color automation, transcription, silence removal, and multicam edits.",
    introZh:
      "聚焦 DaVinci Resolve 生态的原生插件、脚本接口 MCP 桥接器及时间线导出工具，覆盖 AI 粗剪、自动调色、字幕转写、去静音与多机位切换。",
    relatedSlugs: [
      "best-premiere-pro-ai-plugins",
      "best-mcp-servers-for-video-editing",
      "best-free-silence-cutters",
      "best-local-offline-video-ai",
    ],
    relatedHubs: ["nle-plugins", "mcp-servers", "silence-cutters"],
    predicate: (t) =>
      t.exports.includes("resolve") ||
      t.inputs.some((i) => i.includes("resolve")) ||
      /davinci|resolve/i.test(toolSearchText(t)),
    protocolFit: (t) =>
      (t.categories.includes("nle-plugins") &&
      (t.controlSurface.includes("plugin") ||
        t.controlSurface.includes("mcp") ||
        t.controlSurface.includes("scripting-api"))
        ? 6
        : t.categories.includes("nle-plugins")
          ? 3
          : 0) + (/davinci|resolve/i.test(t.name) ? 4 : 0),
    buildVerdict: (matched, stats) => ({
      en: `FrameStack verifies ${stats.total} AI plugins, MCP bridges, and timeline exporters for DaVinci Resolve (${stats.receiptTotal} receipts). ${joinNames(matched, 3)} top the list across native scripting, rough cuts, and transcription, with ${stats.mcpCount} MCP-controllable bridges, ${stats.freeCount} free tiers, and ${stats.ossCount} open-source integrations.`,
      zh: `FrameStack 共核验 ${stats.total} 款支持 DaVinci Resolve 的 AI 插件、MCP 桥接器与时间线导出工具（${stats.receiptTotal} 条证据）。${joinNames(matched, 3, "、")}位居前列，涵盖 ${stats.mcpCount} 款 MCP 控制方案、${stats.freeCount} 款免费档及 ${stats.ossCount} 款开源桥接项目。`,
    }),
    buildFaqs: (matched, stats) => {
      const meth = defaultMethodologyFaq();
      return {
        en: [
          {
            q: "Can AI agents like Claude Code control DaVinci Resolve timelines directly?",
            a: `Yes. ${stats.mcpCount} tools in this Resolve guide expose MCP servers or scripting bridges—led by ${joinNames(matched.filter((t) => t.controlSurface.includes("mcp")), 4)}—for programmatic timeline edits, markers, and color operations.`,
          },
          {
            q: "Which DaVinci Resolve AI tools offer a confirmed free tier or open-source license?",
            a: `${stats.freeCount} Resolve-compatible tools verify a free tier (including ${topFreeNames(matched, 4, false)}), and ${stats.ossCount} are open source (${topOssNames(matched, 4, false)}).`,
          },
          {
            q: "What control surfaces are supported across DaVinci Resolve AI workflows?",
            a: `Across the ${stats.total} verified Resolve tools, top control surfaces are ${topControlSummary(matched, "en")}.`,
          },
          meth.en,
        ],
        zh: [
          {
            q: "Claude Code 等 AI Agent 能否直接控制 DaVinci Resolve 时间线？",
            a: `可以。本榜单中有 ${stats.mcpCount} 款支持 MCP 或脚本桥接（如 ${joinNames(matched.filter((t) => t.controlSurface.includes("mcp")), 4, "、")}），可执行时间线编辑、打标记与调色自动化。`,
          },
          {
            q: "哪些 DaVinci Resolve AI 插件免费或开源？",
            a: `共有 ${stats.freeCount} 款核验含免费档（如 ${topFreeNames(matched, 4, true)}），其中 ${stats.ossCount} 款开源（${topOssNames(matched, 4, true)}）。`,
          },
          {
            q: "DaVinci Resolve AI 工具主要支持哪些控制方式？",
            a: `在 ${stats.total} 款达芬奇生态工具中，主要控制方式分布为：${topControlSummary(matched, "zh")}。`,
          },
          meth.zh,
        ],
      };
    },
  },
  {
    slug: "best-open-source-ai-video-editors",
    title: "Best Open-Source AI Video Editors, CLIs & Frameworks (2026)",
    titleZh: "2026 年最佳开源 AI 视频剪辑工具、CLI 与代码框架",
    shortTitle: "Best Open-Source AI Video Editors",
    shortTitleZh: "开源 AI 视频剪辑工具",
    eyebrow: "OPEN SOURCE · SELF-HOSTABLE",
    eyebrowZh: "开源项目 · 可自托管",
    intro:
      "Every verified open-source AI video editor, CLI cutter, MCP server, agent skill, and programmatic rendering engine in FrameStack—audited with explicit licenses and official repository receipts.",
    introZh:
      "FrameStack 全站经核验的开源 AI 视频剪辑软件、命令行工具、MCP 服务器、Agent Skill 与程序化渲染框架，全部标注开源协议与官方仓库证据。",
    relatedSlugs: [
      "best-local-offline-video-ai",
      "best-mcp-servers-for-video-editing",
      "best-claude-code-video-tools",
      "best-programmatic-video-apis",
    ],
    relatedHubs: ["code-frameworks", "mcp-servers", "agent-skills"],
    predicate: (t) => t.openSource === true,
    protocolFit: (t) =>
      (t.license ? 2 : 0) +
      (t.categories.some((c) =>
        ["agent-native-editors", "code-frameworks", "silence-cutters", "chat-editors"].includes(c),
      )
        ? 3
        : 0) +
      (t.controlSurface.includes("mcp") || t.controlSurface.includes("cli") ? 1 : 0),
    buildVerdict: (matched, stats) => ({
      en: `FrameStack audits ${stats.total} open-source AI video editing tools backed by ${stats.receiptTotal} repository and official-page receipts. ${joinNames(matched, 3)} lead on verified capabilities, spanning ${stats.mcpCount} MCP servers, ${stats.apiCount} developer APIs, and ${stats.nleCount} NLE timeline exporters that teams can self-host without vendor lock-in.`,
      zh: `FrameStack 共收录 ${stats.total} 款经仓库与官网核验的开源 AI 视频剪辑项目（${stats.receiptTotal} 条证据），其中 ${joinNames(matched, 3, "、")}证据最完整。整体涵盖 ${stats.mcpCount} 个 MCP 服务器、${stats.apiCount} 个 API 方案与 ${stats.nleCount} 款 NLE 导出工具，适合自托管与二次开发。`,
    }),
    buildFaqs: (matched, stats) => {
      const meth = defaultMethodologyFaq();
      return {
        en: [
          {
            q: "What are the highest-verified open-source AI video editing projects?",
            a: `Top verified open-source listings include ${joinNamesWithReceipts(matched, 5, false)}, each with verifiable license disclosures and official repository documentation.`,
          },
          {
            q: "How many open-source video editing tools support MCP or CLI automation?",
            a: `Out of ${stats.total} open-source projects, ${stats.mcpCount} expose an MCP server and top control surfaces break down as ${topControlSummary(matched, "en")}.`,
          },
          {
            q: "Which open-source tools export timelines to Premiere Pro, DaVinci Resolve, or Final Cut Pro?",
            a: `${stats.nleCount} open-source tools support direct NLE or XML/FCPXML/EDL export, led by ${topNleNames(matched, 4, false)}.`,
          },
          meth.en,
        ],
        zh: [
          {
            q: "证据最充分的开源 AI 视频剪辑项目有哪些？",
            a: `核验密度最高的前列开源项目包括 ${joinNamesWithReceipts(matched, 5, true)}，均附带公开仓库与协议依据。`,
          },
          {
            q: "有多少开源视频工具支持 MCP 或 CLI 自动化？",
            a: `在 ${stats.total} 款开源工具中，${stats.mcpCount} 款提供 MCP 服务器；整体控制方式排名前列为：${topControlSummary(matched, "zh")}。`,
          },
          {
            q: "哪些开源工具支持导出到 Premiere、DaVinci 或 Final Cut Pro？",
            a: `共有 ${stats.nleCount} 款开源项目验证了专业 NLE 导出能力，代表包括 ${topNleNames(matched, 4, true)}。`,
          },
          meth.zh,
        ],
      };
    },
  },
  {
    slug: "best-ai-shorts-clippers",
    title: "Best AI Shorts Clippers & Long-to-Short Tools (2026)",
    titleZh: "2026 年最佳 AI 长转短切片与短视频剪辑工具",
    shortTitle: "Best AI Shorts Clippers",
    shortTitleZh: "AI 长转短切片工具",
    eyebrow: "LONG → SHORTS · REFRAME & CAPTIONS",
    eyebrowZh: "长转短切片 · 竖屏重构与字幕",
    intro:
      "AI clipping engines that turn podcasts, webinars, and YouTube videos into vertical Shorts, Reels, and TikToks—comparing verified API/MCP automation, 9:16 reframing, captions, and free tiers.",
    introZh:
      "面向播客、网课与长视频的 AI 切片与竖屏重构工具，基于官网证据对比 API/MCP 批量自动化、9:16 自动构图、动态字幕与免费额度。",
    relatedSlugs: [
      "best-auto-caption-tools",
      "best-free-silence-cutters",
      "best-mcp-servers-for-video-editing",
      "best-programmatic-video-apis",
    ],
    relatedHubs: ["captions-shorts", "mcp-servers", "video-apis"],
    predicate: (t) =>
      t.editOps.includes("clipping") ||
      (t.categories.includes("captions-shorts") &&
        (t.editOps.includes("reframe") || /short|clip|reel|tiktok/i.test(toolSearchText(t)))),
    protocolFit: (t) =>
      (t.editOps.includes("clipping") ? 4 : 0) +
      (t.categories.includes("captions-shorts") ? 3 : 0) +
      (t.editOps.includes("reframe") ? 1 : 0) +
      (t.editOps.includes("captions") ? 1 : 0),
    buildVerdict: (matched, stats) => ({
      en: `Across ${stats.total} audited AI shorts clippers (${stats.receiptTotal} verified receipts), ${joinNames(matched, 3)} rank highest for automated long-to-short clipping, 9:16 reframing, and captions. ${stats.freeCount} verify a free tier, ${stats.mcpCount} expose an MCP server, and ${stats.apiCount} provide a clipping API for batch creator pipelines.`,
      zh: `在 ${stats.total} 款经官网核验的 AI 长转短切片工具（${stats.receiptTotal} 条证据）中，${joinNames(matched, 3, "、")}在自动选段、竖屏重构与字幕链路中领先。其中 ${stats.freeCount} 款确认含免费档、${stats.mcpCount} 款支持 MCP、${stats.apiCount} 款提供开发者 API。`,
    }),
    buildFaqs: (matched, stats) => {
      const meth = defaultMethodologyFaq();
      return {
        en: [
          {
            q: "Which AI shorts clippers are best documented for automated workflows?",
            a: `The top verified clippers in FrameStack's dataset are ${joinNamesWithReceipts(matched, 5, false)}, out of ${stats.total} shorts-clipping tools.`,
          },
          {
            q: "Which AI shorts clippers offer a verified free tier or open-source option?",
            a: `${stats.freeCount} clippers confirm a free tier (including ${topFreeNames(matched, 4, false)}), while ${stats.ossCount} are open source (${topOssNames(matched, 4, false)}).`,
          },
          {
            q: "Can AI shorts clippers be automated via MCP, API, or Zapier/Make?",
            a: `Yes. ${stats.mcpCount} clippers expose MCP servers and ${stats.apiCount} provide APIs; overall control surfaces across this cohort are ${topControlSummary(matched, "en")}.`,
          },
          meth.en,
        ],
        zh: [
          {
            q: "哪些 AI 长转短切片工具的官网核验最完善？",
            a: `在 ${stats.total} 款切片工具中，证据最充分的是 ${joinNamesWithReceipts(matched, 5, true)}。`,
          },
          {
            q: "哪些 AI 切片工具提供免费档或开源版本？",
            a: `共有 ${stats.freeCount} 款确认含免费档（如 ${topFreeNames(matched, 4, true)}），并有 ${stats.ossCount} 款开源项目（${topOssNames(matched, 4, true)}）。`,
          },
          {
            q: "AI 切片工具支持 MCP 或 API 批量调用吗？",
            a: `支持。其中 ${stats.mcpCount} 款提供 MCP、${stats.apiCount} 款提供 API；整体控制方式分布为 ${topControlSummary(matched, "zh")}。`,
          },
          meth.zh,
        ],
      };
    },
  },
  {
    slug: "best-local-offline-video-ai",
    title: "Best Local & Self-Hosted Offline Video AI Tools (2026)",
    titleZh: "2026 年最佳本地离线与可自托管 AI 视频剪辑工具",
    shortTitle: "Best Local & Offline Video AI",
    shortTitleZh: "本地离线 AI 视频工具",
    eyebrow: "LOCAL-FIRST · ZERO CLOUD UPLOAD",
    eyebrowZh: "本地运行 · 隐私与离线优先",
    intro:
      "Desktop-local and self-hostable AI video tools that keep raw footage on your own workstation or private servers—ideal for studio NDAs, large ProRes/4K proxies, and zero-egress automation.",
    introZh:
      "支持纯本地桌面运行或私有自托管的 AI 视频剪辑与 Agent 工具，无需上传原始素材即可完成粗剪、检索、去静音与本地时间线编排。",
    relatedSlugs: [
      "best-open-source-ai-video-editors",
      "best-davinci-resolve-ai-plugins",
      "best-premiere-pro-ai-plugins",
      "best-free-silence-cutters",
    ],
    relatedHubs: ["nle-plugins", "silence-cutters", "mcp-servers"],
    predicate: (t) =>
      t.hosting.includes("local-desktop") ||
      t.hosting.includes("open-source-self-host") ||
      t.hosting.includes("self-host"),
    protocolFit: (t) =>
      (t.hosting.includes("local-desktop") ? 4 : 0) +
      (!t.hosting.includes("cloud") ? 3 : 0) +
      (t.openSource ? 1 : 0),
    buildVerdict: (matched, stats) => ({
      en: `FrameStack verifies ${stats.total} local-desktop and self-hostable AI video tools (${stats.receiptTotal} receipts). ${joinNames(matched, 3)} lead for privacy-safe on-device editing and footage search, with ${stats.ossCount} open-source packages, ${stats.mcpCount} local MCP servers, and ${stats.freeCount} confirmed free-tier or free-OSS options.`,
      zh: `共核验 ${stats.total} 款支持本地桌面或自托管部署的 AI 视频工具（${stats.receiptTotal} 条证据）。${joinNames(matched, 3, "、")}在离线剪辑、素材检索与本地 NLE 控制上表现突出，含 ${stats.ossCount} 款开源项目、${stats.mcpCount} 个本地 MCP 及 ${stats.freeCount} 款免费可用工具。`,
    }),
    buildFaqs: (matched, stats) => {
      const meth = defaultMethodologyFaq();
      return {
        en: [
          {
            q: "Which local/offline AI video tools have the strongest verified profiles?",
            a: `Leading local and self-hostable listings include ${joinNamesWithReceipts(matched, 5, false)}, verified from official docs and repository READMEs.`,
          },
          {
            q: "How many local video AI tools are open source and free to run?",
            a: `${stats.ossCount} tools in this cohort are open source (including ${topOssNames(matched, 4, false)}), and ${stats.freeCount} confirm a free tier or free OSS license.`,
          },
          {
            q: "Do local AI video tools integrate with DaVinci Resolve, Premiere Pro, or Final Cut Pro?",
            a: `Yes. ${stats.nleCount} local/self-hosted tools verify direct NLE control or timeline export, led by ${topNleNames(matched, 4, false)}.`,
          },
          meth.en,
        ],
        zh: [
          {
            q: "哪几款本地离线 AI 视频工具的核验最完整？",
            a: `核验记录最充分的本地及自托管工具包括 ${joinNamesWithReceipts(matched, 5, true)}。`,
          },
          {
            q: "本地 AI 视频工具有多少开源且免费运行？",
            a: `本分类包含 ${stats.ossCount} 款开源项目（如 ${topOssNames(matched, 4, true)}），其中 ${stats.freeCount} 款确认免费或开源免费。`,
          },
          {
            q: "本地工具能否与 DaVinci Resolve、Premiere 或 Final Cut Pro 联动？",
            a: `可以。有 ${stats.nleCount} 款本地工具验证了 NLE 直连或时间线导出能力，代表包括 ${topNleNames(matched, 4, true)}。`,
          },
          meth.zh,
        ],
      };
    },
  },
  {
    slug: "best-ai-avatar-lip-sync-apis",
    title: "Best AI Avatar, Talking-Head & Lip-Sync APIs (2026)",
    titleZh: "2026 年最佳 AI 数字人与口型同步 API 榜单",
    shortTitle: "Best AI Avatar & Lip-Sync APIs",
    shortTitleZh: "AI 数字人与口型同步 API",
    eyebrow: "AVATARS · LIP-SYNC & VISUAL DUBBING",
    eyebrowZh: "数字人 · 口型同步与视觉配音",
    intro:
      "Audited AI presenter avatar, talking-photo, and visual lip-sync platforms exposing APIs, MCP connectors, and studio plugins for localized training videos, UGC localization, and automated voice-to-video pipelines.",
    introZh:
      "经官网核验的 AI 数字人播报、照片说话与视觉口型同步平台，覆盖 REST API、MCP 连接器与 NLE 插件，适用于多语言配音、产品培训与营销自动化。",
    relatedSlugs: [
      "best-free-ai-video-generators",
      "best-programmatic-video-apis",
      "best-mcp-servers-for-video-editing",
      "best-auto-caption-tools",
    ],
    relatedHubs: ["prompt-to-video", "generative-edit", "video-apis"],
    predicate: (t) =>
      t.editOps.includes("avatar") ||
      /lip[\s-]?sync|digital human|talking[\s-]?(?:photo|avatar)|visual dubbing/i.test(toolSearchText(t)),
    protocolFit: (t) =>
      (t.editOps.includes("avatar") ? 4 : 0) +
      (/lip[\s-]?sync|visual dubbing/i.test(toolSearchText(t)) ? 3 : 0) +
      (t.controlSurface.includes("api") || t.controlSurface.includes("sdk") ? 3 : 0) +
      (t.controlSurface.includes("mcp") ? 2 : 0),
    buildVerdict: (matched, stats) => ({
      en: `FrameStack audits ${stats.total} AI avatar and lip-sync platforms backed by ${stats.receiptTotal} official-page receipts. ${joinNames(matched, 3)} lead across API, MCP, and studio lip-sync capabilities, with ${stats.apiCount} verified developer APIs, ${stats.mcpCount} MCP connectors, and ${stats.freeCount} confirmed free tiers for testing.`,
      zh: `在 ${stats.total} 款经官网核验的 AI 数字人与口型同步平台（${stats.receiptTotal} 条证据）中，${joinNames(matched, 3, "、")}在 API、MCP 与口型同步能力上领先。其中 ${stats.apiCount} 款提供开发者 API、${stats.mcpCount} 款支持 MCP、${stats.freeCount} 款确认含免费试用档。`,
    }),
    buildFaqs: (matched, stats) => {
      const meth = defaultMethodologyFaq();
      return {
        en: [
          {
            q: "Which AI avatar and lip-sync platforms offer verified developer APIs or MCP servers?",
            a: `Of ${stats.total} audited avatar and lip-sync tools, ${stats.apiCount} expose APIs and ${stats.mcpCount} expose MCP servers—led by ${joinNamesWithReceipts(matched, 5, false)}.`,
          },
          {
            q: "Which AI avatar or lip-sync tools confirm a free tier?",
            a: `${stats.freeCount} tools confirm a free tier on official pricing pages: ${topFreeNames(matched, 5, false)}.`,
          },
          {
            q: "What control surfaces are verified across AI avatar and lip-sync workflows?",
            a: `Verified control surfaces across these ${stats.total} tools include ${topControlSummary(matched, "en")}.`,
          },
          meth.en,
        ],
        zh: [
          {
            q: "哪些 AI 数字人与口型同步平台提供开发者 API 或 MCP？",
            a: `在 ${stats.total} 款核验工具中，${stats.apiCount} 款提供 API、${stats.mcpCount} 款支持 MCP，前列代表包括 ${joinNamesWithReceipts(matched, 5, true)}。`,
          },
          {
            q: "哪些 AI 数字人或口型同步工具提供免费档？",
            a: `共有 ${stats.freeCount} 款官网明确标注免费档，包括 ${topFreeNames(matched, 5, true)}。`,
          },
          {
            q: "AI 数字人与口型同步工具主要支持哪些接入形态？",
            a: `已核验接入方式分布为：${topControlSummary(matched, "zh")}。`,
          },
          meth.zh,
        ],
      };
    },
  },
  {
    slug: "best-premiere-pro-ai-plugins",
    title: "Best Adobe Premiere Pro AI Plugins & MCP Tools (2026)",
    titleZh: "2026 年最佳 Adobe Premiere Pro AI 插件与 MCP 工具",
    shortTitle: "Best Premiere Pro AI Plugins",
    shortTitleZh: "Premiere Pro AI 插件",
    eyebrow: "PREMIERE PRO · NLE PLUGINS & XML",
    eyebrowZh: "Premiere Pro 生态 · 插件与 XML",
    intro:
      "Verified Adobe Premiere Pro panels, UXP/CEP plugins, MCP bridges, and Premiere XML rough-cut exporters audited for multicam switching, silence removal, footage search, and captioning.",
    introZh:
      "经官网核验的 Adobe Premiere Pro 原生插件、MCP 控制桥接器与 Premiere XML 粗剪导出工具，覆盖多机位剪辑、自动去静音、素材检索与字幕生成。",
    relatedSlugs: [
      "best-davinci-resolve-ai-plugins",
      "best-mcp-servers-for-video-editing",
      "best-free-silence-cutters",
      "best-auto-caption-tools",
    ],
    relatedHubs: ["nle-plugins", "mcp-servers", "silence-cutters"],
    predicate: (t) =>
      t.exports.includes("premiere") ||
      t.exports.includes("xml-premiere") ||
      t.inputs.some((i) => i.includes("premiere")) ||
      /premiere/i.test(toolSearchText(t)),
    protocolFit: (t) =>
      (t.categories.includes("nle-plugins") &&
      (t.controlSurface.includes("plugin") || t.controlSurface.includes("mcp"))
        ? 6
        : t.categories.includes("nle-plugins")
          ? 3
          : 0) + (/premiere/i.test(t.name) ? 4 : 0),
    buildVerdict: (matched, stats) => ({
      en: `FrameStack verifies ${stats.total} AI plugins, MCP servers, and XML exporters for Adobe Premiere Pro (${stats.receiptTotal} receipts). ${joinNames(matched, 3)} lead for automated rough cuts, transcription, and direct timeline control, with ${stats.mcpCount} MCP integrations, ${stats.freeCount} free tiers, and ${stats.ossCount} open-source bridges.`,
      zh: `FrameStack 共核验 ${stats.total} 款适用于 Adobe Premiere Pro 的 AI 插件、MCP 工具与 XML 导出方案（${stats.receiptTotal} 条证据）。${joinNames(matched, 3, "、")}在粗剪、转写与时间线操控上领先，含 ${stats.mcpCount} 款 MCP 方案、${stats.freeCount} 款免费档及 ${stats.ossCount} 款开源桥接器。`,
    }),
    buildFaqs: (matched, stats) => {
      const meth = defaultMethodologyFaq();
      return {
        en: [
          {
            q: "Which Adobe Premiere Pro AI plugins and MCP bridges have the most verified receipts?",
            a: `Top verified Premiere Pro integrations are ${joinNamesWithReceipts(matched, 5, false)}, spanning native NLE panels, MCP bridges, and Premiere XML exporters.`,
          },
          {
            q: "Can Claude or Codex edit an Adobe Premiere Pro sequence via MCP?",
            a: `Yes. ${stats.mcpCount} Premiere-compatible tools expose MCP servers—including ${joinNames(matched.filter((t) => t.controlSurface.includes("mcp")), 4)}—allowing AI agents to inspect and modify timelines.`,
          },
          {
            q: "Which Premiere Pro AI tools are free or open source?",
            a: `${stats.freeCount} tools confirm a free tier (${topFreeNames(matched, 4, false)}), and ${stats.ossCount} are open source (${topOssNames(matched, 4, false)}).`,
          },
          meth.en,
        ],
        zh: [
          {
            q: "哪些 Premiere Pro AI 插件和 MCP 工具的官网核验最充分？",
            a: `核验密度最高的前列工具包括 ${joinNamesWithReceipts(matched, 5, true)}，涵盖原生面板、MCP 桥接与 XML 粗剪导出。`,
          },
          {
            q: "能否通过 MCP 让 Claude 或 Codex 直接编辑 Premiere Pro 序列？",
            a: `可以。共有 ${stats.mcpCount} 款 Premiere 生态工具提供 MCP 接口（如 ${joinNames(matched.filter((t) => t.controlSurface.includes("mcp")), 4, "、")}）。`,
          },
          {
            q: "哪些 Premiere Pro AI 工具支持免费试用或开源？",
            a: `${stats.freeCount} 款确认含免费档（${topFreeNames(matched, 4, true)}），${stats.ossCount} 款开源（${topOssNames(matched, 4, true)}）。`,
          },
          meth.zh,
        ],
      };
    },
  },
  {
    slug: "best-programmatic-video-apis",
    title: "Best Programmatic Video Editing APIs, SDKs & Code Frameworks (2026)",
    titleZh: "2026 年最佳程序化视频剪辑 API、SDK 与代码渲染框架",
    shortTitle: "Best Programmatic Video APIs",
    shortTitleZh: "程序化视频 API 与框架",
    eyebrow: "CLOUD RENDER APIS · VIDEO AS CODE",
    eyebrowZh: "云端渲染 API · 代码驱动视频",
    intro:
      "Developer-first video rendering APIs, embeddable browser/mobile SDKs, and React/HTML/Python video-as-code frameworks audited for JSON timelines, headless CI rendering, and MCP automation.",
    introZh:
      "面向开发者的云端视频渲染 API、嵌入式 SDK 以及 React/HTML/Python 代码视频框架，基于官网证据对比 JSON 时间线、批量渲染与 MCP 自动化支持。",
    relatedSlugs: [
      "best-mcp-servers-for-video-editing",
      "best-open-source-ai-video-editors",
      "best-claude-code-video-tools",
      "best-ai-avatar-lip-sync-apis",
    ],
    relatedHubs: ["video-apis", "code-frameworks", "mcp-servers"],
    predicate: (t) =>
      t.categories.includes("video-apis") ||
      t.categories.includes("code-frameworks") ||
      (t.autonomy === "programmatic" &&
        (t.controlSurface.includes("api") ||
          t.controlSurface.includes("sdk") ||
          t.controlSurface.includes("cli"))),
    protocolFit: (t) =>
      (t.categories.includes("video-apis") || t.categories.includes("code-frameworks") ? 3 : 0) +
      (t.autonomy === "programmatic" ? 3 : 0) +
      (t.controlSurface.includes("api") || t.controlSurface.includes("sdk") ? 2 : 0) +
      (t.controlSurface.includes("mcp") ? 1 : 0),
    buildVerdict: (matched, stats) => ({
      en: `Across ${stats.total} audited programmatic video APIs and code frameworks (${stats.receiptTotal} receipts), ${joinNames(matched, 3)} lead for template rendering, embedded SDKs, and JSON/React composition. ${stats.freeCount} confirm a free tier, ${stats.ossCount} are open source, and ${stats.mcpCount} also expose official or community MCP servers.`,
      zh: `在 ${stats.total} 款经官网核验的程序化视频 API 与代码框架（${stats.receiptTotal} 条证据）中，${joinNames(matched, 3, "、")}在模板渲染、嵌入式 SDK 与代码合成上领先。其中 ${stats.freeCount} 款确认有免费档、${stats.ossCount} 款开源、${stats.mcpCount} 款同时提供 MCP 支持。`,
    }),
    buildFaqs: (matched, stats) => {
      const meth = defaultMethodologyFaq();
      return {
        en: [
          {
            q: "Which programmatic video APIs and frameworks rank highest on verified evidence?",
            a: `The top verified programmatic platforms are ${joinNamesWithReceipts(matched, 5, false)}, spanning cloud JSON render APIs, embeddable SDKs, and React/HTML video frameworks.`,
          },
          {
            q: "Which programmatic video tools are open source versus hosted APIs?",
            a: `${stats.ossCount} tools in this guide are open source—including ${topOssNames(matched, 4, false)}—while ${stats.apiCount} provide hosted or programmable REST/GraphQL APIs.`,
          },
          {
            q: "Which video rendering APIs confirm a free developer tier?",
            a: `${stats.freeCount} programmatic video APIs and frameworks verify a free tier on official pricing pages, led by ${topFreeNames(matched, 5, false)}.`,
          },
          meth.en,
        ],
        zh: [
          {
            q: "哪些程序化视频 API 与代码框架的官网核验最完善？",
            a: `核验密度领先的平台包括 ${joinNamesWithReceipts(matched, 5, true)}，涵盖云端 JSON 渲染 API、嵌入式 SDK 与代码合成框架。`,
          },
          {
            q: "程序化视频工具中开源框架与托管 API 的分布如何？",
            a: `共有 ${stats.ossCount} 款开源项目（如 ${topOssNames(matched, 4, true)}），以及 ${stats.apiCount} 款提供可编程 API 的服务。`,
          },
          {
            q: "哪些视频渲染 API 明确提供免费开发者额度？",
            a: `共有 ${stats.freeCount} 款经官网确认提供免费档，代表包括 ${topFreeNames(matched, 5, true)}。`,
          },
          meth.zh,
        ],
      };
    },
  },
  {
    slug: "best-auto-caption-tools",
    title: "Best AI Auto-Caption & Subtitle Video Tools (2026)",
    titleZh: "2026 年最佳 AI 自动字幕与多语言翻译视频工具",
    shortTitle: "Best Auto-Caption Tools",
    shortTitleZh: "AI 自动字幕工具",
    eyebrow: "CAPTIONS · TRANSCRIPTION & TRANSLATION",
    eyebrowZh: "自动字幕 · 语音转写与多语翻译",
    intro:
      "Audited AI video editors, NLE plugins, and clipping platforms with verified automatic captioning, word-level transcription, and subtitle styling—filtered directly from official feature pages.",
    introZh:
      "全部经官网功能页核验支持自动字幕、语音转写与多语言翻译的 AI 视频工具，覆盖短视频动态字幕、NLE 字幕插件与本地离线转写流程。",
    relatedSlugs: [
      "best-ai-shorts-clippers",
      "best-free-silence-cutters",
      "best-premiere-pro-ai-plugins",
      "best-davinci-resolve-ai-plugins",
    ],
    relatedHubs: ["captions-shorts", "silence-cutters", "nle-plugins"],
    predicate: (t) => t.editOps.includes("captions"),
    protocolFit: (t) =>
      (t.categories.includes("captions-shorts") ? 4 : 0) +
      (t.editOps.includes("transcription") ? 2 : 0) +
      (t.editOps.includes("translate") ? 1 : 0) +
      (/caption|sub/i.test(t.name) ? 3 : 0),
    buildVerdict: (matched, stats) => ({
      en: `FrameStack catalogs ${stats.total} video tools with verified captioning support (${stats.receiptTotal} receipts). ${joinNames(matched, 3)} lead across animated shorts subtitles, studio NLE transcription, and batch caption workflows—with ${stats.freeCount} free tiers, ${stats.ossCount} open-source tools, and ${stats.mcpCount} MCP-automatable caption pipelines.`,
      zh: `FrameStack 共核验 ${stats.total} 款支持自动字幕的视频工具（${stats.receiptTotal} 条证据）。${joinNames(matched, 3, "、")}在短视频动态字幕、NLE 专业转写与批量字幕生成方面领先，含 ${stats.freeCount} 款免费档、${stats.ossCount} 款开源项目及 ${stats.mcpCount} 款 MCP 自动化工具。`,
    }),
    buildFaqs: (matched, stats) => {
      const meth = defaultMethodologyFaq();
      return {
        en: [
          {
            q: "Which AI auto-caption tools have the most verified official-page receipts?",
            a: `Leading verified caption tools include ${joinNamesWithReceipts(matched, 5, false)}, out of ${stats.total} cataloged tools with caption support.`,
          },
          {
            q: "Which auto-caption tools are free or open source?",
            a: `${stats.freeCount} caption tools confirm a free tier (including ${topFreeNames(matched, 4, false)}), and ${stats.ossCount} are open source (${topOssNames(matched, 4, false)}).`,
          },
          {
            q: "Which auto-caption tools export timelines or subtitles directly to Premiere Pro and Resolve?",
            a: `${stats.nleCount} caption-enabled tools verify NLE timeline exports or native plugins, led by ${topNleNames(matched, 4, false)}.`,
          },
          meth.en,
        ],
        zh: [
          {
            q: "哪些 AI 自动字幕工具的官网证据最完整？",
            a: `在 ${stats.total} 款支持字幕的工具中，核验记录最丰富的是 ${joinNamesWithReceipts(matched, 5, true)}。`,
          },
          {
            q: "哪些自动字幕工具提供免费档或开源？",
            a: `共有 ${stats.freeCount} 款确认提供免费档（如 ${topFreeNames(matched, 4, true)}），其中 ${stats.ossCount} 款开源（${topOssNames(matched, 4, true)}）。`,
          },
          {
            q: "哪些自动字幕工具支持导出到 Premiere 或 DaVinci Resolve？",
            a: `有 ${stats.nleCount} 款验证了专业 NLE 插件或时间线导出能力，代表包括 ${topNleNames(matched, 4, true)}。`,
          },
          meth.zh,
        ],
      };
    },
  },
  {
    slug: "best-claude-code-video-tools",
    title: "Best Claude Code Video Editing Skills, CLIs & MCPs (2026)",
    titleZh: "2026 年最佳 Claude Code 视频剪辑 Skill、CLI 与 MCP 工具",
    shortTitle: "Best Claude Code Video Tools",
    shortTitleZh: "Claude Code 视频工具",
    eyebrow: "AGENT SKILLS · CLAUDE CODE & CODEX",
    eyebrowZh: "Agent 技能包 · Claude Code 生态",
    intro:
      "Installable Agent Skills, terminal CLIs, and Claude-compatible MCP servers that turn Claude Code and coding agents into end-to-end video editors for rough cuts, Remotion motion graphics, FFmpeg pipelines, and shorts.",
    introZh:
      "专为 Claude Code 与终端编程 Agent 打造的 Agent Skill、CLI 工具与 MCP 服务器，实现命令行一键粗剪、Remotion 动效渲染、FFmpeg 自动化与短视频切片。",
    relatedSlugs: [
      "best-mcp-servers-for-video-editing",
      "best-open-source-ai-video-editors",
      "best-programmatic-video-apis",
      "best-local-offline-video-ai",
    ],
    relatedHubs: ["agent-skills", "mcp-servers", "code-frameworks"],
    predicate: (t) =>
      t.categories.includes("agent-skills") ||
      t.controlSurface.includes("skill") ||
      /claude[\s-]?code|claude/i.test(toolSearchText(t)),
    protocolFit: (t) =>
      (/claude[\s-]?code/i.test(t.name) ? 6 : /claude[\s-]?code/i.test(toolSearchText(t)) ? 4 : /claude/i.test(toolSearchText(t)) ? 1 : 0) +
      (t.controlSurface.includes("skill") ? 3 : 0) +
      (t.categories.includes("agent-skills") ? 2 : 0) +
      (t.controlSurface.includes("mcp") ? 1 : 0),
    buildVerdict: (matched, stats) => ({
      en: `FrameStack indexes ${stats.total} Claude Code skills, CLIs, and Claude-ready MCP video tools (${stats.receiptTotal} receipts). ${joinNames(matched, 3)} lead for agent-native editing and terminal rendering—with ${stats.ossCount} open-source repos, ${stats.mcpCount} MCP connectors, and ${stats.freeCount} confirmed free-tier or free-OSS tools.`,
      zh: `FrameStack 共收录 ${stats.total} 款适配 Claude Code 的视频剪辑 Skill、CLI 与 MCP 工具（${stats.receiptTotal} 条证据）。${joinNames(matched, 3, "、")}位居前列，涵盖 ${stats.ossCount} 个开源仓库、${stats.mcpCount} 个 MCP 连接器与 ${stats.freeCount} 款免费可用方案。`,
    }),
    buildFaqs: (matched, stats) => {
      const meth = defaultMethodologyFaq();
      return {
        en: [
          {
            q: "Which video editing tools are purpose-built for Claude Code and agent skills?",
            a: `Top verified listings include ${joinNamesWithReceipts(matched, 5, false)}, combining installable agent skills, CLI renderers, and MCP servers.`,
          },
          {
            q: "Are most Claude Code video editing tools open source?",
            a: `Yes—${stats.ossCount} of ${stats.total} tools in this collection are open source (including ${topOssNames(matched, 4, false)}), and ${stats.freeCount} confirm a free tier or free OSS license.`,
          },
          {
            q: "How do Claude Code video tools connect to editors or renderers?",
            a: `Verified control surfaces across these ${stats.total} tools break down as ${topControlSummary(matched, "en")}.`,
          },
          meth.en,
        ],
        zh: [
          {
            q: "哪些视频剪辑工具专为 Claude Code 与 Agent Skill 设计？",
            a: `核验领先的工具包括 ${joinNamesWithReceipts(matched, 5, true)}，涵盖可安装 Skill、CLI 渲染器与 MCP 服务器。`,
          },
          {
            q: "Claude Code 视频剪辑工具大多数是开源的吗？",
            a: `是的，${stats.total} 款中有 ${stats.ossCount} 款开源（如 ${topOssNames(matched, 4, true)}），另有 ${stats.freeCount} 款明确提供免费档或免费开源使用。`,
          },
          {
            q: "Claude Code 视频工具主要通过什么协议执行剪辑与渲染？",
            a: `在这 ${stats.total} 款工具中，核心控制方式分布为：${topControlSummary(matched, "zh")}。`,
          },
          meth.zh,
        ],
      };
    },
  },
  {
    slug: "best-free-ai-video-generators",
    title: "Best Free AI Video Generators & Generative Edit Tools (2026)",
    titleZh: "2026 年最佳免费 AI 视频生成与生成式改片工具",
    shortTitle: "Best Free AI Video Generators",
    shortTitleZh: "免费 AI 视频生成工具",
    eyebrow: "FREE TIER VERIFIED · GENERATIVE VIDEO",
    eyebrowZh: "免费档已核验 · 生成式视频",
    intro:
      "Prompt-to-video and generative video editing platforms with a confirmed free tier or free open-source release—comparing MCP/API availability, open weights, and verified vendor pricing receipts.",
    introZh:
      "全部经官网核验提供免费额度或开源免费运行的文生视频与生成式改片工具，对比 API/MCP 接入、开源模型权重与真实免费档依据。",
    relatedSlugs: [
      "best-ai-avatar-lip-sync-apis",
      "best-open-source-ai-video-editors",
      "best-mcp-servers-for-video-editing",
      "best-programmatic-video-apis",
    ],
    relatedHubs: ["prompt-to-video", "generative-edit", "video-apis"],
    predicate: (t) =>
      (t.categories.includes("prompt-to-video") ||
        t.categories.includes("generative-edit") ||
        t.editOps.includes("generate")) &&
      t.freeTier === true,
    protocolFit: (t) =>
      (t.editOps.includes("generate") ? 3 : 0) +
      (t.categories.includes("prompt-to-video") || t.categories.includes("generative-edit") ? 3 : 0) +
      (t.controlSurface.includes("mcp") || t.controlSurface.includes("api") ? 2 : 0),
    buildVerdict: (matched, stats) => ({
      en: `All ${stats.total} AI video generators in this guide confirm a free tier on official vendor pages (${stats.receiptTotal} receipts). ${joinNames(matched, 3)} lead on verified capabilities, with ${stats.ossCount} open-source generators, ${stats.mcpCount} MCP-enabled model gateways, and ${stats.apiCount} developer APIs for automated video generation.`,
      zh: `本榜单中的 ${stats.total} 款 AI 视频生成工具均经官网核验提供免费档（${stats.receiptTotal} 条证据）。${joinNames(matched, 3, "、")}在多模态生成与接入能力上领先，包含 ${stats.ossCount} 款开源模型/工具、${stats.mcpCount} 款 MCP 接入网关与 ${stats.apiCount} 款开发者 API。`,
    }),
    buildFaqs: (matched, stats) => {
      const meth = defaultMethodologyFaq();
      return {
        en: [
          {
            q: "Which free AI video generators have the most verified attributes?",
            a: `Across ${stats.total} generators with confirmed free tiers, ${joinNamesWithReceipts(matched, 5, false)} lead on official-page evidence receipts.`,
          },
          {
            q: "Which free AI video generators are open source for local or self-hosted generation?",
            a: `${stats.ossCount} free generators are open source—including ${topOssNames(matched, 4, false)}—enabling self-hosted generation without proprietary seat locks.`,
          },
          {
            q: "Can free AI video generators be triggered from AI agents via MCP or API?",
            a: `Yes. ${stats.mcpCount} expose MCP servers and ${stats.apiCount} expose developer APIs; overall control surfaces include ${topControlSummary(matched, "en")}.`,
          },
          meth.en,
        ],
        zh: [
          {
            q: "哪些免费 AI 视频生成工具的官网信息核验最充分？",
            a: `在 ${stats.total} 款确认提供免费档的生成工具中，证据最完整的是 ${joinNamesWithReceipts(matched, 5, true)}。`,
          },
          {
            q: "哪些免费 AI 视频生成器支持开源自托管？",
            a: `共有 ${stats.ossCount} 款开源项目（如 ${topOssNames(matched, 4, true)}），适合本地或私有 GPU 部署。`,
          },
          {
            q: "能否通过 MCP 或 API 让 AI Agent 自动调用这些视频生成工具？",
            a: `可以。其中 ${stats.mcpCount} 款支持 MCP、${stats.apiCount} 款提供 API；整体接入方式分布为 ${topControlSummary(matched, "zh")}。`,
          },
          meth.zh,
        ],
      };
    },
  },
];

function findRelatedComparisons(matched: Tool[]): BestComparisonLink[] {
  const slugSet = new Set(matched.map((t) => t.slug));
  const bothIn: BestComparisonLink[] = [];
  const oneIn: BestComparisonLink[] = [];

  for (const pair of curatedComparePairs) {
    const aIn = slugSet.has(pair.a);
    const bIn = slugSet.has(pair.b);
    if (!aIn && !bIn) continue;
    const ta = getTool(pair.a);
    const tb = getTool(pair.b);
    if (!ta || !tb) continue;
    const entry = { slug: compareSlug(pair.a, pair.b), label: `${ta.name} vs ${tb.name}` };
    if (aIn && bIn) bothIn.push(entry);
    else oneIn.push(entry);
  }

  return [...bothIn, ...oneIn].slice(0, 6);
}

function latestVerifiedDay(matched: Tool[]): string {
  let latest = "2026-12-24";
  for (const t of matched) {
    if (t.verified_at && t.verified_at > latest) latest = t.verified_at;
  }
  return latest;
}

const builtCollections: BestCollection[] = COLLECTION_SPECS.map((spec) => {
  const matched = tools
    .filter(spec.predicate)
    .toSorted(
      (a, b) =>
        score(b) + spec.protocolFit(b) - (score(a) + spec.protocolFit(a)) ||
        score(b) - score(a) ||
        a.name.localeCompare(b.name),
    );
  const stats = computeStats(matched);
  const verdict = spec.buildVerdict(matched, stats);
  const faqs = spec.buildFaqs(matched, stats);
  return {
    slug: spec.slug,
    title: spec.title,
    titleZh: spec.titleZh,
    shortTitle: spec.shortTitle,
    shortTitleZh: spec.shortTitleZh,
    eyebrow: spec.eyebrow,
    eyebrowZh: spec.eyebrowZh,
    metaDescription: `${verdict.en}`.slice(0, 295),
    metaDescriptionZh: `${verdict.zh}`.slice(0, 295),
    intro: spec.intro,
    introZh: spec.introZh,
    quickVerdict: verdict.en,
    quickVerdictZh: verdict.zh,
    faqs: faqs.en,
    faqsZh: faqs.zh,
    relatedSlugs: spec.relatedSlugs,
    relatedHubs: spec.relatedHubs,
    relatedComparisons: findRelatedComparisons(matched),
    tools: matched,
    stats,
    lastmod: latestVerifiedDay(matched),
  };
});

const bySlug = new Map<string, BestCollection>(builtCollections.map((c) => [c.slug, c]));

export function getAllBestCollections(): BestCollection[] {
  return builtCollections;
}

export function getBestCollection(slug: string): BestCollection | undefined {
  return bySlug.get(slug);
}

export function isBestCollectionSlug(slug: string): slug is BestCollectionSlug {
  return bySlug.has(slug);
}

/**
 * Native editorial verdicts & FAQs are authored in EN and Simplified Chinese (`zh`).
 * All other locales render cleanly with localized UI chrome but set `noindex, follow`
 * and omit `hreflang` to strictly honor the Anti-Scaled-Content-Abuse gate.
 */
export function isBestLocaleIndexable(locale: SupportedLocale): boolean {
  return locale === "en" || locale === "zh";
}

function canonicalUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return normalized === "/" ? siteConfig.url : `${siteConfig.url}${normalized}`;
}

export function bestHreflangMap(
  locale: SupportedLocale,
  slug?: string,
): Record<string, string> | undefined {
  if (!isBestLocaleIndexable(locale)) return undefined;
  const barePath = slug ? `/best/${slug}` : "/best";
  return {
    [LOCALE_META.en.hreflang]: canonicalUrl(localizePath(barePath, "en")),
    [LOCALE_META.zh.hreflang]: canonicalUrl(localizePath(barePath, "zh")),
    "x-default": canonicalUrl(barePath),
  };
}
