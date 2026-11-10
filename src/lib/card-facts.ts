import { vl } from "@/lib/labels";
import type { Locale } from "@/lib/types";

/** Facts a directory card actually renders. Shared with alternatives FAQs so answers cannot drift from the card. */
export interface CardFactTool {
  name: string;
  controlSurface: string[];
  autonomy: string | null;
  exports: string[];
  freeTier: boolean | null;
  openSource: boolean;
  license: string | null;
  ev: readonly string[];
}

export interface CardValue {
  value: string;
  label: string;
  verified: boolean;
}

export function cardControlValues(tool: CardFactTool, locale: Locale = "en"): CardValue[] {
  return tool.controlSurface.slice(0, 4).map((value) => ({
    value,
    label: vl(value, locale),
    verified: tool.ev.includes(`controlSurface:${value}`),
  }));
}

export function cardAutonomyValue(tool: CardFactTool, locale: Locale = "en"): CardValue | null {
  if (!tool.autonomy) return null;
  return {
    value: tool.autonomy,
    label: vl(tool.autonomy, locale),
    verified: tool.ev.includes("autonomy"),
  };
}

export function cardExportValues(tool: CardFactTool, locale: Locale = "en"): CardValue[] {
  return tool.exports
    .filter((value) => value !== "mp4")
    .slice(0, 4)
    .map((value) => ({
      value,
      label: vl(value, locale),
      verified: tool.ev.includes(`exports:${value}`),
    }));
}

export function cardFreeTierCopy(locale: Locale, freeTier: boolean | null): { verified: boolean; label: string } {
  if (freeTier === true) return { verified: true, label: locale === "zh" ? "有免费档" : "Free tier" };
  return { verified: false, label: locale === "zh" ? "免费档未核验" : "Free tier not verified" };
}

export function cardOpenSourceLabel(tool: { openSource: boolean; license: string | null }): string | null {
  return tool.openSource ? tool.license ?? "OSS" : null;
}
