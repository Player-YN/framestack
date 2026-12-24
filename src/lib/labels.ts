import type { Locale } from "@/lib/types";

type L = { en: string; zh: string };

export const fieldLabels: Record<string, L> = {
  controlSurface: { en: "Control surface", zh: "控制方式" },
  autonomy: { en: "Autonomy", zh: "自主程度" },
  editOps: { en: "Edit ops", zh: "剪辑能力" },
  inputs: { en: "Inputs", zh: "输入类型" },
  exports: { en: "Export formats", zh: "导出" },
  hosting: { en: "Hosting", zh: "部署方式" },
  pricingModel: { en: "Pricing model", zh: "计费模式" },
  freeTier: { en: "Free tier", zh: "免费档" },
  apiPricing: { en: "API pricing", zh: "API 计费" },
  openSource: { en: "Open source", zh: "开源" },
  agent_features_since: { en: "Agent features since", zh: "Agent 功能上线时间" },
  verified_at: { en: "Verified", zh: "核验日期" },
  categories: { en: "Hubs", zh: "分类" },
};

export const valueLabels: Record<string, L> = {
  // control
  chat: { en: "Chat / prompt", zh: "对话/提示词" },
  app: { en: "GUI app", zh: "图形界面" },
  api: { en: "API", zh: "API" },
  sdk: { en: "SDK", zh: "SDK" },
  mcp: { en: "MCP server", zh: "MCP 服务器" },
  cli: { en: "CLI", zh: "命令行" },
  skill: { en: "Agent skill", zh: "Agent 技能" },
  plugin: { en: "NLE plugin", zh: "剪辑软件插件" },
  "no-code": { en: "No-code (Zapier/Make/n8n)", zh: "无代码集成" },
  "scripting-api": { en: "Scripting API", zh: "脚本接口" },
  // autonomy
  assist: { en: "Assist", zh: "一键辅助" },
  copilot: { en: "Copilot", zh: "协同剪辑" },
  autopilot: { en: "Autopilot", zh: "全自动" },
  agentic: { en: "Agent-driven", zh: "Agent 驱动" },
  programmatic: { en: "Programmatic", zh: "程序化渲染" },
  // ops
  "rough-cut": { en: "Rough cut", zh: "粗剪" },
  selects: { en: "Selects", zh: "选素材" },
  "silence-removal": { en: "Silence removal", zh: "去静音" },
  "filler-removal": { en: "Filler-word removal", zh: "去口头禅" },
  "bad-takes": { en: "Bad-take removal", zh: "去废镜头" },
  captions: { en: "Captions", zh: "字幕" },
  transcription: { en: "Transcription", zh: "转写" },
  translate: { en: "Translate", zh: "翻译" },
  dubbing: { en: "Dubbing", zh: "配音翻译" },
  "b-roll": { en: "B-roll", zh: "B-roll 补充镜头" },
  reframe: { en: "Reframe 16:9→9:16", zh: "画幅重构" },
  zoom: { en: "Auto zoom", zh: "自动缩放" },
  multicam: { en: "Multicam", zh: "多机位" },
  color: { en: "Color", zh: "调色" },
  "audio-cleanup": { en: "Audio cleanup", zh: "音频降噪" },
  "audio-mix": { en: "Audio mix", zh: "混音" },
  voiceover: { en: "Voice-over", zh: "旁白" },
  clipping: { en: "Long → shorts", zh: "长转短切片" },
  chapters: { en: "Chapters", zh: "章节" },
  compose: { en: "Compose", zh: "合成" },
  templates: { en: "Templates", zh: "模板" },
  effects: { en: "Effects", zh: "特效" },
  "timeline-edit": { en: "Timeline edit", zh: "时间线编辑" },
  markers: { en: "Markers", zh: "标记" },
  search: { en: "Footage search", zh: "素材检索" },
  summarize: { en: "Summarize", zh: "摘要" },
  story: { en: "Story structure", zh: "故事结构" },
  storyboard: { en: "Storyboard", zh: "分镜" },
  generate: { en: "Generate", zh: "生成" },
  "generative-edit": { en: "Generative edit", zh: "生成式改片" },
  relight: { en: "Relight", zh: "重打光" },
  "object-remove": { en: "Object removal", zh: "物体移除" },
  angle: { en: "New angle", zh: "换机位" },
  avatar: { en: "Avatar", zh: "数字人" },
  render: { en: "Render", zh: "渲染" },
  concat: { en: "Concat", zh: "拼接" },
  transcode: { en: "Transcode", zh: "转码" },
  // exports
  mp4: { en: "MP4", zh: "MP4" },
  webm: { en: "WebM", zh: "WebM" },
  gif: { en: "GIF", zh: "GIF" },
  json: { en: "JSON", zh: "JSON" },
  "xml-premiere": { en: "Premiere XML", zh: "Premiere XML" },
  fcpxml: { en: "FCPXML", zh: "FCPXML" },
  edl: { en: "EDL", zh: "EDL" },
  xml: { en: "XML", zh: "XML" },
  premiere: { en: "→ Premiere", zh: "写入 Premiere" },
  resolve: { en: "→ DaVinci Resolve", zh: "达芬奇" },
  fcp: { en: "→ Final Cut Pro", zh: "Final Cut Pro" },
  avid: { en: "→ Avid", zh: "Avid" },
  shotcut: { en: "Shotcut", zh: "Shotcut" },
  "capcut-draft": { en: "CapCut draft", zh: "剪映草稿" },
  // hosting
  cloud: { en: "Cloud", zh: "云端" },
  desktop: { en: "Desktop app", zh: "桌面应用" },
  "local-desktop": { en: "Fully local", zh: "纯本地" },
  embedded: { en: "Embedded SDK", zh: "嵌入式" },
  "self-host": { en: "Self-host", zh: "自托管" },
  "open-source-self-host": { en: "Open-source, self-host", zh: "开源自部署" },
  // pricing
  "free-oss": { en: "Free (OSS)", zh: "开源免费" },
  "source-available-license": { en: "Source-available license", zh: "源码可见许可" },
  freemium: { en: "Freemium", zh: "免费增值" },
  subscription: { en: "Subscription", zh: "订阅" },
  credits: { en: "Credits", zh: "积分" },
  "usage-based": { en: "Usage-based", zh: "按量" },
  "one-time": { en: "One-time", zh: "买断" },
  byok: { en: "Bring your own keys", zh: "自带密钥" },
  enterprise: { en: "Enterprise", zh: "企业询价" },
  "per-minute": { en: "Per minute", zh: "按分钟" },
  "per-render": { en: "Per render", zh: "按渲染" },
  contact: { en: "Contact sales", zh: "询价" },
};

