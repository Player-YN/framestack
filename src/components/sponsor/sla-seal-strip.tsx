import { Lock, RefreshCcw, ShieldCheck, Zap } from "lucide-react";
import { GUARANTEE_PILLARS } from "@/lib/offer-matrix";
import { cn } from "@/lib/utils";

const ICONS = {
  refund: RefreshCcw,
  "one-time": Lock,
  sla: Zap,
  firewall: ShieldCheck,
} as const;

/**
 * 4-icon daylight archival risk-reversal & SLA trust seal strip.
 */
export function SlaSealStrip({
  zh = false,
  compact = false,
  className,
}: {
  zh?: boolean;
  compact?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[rgba(185,122,0,0.28)] bg-[#FDF8EC] p-4 shadow-[0_1px_2px_rgba(185,122,0,0.06),0_12px_28px_-20px_rgba(185,122,0,0.24)] sm:p-5",
        className,
      )}
    >
      <div
        className={cn(
          "grid gap-4",
          compact ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
        )}
      >
        {GUARANTEE_PILLARS.map((pillar) => {
          const Icon = ICONS[pillar.id];
          return (
            <div key={pillar.id} className="flex items-start gap-3">
              <span
                aria-hidden
                className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl border border-[rgba(185,122,0,0.28)] bg-white text-[#B97A00] shadow-[0_2px_6px_-3px_rgba(185,122,0,0.22)]"
              >
                <Icon className="size-4" />
              </span>
              <div className="min-w-0 space-y-0.5">
                <p className="text-[14px] font-semibold leading-snug text-[#0F1115]">
                  {zh ? pillar.titleZh : pillar.title}
                </p>
                <p className="text-[12.5px] leading-snug text-[#4A4F5A]">
                  {zh ? pillar.detailZh : pillar.detail}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
