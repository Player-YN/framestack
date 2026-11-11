import { siteConfig } from "@/config/site";
import { agentAccessInquiry } from "@/lib/agent-inquiry";
import { cardAutonomyValue, cardControlValues, cardExportValues, cardFreeTierCopy, cardOpenSourceLabel, type CardFactTool } from "@/lib/card-facts";
import { compareIndexSections, compareSlug, facets, getTool, hubs, tools, toolsInHub } from "@/lib/catalog";
import { countFacet, type FacetKey } from "@/lib/filter-core";
import { fl, ui, vl } from "@/lib/labels";
import { plans, sponsorPlans } from "@/lib/plans";
import { sponsorInquiryCta, sponsorInquiryTerms } from "@/lib/sponsor-inquiry";
import type { Locale, Tool } from "@/lib/types";

export type { CardFactTool };

export interface FaqItem {
  q: string;
  a: string;
}

export type EvidenceLookup = (tool: Tool, field: string, value?: string) => string | undefined;

export const compareAttributeFields = ["controlSurface", "autonomy", "exports", "editOps", "hosting", "pricingModel"] as const;
export type CompareAttributeField = (typeof compareAttributeFields)[number];

const NO_ALTERNATIVES = "This page lists no alternatives, so no values are shown.";

export function faqPageLd(items: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage" as const,
    mainEntity: items.map((item) => ({
      "@type": "Question" as const,
      name: item.q,
      acceptedAnswer: { "@type": "Answer" as const, text: item.a },
    })),
  };
}

export function compareValueList(
  tool: Tool,
  field: CompareAttributeField,
  evidence: EvidenceLookup,
): Array<{ value: string; text: string; evidence?: string }> | null {
  const raw = tool[field];
  const values = Array.isArray(raw) ? raw : raw ? [raw] : [];
  if (!values.length) return null;
  const check = field === "controlSurface" || field === "autonomy" || field === "exports";
  return values.map((value) => ({
    value,
    text: vl(value, "en"),
    evidence: check ? (field === "autonomy" ? evidence(tool, field) : evidence(tool, field, value)) : undefined,
  }));
}

export function formatCompareList(items: Array<{ text: string; evidence?: string }> | null): string {
  if (!items) return "Not verified";
  return items.map((item) => (item.evidence ? `✓ ${item.text}` : item.text)).join(", ");
}

export function freeTierCellText(freeTier: boolean | null): string {
  return freeTier === true ? "✓ Yes" : "Not verified";
}

export function openSourceCellText(tool: { openSource: boolean; license: string | null }): string {
  return tool.openSource ? tool.license ?? "Yes" : "No / not stated";
}

function pairAnswer(aName: string, aText: string, bName: string, bText: string) {
  return `${aName}: ${aText}. ${bName}: ${bText}.`;
}

function rowQuestion(label: string, aName: string, bName: string) {
  return `What does the ${label} row list for ${aName} and ${bName}?`;
}

export function comparePageFaq(a: Tool, b: Tool, evidence: EvidenceLookup): FaqItem[] {
  const rows = compareAttributeFields.map((field) => ({
    q: rowQuestion(fl(field, "en"), a.name, b.name),
    a: pairAnswer(a.name, formatCompareList(compareValueList(a, field, evidence)), b.name, formatCompareList(compareValueList(b, field, evidence))),
  }));
  return [
    ...rows,
    {
      q: rowQuestion(fl("freeTier", "en"), a.name, b.name),
      a: pairAnswer(a.name, freeTierCellText(a.freeTier), b.name, freeTierCellText(b.freeTier)),
    },
    {
      q: rowQuestion(fl("openSource", "en"), a.name, b.name),
      a: pairAnswer(a.name, openSourceCellText(a), b.name, openSourceCellText(b)),
    },
  ];
}

function marked(label: string, verified: boolean) {
  return verified ? `✓ ${label}` : label;
}

function controlSentence(card: CardFactTool) {
  const values = cardControlValues(card, "en");
  const control = values.length ? values.map((value) => marked(value.label, value.verified)).join(", ") : "Not verified";
  const autonomy = cardAutonomyValue(card, "en");
  const autonomyText = autonomy ? ` Autonomy: ${marked(autonomy.label, autonomy.verified)}.` : "";
  return `${card.name}: ${control}.${autonomyText}`;
}

function exportSentence(card: CardFactTool) {
  const shown = cardExportValues(card, "en");
  const text = shown.length ? shown.map((value) => marked(value.label, value.verified)).join(", ") : "No export formats are shown on this card";
  return `${card.name}: ${text}.`;
}

function freeSentence(card: CardFactTool) {
  const copy = cardFreeTierCopy("en", card.freeTier);
  return `${card.name}: ${copy.verified ? `✓ ${copy.label}` : copy.label}.`;
}

function ossSentence(card: CardFactTool) {
  return `${card.name}: ${cardOpenSourceLabel(card) ?? "No open-source license is shown on this card"}.`;
}

export interface ToolAttributeRow {
  field: string;
  values: string[];
  verified: boolean;
}

export interface ToolAttributeGroup {
  title: string;
  titleZh: string;
  rows: ToolAttributeRow[];
}

