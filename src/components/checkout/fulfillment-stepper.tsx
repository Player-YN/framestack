"use client";

import { Check, Globe2, Loader2, ShieldCheck, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { EASE_BAY_OUT, SPRING_TACTILE } from "@/lib/motion-tokens";
import { cn } from "@/lib/utils";

export type FulfillmentStage = 1 | 2 | 3 | 4;

const STEPS = [
  {
    step: 1 as FulfillmentStage,
    label: "Verified",
    labelZh: "已核验",
    desc: "Payment & official URL checked",
    descZh: "付款与官网链接已确认",
    icon: ShieldCheck,
  },
  {
    step: 2 as FulfillmentStage,
    label: "Enriched",
    labelZh: "资料增强",
    desc: "Bilingual card & MCP/GEO facts",
    descZh: "生成双语档案与 GEO 字段",
    icon: Sparkles,
  },
  {
    step: 3 as FulfillmentStage,
    label: "Deployed",
    labelZh: "云端部署",
    desc: "IndexNow & badge endpoint wired",
    descZh: "推送 IndexNow 与徽章端点",
    icon: Globe2,
  },
  {
    step: 4 as FulfillmentStage,
    label: "Live!",
    labelZh: "已上线！",
    desc: "Public listing & email receipt sent",
    descZh: "公开页可访问并发送回执",
    icon: Check,
  },
] as const;

export function fulfillmentStageFromStatus(status?: string | null): FulfillmentStage {
  switch ((status ?? "").toLowerCase()) {
    case "delivered":
    case "live":
    case "complete":
      return 4;
    case "processing":
    case "deploying":
      return 3;
    case "queued":
      return 2;
    default:
      return 1;
  }
}

/**
 * Animated 4-step daylight archival fulfillment stepper:
 * Verified -> Enriched -> Deployed -> Live!
 */
export function FulfillmentStepper({
  activeStep = 2,
  zh = false,
  className,
}: {
  activeStep?: FulfillmentStage;
  zh?: boolean;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const progressRatio = (Math.max(1, Math.min(4, activeStep)) - 1) / 3;

  return (
    <div
      role="region"
      aria-label={zh ? "订单履约进度" : "Order fulfillment progress"}
      className={cn(
        "rounded-2xl border border-[#0F1115]/10 bg-white p-5 shadow-[0_1px_2px_rgba(15,17,21,0.03),0_12px_32px_-20px_rgba(15,17,21,0.14)]",
        className,
      )}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8F5E00]">
          {zh ? "自动化履约进度 · <5 分钟 SLA" : "Automated Fulfillment · <5 Min SLA"}
        </p>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0F8B5F]/25 bg-[#E9F6F0] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#0F8B5F]">
          <span
            aria-hidden
            className={cn("size-1.5 rounded-full bg-[#0F8B5F]", activeStep < 4 && "animate-pulse")}
          />
          {activeStep === 4
            ? zh
              ? "全部完成"
              : "Complete"
            : zh
              ? `步骤 ${activeStep} / 4 进行中`
              : `Step ${activeStep} of 4`}
        </span>
      </div>

      {/* Progress rail (desktop) */}
      <div className="relative">
        <div
          aria-hidden
          className="absolute inset-x-6 top-[19px] hidden h-[2px] bg-[#ECE8DF] sm:block"
        />
        <motion.div
          aria-hidden
          className="absolute start-6 top-[19px] hidden h-[2px] origin-left bg-[#0F8B5F] sm:block"
          style={{ width: "calc(100% - 3rem)" }}
          initial={reduced ? { scaleX: progressRatio } : { scaleX: 0 }}
          animate={{ scaleX: progressRatio }}
          transition={{ duration: 0.65, ease: EASE_BAY_OUT }}
        />

        <ol className="relative z-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {STEPS.map((item) => {
            const done = item.step < activeStep || (activeStep === 4 && item.step === 4);
            const current = item.step === activeStep && activeStep < 4;
            const Icon = item.icon;
            return (
              <li key={item.step} className="flex flex-col items-start gap-2 sm:items-center sm:text-center">
                <motion.span
                  initial={reduced ? false : { scale: 0.85, opacity: 0.7 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={SPRING_TACTILE}
                  className={cn(
                    "grid size-10 place-items-center rounded-full border-2 transition-colors",
                    done
                      ? "border-[#0F8B5F] bg-[#0F8B5F] text-white shadow-[0_6px_16px_-8px_rgba(15,139,95,0.65)]"
                      : current
                        ? "border-[#FF3D1F] bg-[#FFF1EE] text-[#FF3D1F] shadow-[0_0_0_4px_rgba(255,61,31,0.12)]"
                        : "border-[#0F1115]/12 bg-[#F8F6F1] text-[#6B717E]",
                  )}
                >
                  {done ? (
                    <Check className="size-4 stroke-[2.5]" aria-hidden />
                  ) : current ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden />
                  ) : (
                    <Icon className="size-4" aria-hidden />
                  )}
                </motion.span>
                <div className="space-y-0.5">
                  <p
                    className={cn(
                      "text-[14px] font-semibold leading-tight",
                      done || current ? "text-[#0F1115]" : "text-[#6B717E]",
                    )}
                  >
                    {zh ? item.labelZh : item.label}
                  </p>
                  <p className="text-[12px] leading-snug text-[#4A4F5A]">
                    {zh ? item.descZh : item.desc}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