export const ui = {
  notVerified: { en: "Not verified", zh: "未核验" },
  verified: { en: "verified", zh: "已核验" },
  yes: { en: "Yes", zh: "有" },
  no: { en: "No", zh: "无" },
  tools: { en: "tools", zh: "个工具" },
  officialSite: { en: "Official site", zh: "官网" },
  pricing: { en: "Pricing", zh: "价格" },
  filters: { en: "Filters", zh: "筛选" },
  clear: { en: "Clear all", zh: "清除" },
  results: { en: "results", zh: "个结果" },
  search: { en: "Search tools", zh: "搜索工具" },
  hubs: { en: "Hubs", zh: "分类" },
  firstPass: {
    en: "Listed from an official-page scan; not yet checked field by field.",
    zh: "来自官网页面扫描，尚未逐项核验。",
  },
} as const;

export type UiLabelKey = keyof typeof ui;

const dynamicFields = new Map<Locale, Record<string, string>>();
const dynamicValues = new Map<Locale, Record<string, string>>();
const dynamicUi = new Map<Locale, Record<string, string>>();

/**
 * Registers translated field/value/ui maps for a locale at runtime.
 * Server modules register all 22 locales once on import; client StudioShell
 * registers ONLY the single active locale so browser bundles never ship 22 dictionaries.
 */
export function registerLocaleLabels(
  locale: Locale,
  data: {
    fields?: Record<string, string>;
    values?: Record<string, string>;
    ui?: Record<string, string>;
  },
): void {
  if (data.fields) dynamicFields.set(locale, data.fields);
  if (data.values) dynamicValues.set(locale, data.values);
  if (data.ui) dynamicUi.set(locale, data.ui);
}

export function t(entry: L | undefined, locale: Locale, fallback = ""): string {
  if (!entry) return fallback;
  return locale === "zh" ? entry.zh : entry.en;
}

export function vl(value: string, locale: Locale): string {
  const dyn = dynamicValues.get(locale)?.[value];
  if (dyn) return dyn;
  const base = valueLabels[value];
  if (!base) return value;
  return locale === "zh" ? base.zh : base.en;
}

export function fl(field: string, locale: Locale): string {
  const dyn = dynamicFields.get(locale)?.[field];
  if (dyn) return dyn;
  const base = fieldLabels[field];
  if (!base) return field;
  return locale === "zh" ? base.zh : base.en;
}

export function uiText(key: UiLabelKey, locale: Locale): string {
  const dyn = dynamicUi.get(locale)?.[key];
  if (dyn) return dyn;
  const base = ui[key];
  return locale === "zh" ? base.zh : base.en;
}