/** Same groups, row order, and per-value check marks as the tool detail page. */
export function toolAttributeGroups(tool: Tool): ToolAttributeGroup[] {
  return [
    {
      title: "How you drive it",
      titleZh: "如何驱动",
      rows: [
        { field: "controlSurface", values: tool.controlSurface, verified: true },
        { field: "autonomy", values: tool.autonomy ? [tool.autonomy] : [], verified: true },
      ],
    },
    { title: "What it outputs", titleZh: "输出什么", rows: [{ field: "exports", values: tool.exports, verified: true }] },
    {
      title: "What it edits",
      titleZh: "剪辑什么",
      rows: [
        { field: "editOps", values: tool.editOps, verified: false },
        { field: "inputs", values: tool.inputs, verified: false },
      ],
    },
    {
      title: "Cost & hosting",
      titleZh: "价格与部署",
      rows: [
        { field: "apiPricing", values: tool.apiPricing ? [tool.apiPricing] : [], verified: true },
        { field: "pricingModel", values: tool.pricingModel, verified: false },
        { field: "hosting", values: tool.hosting, verified: false },
      ],
    },
  ];
}

export function attributeEvidence(tool: Tool, field: string, value: string, evidence: EvidenceLookup): string | undefined {
  return field === "autonomy" || field === "apiPricing" ? evidence(tool, field) : evidence(tool, field, value);
}

export function formatToolAttributeRow(tool: Tool, row: ToolAttributeRow, locale: Locale, evidence: EvidenceLookup): string {
  if (!row.values.length) return ui.notVerified[locale];
  const sep = locale === "zh" ? "、" : ", ";
  return row.values
    .map((value) => {
      const label = vl(value, locale);
      const shown = row.verified ? attributeEvidence(tool, row.field, value, evidence) : undefined;
      return shown ? `✓ ${label}` : label;
    })
    .join(sep);
}

export function toolFreeTierValue(locale: Locale): string {
  return locale === "zh" ? "有" : "Yes";
}

export function toolFreeTierText(tool: Pick<Tool, "freeTier">, locale: Locale, evidence?: string): string {
  if (tool.freeTier !== true) return ui.notVerified[locale];
  const label = toolFreeTierValue(locale);
  return evidence ? `✓ ${label}` : label;
}

export function toolOpenSourceText(tool: { openSource: boolean; license: string | null }, locale: Locale): string {
  if (!tool.openSource) return locale === "zh" ? "否 / 未声明" : "No / not stated";
  return tool.license ?? (locale === "zh" ? "是" : "Yes");
}

export interface ToolPageCard extends CardFactTool {
  host: string;
  summaryText: string;
}

function markedList(values: Array<{ label: string; verified: boolean }>, locale: Locale): string {
  const sep = locale === "zh" ? "、" : ", ";
  return values.map((value) => (value.verified ? `✓ ${value.label}` : value.label)).join(sep);
}

/** Facts a tool-page alternative card actually renders, in card order. */
export function formatToolCardFacts(card: ToolPageCard, locale: Locale): string {
  const zh = locale === "zh";
  const parts: string[] = [];
  const control = cardControlValues(card, locale);
  parts.push(zh ? `控制方式：${control.length ? markedList(control, locale) : ui.notVerified[locale]}` : `Control surface: ${control.length ? markedList(control, locale) : ui.notVerified[locale]}`);
  const autonomy = cardAutonomyValue(card, locale);
  if (autonomy) parts.push(zh ? `自主程度：${autonomy.verified ? `✓ ${autonomy.label}` : autonomy.label}` : `Autonomy: ${autonomy.verified ? `✓ ${autonomy.label}` : autonomy.label}`);
  const exportsShown = cardExportValues(card, locale);
  if (exportsShown.length) parts.push(zh ? `导出：${markedList(exportsShown, locale)}` : `Export formats: ${markedList(exportsShown, locale)}`);
  const free = cardFreeTierCopy(locale, card.freeTier);
  parts.push(free.verified ? `✓ ${free.label}` : free.label);
  const oss = cardOpenSourceLabel(card);
  if (oss) parts.push(zh ? `开源：${oss}` : `Open source: ${oss}`);
  const facts = zh ? `${parts.join("。")}。` : `${parts.join(". ")}.`;
  const head = zh ? `${card.name}（${card.host}）：${card.summaryText}` : `${card.name} (${card.host}): ${card.summaryText}`;
  return `${head.trimEnd()} ${facts}`;
}

function evidenceCount(tool: Tool, group: ToolAttributeGroup, evidence: EvidenceLookup): number {
  let count = 0;
  for (const row of group.rows) {
    if (!row.verified) continue;
    for (const value of row.values) if (attributeEvidence(tool, row.field, value, evidence)) count += 1;
  }
  return count;
}

