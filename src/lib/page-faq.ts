import { cardAutonomyValue, cardControlValues, cardExportValues, cardFreeTierCopy, cardOpenSourceLabel, type CardFactTool } from "@/lib/card-facts";
import { fl, vl } from "@/lib/labels";
import type { Tool } from "@/lib/types";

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
