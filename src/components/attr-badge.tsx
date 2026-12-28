import { fl, uiText, vl } from "@/lib/labels";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

export type InfoKind = "control" | "export" | "autonomy" | "price" | "ops" | "cat";

export const fieldKind: Record<string, InfoKind> = {
  controlSurface: "control",
  exports: "export",
  autonomy: "autonomy",
  pricingModel: "price",
  apiPricing: "price",
  freeTier: "price",
  editOps: "ops",
  inputs: "ops",
  hosting: "cat",
  categories: "cat",
};

/**
 * Explicit static class map so Tailwind v4 Oxide NEVER tree-shakes semantic chip colors.
 * Pure Warm Daylight Archival Gallery light-mode pill tints.
 */
const CHIP_VARIANT_CLASSES: Record<InfoKind, string> = {
  control: "bg-[#EEF2FF] text-[#1E4DFF] border-[#1E4DFF]/20",
  autonomy: "bg-[#EBF7F5] text-[#0C6E63] border-[#0C6E63]/20",
  export: "bg-[#FFF1EE] text-[#C82C13] border-[#FF3D1F]/20",
  price: "bg-[#E9F6F0] text-[#0F8B5F] border-[#0F8B5F]/20",
  ops: "bg-[#F3F1EC] text-[#4A4F5A] border-[#0F1115]/10",
  cat: "bg-[#FDF8EC] text-[#8F5E00] border-[#B97A00]/22",
};

const DOT_VARIANT_CLASSES: Record<InfoKind, string> = {
  control: "bg-[#1E4DFF]",
  autonomy: "bg-[#0C6E63]",
  export: "bg-[#FF3D1F]",
  price: "bg-[#0F8B5F]",
  ops: "bg-[#6B717E]",
  cat: "bg-[#B97A00]",
};

const CHIP_BASE_CLASS =
  "inline-flex items-center gap-1.5 rounded-md border px-1.5 py-0.5 font-mono text-[11px] font-medium leading-4 tabular-nums transition-[background-color,border-color,color] duration-150";

/** Value chip, color-coded by information type. A green ✓ marks a value backed by an official-page snippet. */
export function AttrBadge({
  value,
  locale,
  evidence,
  kind = "ops",
  raw = false,
  verified = false,
}: {
  value: string;
  locale: Locale;
  evidence?: string;
  verified?: boolean;
  kind?: InfoKind;
  raw?: boolean;
}) {
  const verifiedLabel = uiText("verified", locale);
  const hasVerified = Boolean(evidence || verified);
  const zh = locale === "zh" || locale === "zh-Hant";
  return (
    <span
      title={
        evidence
          ? `${zh ? "官网证据" : "Official page"}: “…${evidence}…”`
          : verified
            ? zh
              ? "官网有原文证据，详见工具页"
              : "Quoted on the vendor's page; see the tool page"
            : undefined
      }
      className={cn(CHIP_BASE_CLASS, CHIP_VARIANT_CLASSES[kind])}
    >
      {hasVerified ? (
        <span aria-label={verifiedLabel} className="text-[10px] font-bold leading-none text-[#0F8B5F]">
          ✓
        </span>
      ) : (
        <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full opacity-75", DOT_VARIANT_CLASSES[kind])} />
      )}
      <span>{raw ? value : vl(value, locale)}</span>
    </span>
  );
}

export function NotVerified({ locale }: { locale: Locale }) {
  return (
    <span
      className={cn(
        CHIP_BASE_CLASS,
        "border-dashed border-[#0F1115]/16 bg-transparent text-[#6B717E]",
      )}
    >
      {uiText("notVerified", locale)}
    </span>
  );
}

export function KindDot({ kind }: { kind: InfoKind }) {
  return <span aria-hidden className={cn("inline-block size-2 shrink-0 rounded-full", DOT_VARIANT_CLASSES[kind])} />;
}

export function Legend({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const items: Array<[InfoKind | "verified", string]> = [
    ["control", fl("controlSurface", locale)],
    ["autonomy", fl("autonomy", locale)],
    ["export", zh ? "导出格式" : locale === "en" ? "Exports" : fl("exports", locale)],
    ["price", zh ? "价格/免费档" : locale === "en" ? "Pricing / free" : `${fl("pricingModel", locale)} / ${fl("freeTier", locale)}`],
    ["ops", fl("editOps", locale)],
    ["verified", zh ? "✓ 官网核验" : locale === "en" ? "✓ verified on official page" : `✓ ${uiText("verified", locale)}`],
  ];
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-[11px] text-[#6B717E]">
      {items.map(([k, label]) => (
        <li key={k} className="flex items-center gap-1.5">
          {k === "verified" ? <span className="font-bold text-[#0F8B5F]">●</span> : <KindDot kind={k} />}
          <span>{label}</span>
        </li>
      ))}
    </ul>
  );
}