export function toolPageFaq(input: {
  tool: Tool;
  locale: Locale;
  evidence: EvidenceLookup;
  hubLabels: string[];
  compareLabels: string[];
  cards: ToolPageCard[];
}): FaqItem[] {
  const { tool, locale, evidence, hubLabels, compareLabels, cards } = input;
  const zh = locale === "zh";
  const name = tool.name;
  const rowQuestion = (label: string) => (zh ? `${name} 的${label}显示什么？` : `What does the ${label} row list for ${name}?`);
  const items: FaqItem[] = [
    {
      q: zh ? `${name} 属于哪个分类？` : `Which hub does this page list ${name} under?`,
      a: hubLabels.length ? (zh ? `属于${hubLabels.map((label) => `「${label}」`).join("、")}。` : hubLabels.join(", ")) : zh ? "本页未显示分类。" : "This page shows no hub label.",
    },
    { q: rowQuestion(fl("freeTier", locale)), a: toolFreeTierText(tool, locale, evidence(tool, "freeTier")) },
    { q: rowQuestion(fl("openSource", locale)), a: toolOpenSourceText(tool, locale) },
    { q: rowQuestion(fl("agent_features_since", locale)), a: tool.agent_features_since ?? ui.notVerified[locale] },
    { q: rowQuestion(fl("verified_at", locale)), a: tool.verified_at },
  ];
  for (const group of toolAttributeGroups(tool)) {
    for (const row of group.rows) items.push({ q: rowQuestion(fl(row.field, locale)), a: formatToolAttributeRow(tool, row, locale, evidence) });
  }
  const counts = toolAttributeGroups(tool)
    .map((group) => ({ group, count: evidenceCount(tool, group, evidence) }))
    .filter((entry) => entry.count > 0);
  items.push({
    q: zh ? `「属性与证据」为 ${name} 显示多少条官网证据？` : `What evidence counts does the Attributes & evidence section show for ${name}?`,
    a: counts.length
      ? counts
          .map(({ group, count }) => (zh ? `${group.titleZh}：查看 ${count} 条官网证据。` : `${group.title}: Show ${count} evidence snippet${count > 1 ? "s" : ""}.`))
          .join(" ")
      : zh
        ? "本页未显示官网证据。"
        : "This page shows no evidence snippets.",
  });
  if (tool.note) {
    items.push({
      q: zh ? `本页为 ${name} 显示哪条说明？` : `What note does this page show for ${name}?`,
      a: tool.note,
    });
  }
  items.push({
    q: zh ? `本页为 ${name} 列出哪些对比？` : `Which compare links does this page show for ${name}?`,
    a: compareLabels.length ? (zh ? compareLabels.join("、") : compareLabels.join(", ")) : zh ? "本页未列出对比。" : "This page lists no compare links.",
  });
  items.push({
    q: zh ? `「${name} 的替代品」列出哪些？` : `Which alternative cards does this page show for ${name}?`,
    a: cards.length ? `${cards.map((card) => formatToolCardFacts(card, locale)).join(" ")} ${zh ? "全部。" : "All alternatives."}` : zh ? "本页未列出替代品。" : "This page lists no alternative cards.",
  });
  return items;
}

const indexFacetField: Record<FacetKey, string> = {
  control: "controlSurface",
  autonomy: "autonomy",
  ops: "editOps",
  export: "exports",
  hosting: "hosting",
  pricing: "pricingModel",
  free: "freeTier",
  oss: "openSource",
};

function indexFacetValueLabel(key: FacetKey, value: string, locale: Locale) {
  if (key === "free") return locale === "zh" ? "有免费档" : "Has free tier";
  if (key === "oss") return locale === "zh" ? "开源" : "Open source";
  return vl(value, locale);
}

