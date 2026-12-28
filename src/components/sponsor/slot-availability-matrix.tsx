import { ArrowUpRight, MonitorPlay, Radio } from "lucide-react";
import Link from "next/link";
import { buildCheckoutHref } from "@/lib/offer-matrix";
import type { SlotAvailabilityInfo } from "@/lib/sponsors";
import { cn } from "@/lib/utils";

export interface HubSlotItem {
  slug: string;
  label: string;
  available: boolean;
  nextOpen?: string;
}

/**
 * Real live inventory visualizer:
 * - 2 Featured TV Hero Banner slots
 * - 1 Global Top Announcement Ribbon slot
 * - 11 clickable Category Hub dots routing straight to `/checkout?plan=category-sponsor-30d&hub=<slug>`
 */
export function SlotAvailabilityMatrix({
  prefix,
  zh = false,
  featured,
  ribbon,
  hubSlots,
  toolName,
  websiteUrl,
  className,
}: {
  prefix: string;
  zh?: boolean;
  featured: SlotAvailabilityInfo;
  ribbon: SlotAvailabilityInfo;
  hubSlots: readonly HubSlotItem[];
  toolName?: string;
  websiteUrl?: string;
  className?: string;
}) {
  const openFeatured = Math.max(0, featured.capacity - featured.bookedCount);
  const openHubs = hubSlots.filter((h) => h.available).length;

  return (
    <section
      aria-labelledby="slot-matrix-heading"
      className={cn(
        "min-w-0 max-w-full overflow-hidden rounded-3xl border border-[#0F1115]/10 bg-white p-6 shadow-[0_12px_32px_-20px_rgba(15,17,21,0.12)] sm:p-7",
        className,
      )}
    >
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#0F1115]/[0.08] pb-4">
        <div className="space-y-1">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#B97A00]">
            {zh ? "实时席位库存 · 绝无虚假紧迫感" : "Live Capped Inventory · Zero Fake Scarcity"}
          </p>
          <h2 id="slot-matrix-heading" className="font-display text-2xl font-bold tracking-tight text-[#0F1115]">
            {zh ? "真实稀缺上限，点击任意空闲席位即可锁定" : "Click any open slot to lock it at /checkout"}
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0F8B5F]/25 bg-[#E9F6F0] px-3 py-1 font-mono text-[11px] font-semibold text-[#0F8B5F]">
          <span className="size-2 rounded-full bg-[#0F8B5F]" aria-hidden />
          {zh
            ? `${openFeatured}/${featured.capacity} 轮播 · ${openHubs}/${hubSlots.length} 分类空闲`
            : `${openFeatured}/${featured.capacity} Hero · ${openHubs}/${hubSlots.length} Hubs Open`}
        </span>
      </div>

      {/* Sitewide high-impact slots */}
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <Link
          href={buildCheckoutHref(prefix, {
            plan: "featured-sponsor-30d",
            name: toolName,
            url: websiteUrl,
          })}
          className="group flex items-center justify-between gap-4 rounded-2xl border border-[rgba(185,122,0,0.28)] bg-[#FDF8EC] p-4 transition-all hover:border-[#B97A00] hover:shadow-[0_12px_24px_-16px_rgba(185,122,0,0.45)]"
        >
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-[#B97A00] shadow-xs">
              <MonitorPlay className="size-5" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="text-[14px] font-semibold text-[#0F1115]">
                {zh ? "首页电视级巨幅轮播" : "Homepage TV Hero Banner"}
              </p>
              <p className="font-mono text-[12px] text-[#4A4F5A]">
                {zh ? "全站限 2 席 · $199 / 30 天" : "Max 2 sitewide · $199 / 30d"}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <div className="flex items-center gap-1.5" aria-label={`${openFeatured} of 2 open`}>
              {[0, 1].map((idx) => {
                const isOpen = idx >= featured.bookedCount;
                return (
                  <span
                    key={idx}
                    title={isOpen ? (zh ? "空闲" : "Open") : zh ? "已占用" : "Booked"}
                    className={cn(
                      "inline-flex size-3.5 rounded-full border",
                      isOpen
                        ? "border-[#0F8B5F] bg-[#0F8B5F]"
                        : "border-[#0F1115]/20 bg-[#ECE8DF]",
                    )}
                  />
                );
              })}
            </div>
            <ArrowUpRight className="size-4 text-[#B97A00] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
          </div>
        </Link>

        <Link
          href={buildCheckoutHref(prefix, {
            plan: "launch-surge-bundle",
            name: toolName,
            url: websiteUrl,
          })}
          className="group flex items-center justify-between gap-4 rounded-2xl border border-[#0F1115]/10 bg-[#F8F6F1] p-4 transition-all hover:border-[#0F1115]/30 hover:bg-white"
        >
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-[#FF3D1F] shadow-xs">
              <Radio className="size-5" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="text-[14px] font-semibold text-[#0F1115]">
                {zh ? "全站顶部公告栏（随 $299 全案）" : "Global Top Ribbon (in $299 Surge)"}
              </p>
              <p className="font-mono text-[12px] text-[#4A4F5A]">
                {ribbon.available
                  ? zh
                    ? "限 1 席 · 当前空闲（7 天）"
                    : "1 exclusive · Open now (7d)"
                  : zh
                    ? `下次开放：${ribbon.nextOpen}`
                    : `Next open: ${ribbon.nextOpen}`}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span
              className={cn(
                "size-3.5 rounded-full border",
                ribbon.available ? "border-[#0F8B5F] bg-[#0F8B5F]" : "border-[#0F1115]/20 bg-[#ECE8DF]",
              )}
            />
            <ArrowUpRight className="size-4 text-[#0F1115] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
          </div>
        </Link>
      </div>

      {/* 11 Category Hub Dots */}
      <div className="mt-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[14px] font-semibold text-[#0F1115]">
            {zh
              ? `${hubSlots.length} 个垂直分类独占席位（$89 / 30 天 · 每类仅 1 席）`
              : `${hubSlots.length} Exclusive Category Hub Slots ($89 / 30d · 1 per hub)`}
          </p>
          <span className="inline-flex items-center gap-3 font-mono text-[11px] text-[#4A4F5A]">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-[#0F8B5F]" aria-hidden />
              {zh ? "空闲可订" : "Open"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-[#D5D0C4]" aria-hidden />
              {zh ? "已预订" : "Booked"}
            </span>
          </span>
        </div>

        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {hubSlots.map((hub) => (
            <Link
              key={hub.slug}
              href={buildCheckoutHref(prefix, {
                plan: "category-sponsor-30d",
                hub: hub.slug,
                name: toolName,
                url: websiteUrl,
              })}
              className={cn(
                "group flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-[13.5px] font-medium transition-all",
                hub.available
                  ? "border-[#0F1115]/10 bg-white text-[#0F1115] hover:border-[#0F8B5F] hover:bg-[#E9F6F0]/55"
                  : "border-[#0F1115]/8 bg-[#F8F6F1] text-[#6B717E] hover:border-[#0F1115]/20",
              )}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <span
                  aria-hidden
                  className={cn(
                    "size-2.5 shrink-0 rounded-full",
                    hub.available ? "bg-[#0F8B5F]" : "bg-[#D5D0C4]",
                  )}
                />
                <span className="truncate">{hub.label}</span>
              </span>
              <span className="shrink-0 font-mono text-[11px] font-semibold text-[#0F8B5F] group-hover:underline">
                {hub.available ? (zh ? "锁定 →" : "Lock →") : hub.nextOpen ?? (zh ? "排期" : "Booked")}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
