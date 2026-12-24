import { fl, uiText, vl } from "@/lib/labels";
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
  if (freeTier === true) {
    if (locale === "zh") return { verified: true, label: "有免费档" };
    if (locale === "en") return { verified: true, label: "Free tier" };
    return { verified: true, label: fl("freeTier", locale) };
  }
  if (locale === "zh") return { verified: false, label: "免费档未核验" };
  if (locale === "en") return { verified: false, label: "Free tier not verified" };
  return { verified: false, label: `${fl("freeTier", locale)}: ${uiText("notVerified", locale)}` };
}

export function cardOpenSourceLabel(tool: { openSource: boolean; license: string | null }): string | null {
  return tool.openSource ? tool.license ?? "OSS" : null;
}