/** Same facts the /tools and /zh/tools index already render. Not used on tool detail pages. */
export function toolsIndexPageFaq(locale: Locale): FaqItem[] {
  const zh = locale === "zh";
  const listed = tools.length;
  const mcp = tools.filter((tool) => tool.controlSurface.includes("mcp")).length;
  const api = tools.filter((tool) => tool.controlSurface.includes("api")).length;
  const free = tools.filter((tool) => tool.freeTier === true).length;
  const hubLabels = hubs.map((hub) => (zh ? hub.titleZh : hub.title));
  const names = [...tools].sort((a, b) => a.name.localeCompare(b.name)).map((tool) => tool.name);
  const pageSize = 24;
  const groups = facets
    .map((facet) => {
      const title = fl(indexFacetField[facet.key], locale);
      const head = facet.verified ? `${title} ✓ ${zh ? "核验" : "verified"}` : title;
      const values = facet.values
        .map((value) => `${indexFacetValueLabel(facet.key, value, locale)} ${countFacet(tools, {}, facets, facet, value)}`)
        .join(zh ? "、" : ", ");
      return zh ? `${head}：${values}。` : `${head}: ${values}.`;
    })
    .join(" ");
  const more =
    listed > pageSize
      ? zh
        ? `再显示 ${Math.min(pageSize, listed - pageSize)} 个（共 ${listed}）。`
        : `Show ${Math.min(pageSize, listed - pageSize)} more (${listed} total).`
      : "";
  const filters = zh
    ? `筛选目录。筛选。${groups} ${listed} / ${listed} 个工具。网格。表格。搜索工具或能力（如 captions、MCP）。搜索。${more ? `${more} ` : ""}带 ✓ 的筛选（控制方式、自主程度、导出、免费档）已逐项对照官网核验；其余来自官网扫描，尚未逐项核验。控制方式。自主程度。导出格式。价格/免费档。剪辑能力。✓ 官网核验。`
    : `Filter the directory. Filters. ${groups} ${listed} / ${listed} tools. Grid. Table. Search tools or ops (e.g. captions, MCP). Search. ${more ? `${more} ` : ""}Facets marked ✓ (control surface, autonomy, export formats, free tier) were checked value by value against official pages. The others come from an official-page scan and are not yet checked field by field. Control surface. Autonomy. Exports. Pricing / free. Edit ops. ✓ verified on official page.`;
  return [
    {
      q: zh ? "本页如何介绍收录的工具？" : "What does this page say about the tools it lists?",
      a: zh
        ? `${listed} 个 AI Agent 视频剪辑工具。每个属性都来自厂商官网的证据片段。用筛选缩小范围，或切换到表格逐项对比。`
        : `${listed} AI agent video editing tools. Every attribute comes from an evidence snippet on the vendor's own page. Filter down, or switch to the table to compare field by field.`,
    },
    {
      q: zh ? "本页显示哪些收录数量？" : "What listing counts does this page show?",
      a: zh
        ? `${listed} 收录工具。${mcp} 支持 MCP。${api} 提供 API。${free} 确认免费档。`
        : `${listed} Tools listed. ${mcp} MCP servers. ${api} Editing APIs. ${free} Free tier confirmed.`,
    },
    {
      q: zh ? "本页显示的核验日期是什么？" : "What verification date does this page show?",
      a: zh ? `核验日期 ${siteConfig.verifiedOn}` : `Verified ${siteConfig.verifiedOn}`,
    },
    {
      q: zh ? "「从任务出发」怎么说？" : "What does Start from the job say?",
      a: zh ? "分类按你要做的工作归组。下面是全部工具，可筛选。" : "Hubs group tools by the work you are doing. Every listing is below, filterable.",
    },
    {
      q: zh ? "本页链接到哪些分类？" : "Which hub pages does this page link to?",
      a: zh ? `${hubLabels.join("、")}。` : `${hubLabels.join(", ")}.`,
    },
    { q: zh ? "筛选目录显示哪些筛选？" : "Which filters does this directory show?", a: filters },
    {
      q: zh ? "「A–Z 全部工具」列出哪些？" : "What does the A–Z section list?",
      a: zh ? `A–Z 全部工具：${names.join("、")}。` : `Every listing, A to Z: ${names.join(", ")}.`,
    },
    {
      q: zh ? "页头显示哪些链接？" : "Which header links does this page show?",
      a: zh ? "工具、分类、对比、Agent 方案、赞助、提交收录。" : "Tools, Hubs, Compare, Agent pricing, Sponsor, Submit a listing.",
    },
  ];
}

export function alternativesPageFaq(input: { name: string; alternatives: CardFactTool[]; relatedLabels: string[] }): FaqItem[] {
  const { name, alternatives, relatedLabels } = input;
  const listed = alternatives.length
    ? `Ranked by shared hub, then shared control surface. ${alternatives.length} tools: ${alternatives.map((entry) => entry.name).join(", ")}.`
    : "Ranked by shared hub, then shared control surface. 0 tools.";
  const value = (sentence: (card: CardFactTool) => string) => (alternatives.length ? alternatives.map(sentence).join(" ") : NO_ALTERNATIVES);
  return [
    { q: `Which alternatives to ${name} does this page list?`, a: listed },
    { q: `What control surface does each listed ${name} alternative show?`, a: value(controlSentence) },
    { q: `What export formats does each listed ${name} alternative show?`, a: value(exportSentence) },
    { q: `What free tier does each listed ${name} alternative show?`, a: value(freeSentence) },
    { q: `What open-source license does each listed ${name} alternative show?`, a: value(ossSentence) },
    { q: `Which related pages does this ${name} alternatives page link to?`, a: `${relatedLabels.join(", ")}.` },
  ];
}

function sortedToolsByName() {
  return [...tools].sort((a, b) => a.name.localeCompare(b.name));
}

function pairLabel(pair: { a: string; b: string }) {
  return `${getTool(pair.a)?.name} vs ${getTool(pair.b)?.name}`;
}

/** Facts already rendered on /alternatives and /zh/alternatives. Not used on alternatives detail pages. */
export function alternativesIndexPageFaq(locale: Locale): FaqItem[] {
  const zh = locale === "zh";
  const sorted = sortedToolsByName();
  const sep = zh ? "、" : ", ";
  const cards = sorted
    .map((tool) => (zh ? `${tool.name} 替代方案（/alternatives/${tool.slug}）` : `${tool.name} alternatives (/alternatives/${tool.slug})`))
    .join(sep);
  const first = sorted[0];
  const example = first
    ? zh
      ? `例如「${first.name} 替代方案」链接到 /alternatives/${first.slug}。`
      : `For example, “${first.name} alternatives” links to /alternatives/${first.slug}.`
    : zh
      ? "本页没有卡片。"
      : "This page lists no cards.";
  return [
    {
      q: zh ? "本页怎么介绍替代方案？" : "What does this page say about finding alternatives?",
      a: zh
        ? "想换掉当前工具栈？打开任意一款我们收录的 AI Agent 视频剪辑工具的替代方案页。"
        : "Looking past your current stack? Open an alternatives page for any AI agent video editing tool we cover.",
    },
    {
      q: zh ? "本页列出多少个替代方案页？" : "How many alternatives pages does this index list?",
      a: zh ? `共 ${sorted.length} 个替代方案页，每种工具一张卡片，按工具名 A–Z 排列。` : `${sorted.length} alternatives pages, one card per tool, listed A to Z.`,
    },
    {
      q: zh ? "本页列出哪些替代方案卡片？" : "Which alternatives cards does this index list?",
      a: zh ? `A–Z：${cards}。` : `A to Z: ${cards}.`,
    },
    {
      q: zh ? "怎样打开某一工具的替代方案页？" : "How do I open an alternatives page for one tool?",
      a: zh ? `打开标题为工具名加「替代方案」的卡片。${example}每张卡片都这样链接。` : `Open a card whose title is the tool name followed by alternatives. ${example} Every card links the same way.`,
    },
    {
      q: zh ? "每张卡片除了链接还显示什么？" : "What does each alternatives card show besides the link?",
      a: zh ? "卡片标题是工具名加「替代方案」，下面是该工具的简短介绍。" : "The card title is the tool name followed by alternatives, plus a short summary of that tool.",
    },
  ];
}

