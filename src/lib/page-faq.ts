import { cardAutonomyValue, cardControlValues, cardExportValues, cardFreeTierCopy, cardOpenSourceLabel, type CardFactTool } from "@/lib/card-facts";
import { fl, ui, vl } from "@/lib/labels";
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
