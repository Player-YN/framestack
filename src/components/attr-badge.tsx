import { vl } from "@/lib/labels";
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

/** Value chip, color-coded by information type. A green ✓ marks a value backed by an official-page snippet (shown as tooltip). */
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
  /** Tick without the snippet tooltip (compact client payloads carry flags only). */
  verified?: boolean;
  kind?: InfoKind;
  raw?: boolean;
}) {
  return (
    <span
      title={evidence ? `${locale === "zh" ? "官网证据" : "Official page"}: “…${evidence}…”` : verified ? (locale === "zh" ? "官网有原文证据，详见工具页" : "Quoted on the vendor's page; see the tool page") : undefined}
      className={cn("chip", `chip-${kind}`)}
    >
      {evidence || verified ? (
        <span aria-label={locale === "zh" ? "已核验" : "verified"} className="tick">
          ✓
        </span>
      ) : null}
      {raw ? value : vl(value, locale)}
    </span>
  );
}

export function NotVerified({ locale }: { locale: Locale }) {
  return <span className="chip chip-unverified">{locale === "zh" ? "未核验" : "Not verified"}</span>;
}

export function KindDot({ kind }: { kind: InfoKind }) {
  const color: Record<InfoKind, string> = {
    control: "bg-info-control",
    export: "bg-info-export",
    autonomy: "bg-info-autonomy",
    price: "bg-info-price",
    ops: "bg-info-ops",
    cat: "bg-[hsl(34_16%_55%)]",
  };
  return <span aria-hidden className={cn("inline-block size-2 rounded-full", color[kind])} />;
}

export function Legend({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const items: Array<[InfoKind | "verified", string]> = [
    ["control", zh ? "控制方式" : "Control surface"],
    ["autonomy", zh ? "自主程度" : "Autonomy"],
    ["export", zh ? "导出格式" : "Exports"],
    ["price", zh ? "价格/免费档" : "Pricing / free"],
    ["ops", zh ? "剪辑能力" : "Edit ops"],
    ["verified", zh ? "✓ 官网核验" : "✓ verified on official page"],
  ];
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
      {items.map(([k, label]) => (
        <li key={k} className="flex items-center gap-1.5">
          {k === "verified" ? <span className="text-info-verified">●</span> : <KindDot kind={k} />}
          {label}
        </li>
      ))}
    </ul>
  );
}