/** Facts already rendered on / and /zh. Pricing, sponsor, and submit have their own FAQs. Not used on about or newsletter. */
export function homePageFaq(locale: Locale): FaqItem[] {
  const zh = locale === "zh";
  const listed = tools.length;
  const sep = zh ? "、" : ", ";
  const hubsLinked = hubs
    .map((hub) => {
      const title = zh ? hub.titleZh : hub.title;
      const count = toolsInHub(hub.slug).length;
      const path = zh ? `/zh/category/${hub.slug}` : `/category/${hub.slug}`;
      return zh ? `${title}（${count} 个工具，${path}）` : `${title} (${count} tools, ${path})`;
    })
    .join(sep);
  if (zh) {
    return [
      {
        q: "本页怎么介绍这个目录？",
        a: `AI Agent 视频剪辑工具目录，每项都有官网证据。对话式剪辑、Premiere/达芬奇/剪映 MCP、剪辑 API、自动粗剪、字幕与切片。没确认的字段就留空。核验日期 ${siteConfig.verifiedOn} · 收录 ${listed} 个工具。搜索 ${listed} 个工具、能力或分类…浏览全部 ${listed} 个工具。`,
      },
      {
        q: "精选和热门显示什么？",
        a: "精选。赞助位明确标注，不影响排序。热门与新动态。热门按官网证据数量排序；“新增 Agent 功能”按厂商公布的上线月份。赞助位单独标注。",
      },
      {
        q: "本页链接哪些分类，三个问题是什么？",
        a: `选一个分类。每个分类有简答、对比表和常见问题。${hubsLinked}。全部工具。筛选、表格对比、A–Z 索引。或者回答三个问题。控制方式、自主程度、免费档。点选后在完整目录里查看匹配结果。Agent 怎么驱动它？它自己决定多少？需要官网写明的免费档？选分类，或回答三个问题，然后打开工具页看官网证据。`,
      },
      {
        q: "免费提交如何对照官网核验？",
        a: "收录你的工具。免费提交，按官网证据审核。填写官网与价格页链接。每个属性都要在官网找到原文才会标为已核验；找不到就显示“未核验”。免费收录。提交不收费，按队列人工审核。证据优先。控制方式、导出格式、免费档逐项对照官网。赞助与收录分开。赞助位单独标注，不改变自然排序或数据。",
      },
      {
        q: "赞助区怎么说？",
        a: "赞助。把你的工具放在正在挑选的人面前。首页精选卡片与热门第 2、3 位可赞助，明确标注 Sponsored，首屏付费占比不超过 30%。#1 永不出售 · rel=sponsored · 不影响排名。查看赞助位。联系我们。",
      },
    ];
  }
  return [
    {
      q: "What does this page say this directory is?",
      a: `A directory of AI agent video editing tools, with receipts. Chat editors, MCP servers for Premiere, Resolve and CapCut, editing APIs, auto rough cut, captions and clipping. If the vendor's page doesn't say it, we leave it blank. Verified ${siteConfig.verifiedOn} · ${listed} tools. Search ${listed} tools, ops or hubs… Browse all ${listed} tools.`,
    },
    {
      q: "What do Featured and Trending show?",
      a: "Featured. Sponsored slots are labeled and never change ranking. Trending now, and what's new. Trending ranks by evidence-backed attributes; “new agent features” uses the month the vendor shipped them. Sponsored slots are labeled.",
    },
    {
      q: "Which hubs does this page link to, and what are the three questions?",
      a: `Pick a hub. Each hub opens with a short answer, a comparison table and an FAQ. ${hubsLinked}. Every tool. Filters, table compare, A–Z index. Or answer three questions. Control surface, autonomy, and free tier. Each answer opens the full directory with that filter applied. How should the agent drive it? How much should it decide? Need a free tier the vendor states? Pick a hub or answer three questions, then open a tool page to read the vendor evidence.`,
    },
    {
      q: "How does a free submission get checked?",
      a: "List your tool. Submit for free. We check it against your own pages. Send the official site and pricing page. An attribute shows as verified only when your own page says it; otherwise it reads Not verified. Free listing. No fee to be listed; submissions are reviewed in order. Evidence first. Control surface, exports and free tier are checked value by value. Sponsorship is separate. Sponsored slots are labeled and never change organic order or data.",
    },
    {
      q: "What does the sponsor section offer?",
      a: "Sponsor. Put your tool in front of people choosing one. A Featured card and Trending #2/#3 are available. Each is labeled Sponsored, and paid entries never exceed 30% of the first screen. #1 is never for sale · rel=sponsored · no ranking change. See sponsor slots. Contact.",
    },
  ];
}

/** Facts already rendered on /compare and /zh/compare. Not used on comparison detail pages. */
export function compareIndexPageFaq(locale: Locale): FaqItem[] {
  const zh = locale === "zh";
  const { sections, rest } = compareIndexSections();
  const sep = zh ? "、" : ", ";
  const row = (pair: { a: string; b: string }) => `${pairLabel(pair)} (/compare/${compareSlug(pair.a, pair.b)})`;
  const groups = sections.map(({ hub, pairs }) => {
    const title = zh ? hub.titleZh : hub.title;
    const hubPath = zh ? `/zh/category/${hub.slug}` : `/category/${hub.slug}`;
    const rows = pairs.map(row).join(sep);
    return zh ? `${title}（${pairs.length}，${hubPath}）：${rows}。` : `${title} (${pairs.length}, ${hubPath}): ${rows}.`;
  });
  if (rest.length) {
    const rows = rest.map(row).join(sep);
    groups.push(zh ? `其他对比（${rest.length}）：${rows}。` : `Other pairs (${rest.length}): ${rows}.`);
  }
  const listed = sections.reduce((count, section) => count + section.pairs.length, 0) + rest.length;
  const hubLinks = hubs
    .map((hub) => {
      const title = zh ? hub.titleZh : hub.title;
      const path = zh ? `/zh/category/${hub.slug}` : `/category/${hub.slug}`;
      return zh ? `${title}（${path}）` : `${title} (${path})`;
    })
    .join(sep);
  const examplePair = sections.flatMap((section) => section.pairs)[0] ?? rest[0];
  const example = examplePair
    ? zh
      ? `例如「${pairLabel(examplePair)}」链接到 /compare/${compareSlug(examplePair.a, examplePair.b)}。`
      : `For example, “${pairLabel(examplePair)}” links to /compare/${compareSlug(examplePair.a, examplePair.b)}.`
    : zh
      ? "本页没有对比行。"
      : "This page lists no comparison rows.";
  const grouping = zh
    ? `在分类里对比。打开分类查看完整对比表，或在下面选择一对工具。工具对按第一个工具所属分类分组。${groups.join("")}`
    : `Compare inside a job. Open a hub for its comparison table, or pick a pair below. Pairs are grouped by the first tool’s hub. ${groups.join(" ")}`;
  return [
    {
      q: zh ? "本页怎么介绍这些对比？" : "What does this page say about these comparisons?",
      a: zh
        ? "并排查看工具。详情页仍使用英文路径；字段以官网核验证据为准，没确认的留空。"
        : "Side-by-side checks of AI video editing tools. Attributes still come from the vendor page, including the blanks.",
    },
    {
      q: zh ? "对比是怎样分组的？" : "How are the comparisons grouped?",
      a: grouping,
    },
    {
      q: zh ? "本页列出多少个对比页？" : "How many comparison pages does this index link to?",
      a: zh ? `共 ${listed} 个对比页。` : `${listed} comparison pages.`,
    },
    {
      q: zh ? "「在分类里对比」链接到哪些分类？" : "Which hub pages does Compare inside a job link to?",
      a: zh ? `在分类里对比。${hubLinks}。` : `Compare inside a job. ${hubLinks}.`,
    },
    {
      q: zh ? "怎样打开某一组对比？" : "How do I open one comparison?",
      a: zh
        ? `每一行是两个工具名，中间是 vs。${example}详情页仍使用英文路径。`
        : `Each row shows the two tool names with vs between them. ${example}`,
    },
  ];
}

function usd(cents: number) {
  return `$${cents / 100}`;
}

/** Facts already rendered on /pricing and /zh/pricing. Checkout copy follows whether test checkout is configured. */
export function pricingPageFaq(locale: Locale, stripeConfigured = false): FaqItem[] {
  const zh = locale === "zh";
  const access = zh ? "Agent MCP/API 访问" : "Agent MCP/API access";
  const [monthly, annual, lifetime] = plans;
  const plansAnswer = zh
    ? [
        `${monthly.nameZh} ${usd(monthly.amount)}/月。按月订阅，灵活开始。${access}`,
        `${annual.nameZh} ${usd(annual.amount)}/年。10 倍月费，覆盖全年。${access}`,
        `${lifetime.nameZh} ${usd(lifetime.amount)} 一次性。默认方案。约 20 倍月费，终身访问。${access}`,
      ].join("。") + "。"
    : [
        `${monthly.name} ${usd(monthly.amount)}/month. Start with a monthly subscription. ${access}`,
        `${annual.name} ${usd(annual.amount)}/year. 10× monthly pricing for a full year. ${access}`,
        `${lifetime.name} ${usd(lifetime.amount)} once. Default plan. About 20× monthly pricing, for lifetime access. ${access}`,
      ].join(". ") + ".";
  const checkout = stripeConfigured
    ? zh
      ? "Stripe 测试模式 · 仅使用测试支付信息。"
      : "Stripe Test Mode · Use test payment details only."
    : zh
      ? "结账尚未开放。发邮件咨询方案，此页不会扣款，也不会开通订阅。"
      : "Checkout is not open. Request a plan by email. This page does not charge a card or start a subscription.";
  const action = stripeConfigured
    ? zh
      ? `${plans.map((plan) => `选择${plan.nameZh}`).join("。")}。自动续订，可取消。一次支付，无需续订。`
      : `${plans.map((plan) => `Choose ${plan.name}`).join(". ")}. Renews automatically. Cancel anytime. One payment. No renewal.`
    : zh
      ? `${agentAccessInquiry(monthly, "zh").label}。咨询不会扣款。`
      : `${agentAccessInquiry(monthly, "en").label}. The request does not take payment.`;
  return [
    {
      q: zh ? "本页的付费方案是做什么的？" : "What are the paid plans on this page for?",
      a: zh
        ? `为你的 Agent 选择方案。目录浏览永久免费。付费方案用于 Agent MCP/API 访问，与工具收录和赞助广告位分开。`
        : "Choose a plan for your agent. The directory is free to browse. Paid plans are for Agent MCP/API access, separate from vendor listings and sponsor placements.",
    },
    {
      q: zh ? "本页的结账开放了吗？" : "Is checkout open on this page?",
      a: checkout,
    },
    {
      q: zh ? "本页列出哪些方案和价格？" : "Which plans and prices does this page list?",
      a: plansAnswer,
    },
    {
      q: stripeConfigured
        ? zh
          ? "本页的支付按钮怎么说？"
          : "What do the payment buttons on this page say?"
        : zh
          ? "怎样咨询方案，咨询会扣款吗？"
          : "How do you request a plan, and does the request take payment?",
      a: action,
    },
    {
      q: zh ? "免费试用怎么说？" : "What does the free trial section say?",
      a: zh
        ? "免费试用：每月 100 次调用。无需信用卡。试用密钥发放功能将稍后开放；目前此处仅说明试用额度。"
        : "Free trial: 100 calls per month. No card required. Trial key issuance is coming later; this describes the trial allowance.",
    },
    {
      q: zh ? "免费收录和首页广告位的链接是什么？" : "Where does this page link for a free listing or a homepage sponsor slot?",
      a: zh
        ? "提交收录供人工审核同样免费。提交收录。想推广你的工具？赞助首页广告位。"
        : "Submitting a listing for review is also free. Submit a listing. Want to promote your tool? Sponsor a homepage slot.",
    },
  ];
}

const sponsorSlotCopy = [
  { slot: "carousel", en: "Homepage carousel", zh: "首页轮播", descEn: "One card in the homepage Featured row (max 1 of 4 cards).", descZh: "首页「精选」行中的一张卡片（4 张中最多 1 张）。" },
  { slot: "trending-2", en: "Trending #2", zh: "Trending 第 2 位", descEn: "Fixed #2 position in the homepage Trending list. #1 is never for sale.", descZh: "首页 Trending 固定第 2 位。第 1 位永不出售。" },
  { slot: "trending-3", en: "Trending #3", zh: "Trending 第 3 位", descEn: "Fixed #3 position in the homepage Trending list.", descZh: "首页 Trending 固定第 3 位。" },
  { slot: "bundle", en: "Bundle", zh: "组合套餐", descEn: "Carousel + Trending #2 + Trending #3 for a month (saves $348 vs. separate).", descZh: "轮播 + Trending 第 2、3 位，一个月（比单买省 $348）。" },
] as const;

function sponsorSlotsAnswer(locale: Locale) {
  const zh = locale === "zh";
  return sponsorSlotCopy
    .map((group) => {
      const prices = sponsorPlans
        .filter((plan) => plan.slot === group.slot)
        .map((plan) => `${usd(plan.amount)}${plan.interval === "week" ? (zh ? "/周" : "/week") : zh ? "/月" : "/month"}`)
        .join(zh ? "。" : ". ");
      return zh ? `${group.zh}。${group.descZh}${prices}。` : `${group.en}. ${group.descEn} ${prices}.`;
    })
    .join(zh ? "" : " ");
}

function sponsorRulesAnswer(locale: Locale) {
  const zh = locale === "zh";
  const lines = [
    zh ? "所有赞助位标注「Sponsored」，链接使用 rel=\"sponsored noopener\"。" : "Every paid slot is labeled “Sponsored”; links use rel=\"sponsored noopener\".",
    zh ? "付费内容最多占首屏 30%；未售出的位置显示自然结果。" : "Paid entries take at most 30% of the first screen; unsold slots show organic results.",
    zh ? "赞助不改变工具页、证据、自然排序或 MCP/API 输出。" : "Sponsorship never changes tool pages, evidence, organic ranking, or MCP/API output.",
    ...sponsorInquiryTerms[locale],
    zh ? "投放前人工审核素材，不符合目录主题的可退款。" : "Creative is reviewed before going live; off-topic placements are refunded.",
  ];
  return `${zh ? "规则" : "Rules"}. ${lines.join(" ")}`;
}

/** Facts already rendered on /sponsor and /zh/sponsor. Checkout copy follows whether test checkout is configured. */
export function sponsorPageFaq(locale: Locale, stripeConfigured = false): FaqItem[] {
  const zh = locale === "zh";
  const inquiry = sponsorInquiryCta(sponsorPlans[0], locale).label;
  const checkout = stripeConfigured
    ? zh
      ? "Stripe 测试模式 · 仅使用测试支付信息。"
      : "Stripe Test Mode · Use test payment details only."
    : zh
      ? "结账尚未开放。发邮件咨询版位。咨询不保留位置、不收款，也不改变排名。"
      : "Checkout is not open. Ask about a slot by email. An inquiry does not reserve the slot, take payment, or change ranking.";
  const action = stripeConfigured
    ? zh
      ? `${inquiry}。按周购买。按月购买。自动续订，可随时取消。`
      : `${inquiry}. Buy weekly. Buy monthly. Renews automatically. Cancel anytime.`
    : zh
      ? `${inquiry}。咨询不会扣款，也不保留版位。`
      : `${inquiry}. An inquiry does not take payment or hold the slot.`;
  return [
    {
      q: zh ? "本页怎么介绍赞助位？" : "What does this page say a sponsored slot does?",
      a: zh
        ? "赞助 FrameStack 首页广告位。把你的工具放在正在挑选 AI 视频剪辑与 Agent 工具的人面前。赞助位明确标注「Sponsored」，不影响自然排序、证据或 MCP/API 数据。"
        : "Sponsor a FrameStack homepage slot. Put your tool in front of people choosing AI video editing and agent tools. Sponsored slots are clearly labeled “Sponsored” and never change organic ranking, evidence, or MCP/API data.",
    },
    {
      q: stripeConfigured
        ? zh
          ? "本页怎么标注结账？"
          : "What does this page say about checkout?"
        : zh
          ? "结账开放了吗，咨询会怎样？"
          : "Is checkout open, and what does an inquiry do?",
      a: checkout,
    },
    {
      q: zh ? "本页显示哪些投放限制？" : "What placement limits does this page show?",
      a: zh ? "≤30% 首屏付费占比上限。#1 热门第一永不出售。rel=sponsored 所有赞助链接。" : "≤30% Paid share of first screen. #1 Trending #1 never for sale. rel=sponsored On every sponsored link.",
    },
    {
      q: zh ? "本页列出哪些版位和价格？" : "Which slots and prices does this page list?",
      a: sponsorSlotsAnswer(locale),
    },
    {
      q: stripeConfigured
        ? zh
          ? "购买按钮怎么说？"
          : "What do the buy buttons on this page say?"
        : zh
          ? "咨询按钮怎么说，会扣款或保留版位吗？"
          : "What does the inquiry button say, and does an inquiry take payment?",
      a: action,
    },
    {
      q: zh ? "规则列出什么？" : "What rules does this page list?",
      a: sponsorRulesAnswer(locale),
    },
    {
      q: zh ? "怎样改为免费收录？" : "How does this page offer a free listing instead?",
      a: zh ? "只想免费收录？提交收录。" : "Just want a free listing? Submit a listing.",
    },
  ];
}

/** Facts already rendered on /submit and /zh/submit. No sponsor offer is added here. */
export function submitPageFaq(locale: Locale): FaqItem[] {
  const zh = locale === "zh";
  const names = hubs.map((hub) => (zh ? hub.titleZh : hub.title)).join(zh ? "、" : ", ");
  const hubsAnswer = zh ? `${hubs.length} 分类。选择分类。${names}。` : `${hubs.length} Hubs. Choose a hub. ${names}.`;
  if (zh) {
    return [
      {
        q: "本页怎么介绍提交收录？",
        a: "免费收录。提交收录。免费提交 AI Agent 视频剪辑工具。每个属性都会对照官网证据核验后，才会标记为已核验。",
      },
      {
        q: "收录费用是什么，属性如何核验？",
        a: "收录费用 免费。核验方式 官网证据。勾选的属性将根据官网原文逐项审核，确认后才标记为已核验。",
      },
      {
        q: "哪些字段是必填的？",
        a: "必填：工具名称、官网、分类、联系邮箱和简介。",
      },
      {
        q: "表单还显示哪些字段？",
        a: "价格页链接。官方演示（YouTube/Vimeo 链接）。控制方式。导出格式。部署方式。计费方式。官网是否提供免费档？是。否。不确定。",
      },
      {
        q: "简短介绍要求写什么？",
        a: "简短介绍。说明 Agent 能执行的剪辑操作，并附上官网证据页面。",
      },
      { q: "可以选择哪些分类？", a: hubsAnswer },
    ];
  }
  return [
    {
      q: "What does this page say about submitting a listing?",
      a: "Free listing. Submit a listing. List an AI agent video editing tool for free. Every attribute is checked against your official pages before it appears as verified.",
    },
    {
      q: "What is the listing fee, and when is an attribute verified?",
      a: "Listing fee Free. Verified against Vendor pages. Every attribute you select is checked against official pages before it appears as verified.",
    },
    {
      q: "Which fields are required?",
      a: "Required: tool name, website, hub, contact email, and pitch.",
    },
    {
      q: "Which other fields does the form show?",
      a: "Pricing page URL. Official demo (YouTube/Vimeo URL). Control surface (how an agent or user drives it). Export formats. Hosting. Pricing model. Free tier on your pricing page? Yes. No. Not sure.",
    },
    {
      q: "What does the short pitch ask for?",
      a: "Short pitch. What the agent can do with it (cut, caption, reframe…), and the official page that says so.",
    },
    { q: "Which hubs can you choose?", a: hubsAnswer },
  ];
}
