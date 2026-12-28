"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Vendor and YouTube thumbnails are hotlinked and sometimes 404.
 * Shows a warm-linen shimmer skeleton while loading (`opacity-0 -> opacity-100`),
 * and cleanly renders `fallback` (e.g. StudioPoster or monogram) when `src` is empty or fails.
 */
export function HotlinkImage({
  src,
  alt = "",
  width,
  height,
  eager = false,
  priority,
  showSkeleton = true,
  className,
  fallback,
}: {
  src?: string | null;
  alt?: string;
  width: number;
  height: number;
  eager?: boolean;
  priority?: "high" | "low";
  showSkeleton?: boolean;
  className?: string;
  fallback: React.ReactNode;
}) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setFailed(false);
    setLoaded(false);
    const el = imgRef.current;
    if (el && el.complete) {
      if (el.naturalWidth > 0) setLoaded(true);
      else setFailed(true);
    }
  }, [src]);

  if (!src || failed) return <>{fallback}</>;

  const loadEager = priority === "high" || eager;
  const fetchPriority = priority === "high" ? "high" : priority === "low" ? "low" : undefined;

  return (
    <>
      {showSkeleton && !loaded ? (
        <span aria-hidden className="fs-shimmer pointer-events-none absolute inset-0" />
      ) : null}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={loadEager ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={fetchPriority}
        referrerPolicy="no-referrer"
        draggable={false}
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={cn(
          "transition-opacity duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
          loaded ? "opacity-100" : "opacity-0",
          className,
        )}
      />
    </>
  );
}

const PAD_SIZE_MAP = {
  22: { box: "size-[22px] rounded-[6px] p-[2px]", imgPx: 18, text: "text-[9px]" },
  32: { box: "size-8 rounded-[9px] p-1", imgPx: 24, text: "text-[10px]" },
  36: { box: "size-9 rounded-[10px] p-1.5", imgPx: 24, text: "text-[11px]" },
  48: { box: "size-12 rounded-xl p-2", imgPx: 32, text: "text-sm" },
  56: { box: "size-14 rounded-2xl p-2.5", imgPx: 36, text: "text-base" },
  74: { box: "size-[74px] rounded-[20px] p-2.5", imgPx: 54, text: "text-xl" },
} as const;

const MONOGRAM_TONES = [
  "bg-[#EEF2FF] text-[#1E4DFF]",
  "bg-[#E9F6F0] text-[#0F8B5F]",
  "bg-[#FFF1EE] text-[#C82C13]",
  "bg-[#FDF8EC] text-[#8F5E00]",
  "bg-[#EBF7F5] text-[#0C6E63]",
  "bg-[#F3F0FA] text-[#5B41B8]",
] as const;

function hashName(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function toolFaviconUrl(host: string, size = 64): string {
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=${size}`;
}

/**
 * Luminous warm-white logo pad with subtle hairline border (`border-[#0F1115]/10`).
 * Falls back gracefully to a tinted editorial monogram when a favicon fails to load.
 */
export function ToolLogoPad({
  host,
  name,
  src,
  size = 36,
  className,
}: {
  host?: string;
  name: string;
  src?: string | null;
  size?: 22 | 32 | 36 | 48 | 56 | 74;
  className?: string;
}) {
  const spec = PAD_SIZE_MAP[size];
  const resolvedSrc = src ?? (host ? toolFaviconUrl(host, size >= 48 ? 128 : 64) : undefined);
  const initials =
    name
      .trim()
      .split(/[\s\-_./]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase() || name.slice(0, 2).toUpperCase();
  const monoTone = MONOGRAM_TONES[hashName(host || name) % MONOGRAM_TONES.length];

  return (
    <div
      className={cn(
        "relative grid shrink-0 place-items-center overflow-hidden border border-[#0F1115]/10 bg-white shadow-[0_2px_8px_-4px_rgba(15,17,21,0.14)]",
        spec.box,
        className,
      )}
    >
      {/* Persistent tinted monogram underneath prevents blank white squares during slow favicon fetch */}
      <span
        aria-hidden
        className={cn(
          "grid size-full place-items-center rounded-[inherit] font-display font-bold leading-none tracking-tight",
          monoTone,
          spec.text,
        )}
      >
        {initials}
      </span>
      {resolvedSrc ? (
        <span className="absolute inset-0 grid place-items-center p-[inherit]">
          <HotlinkImage
            src={resolvedSrc}
            alt=""
            width={spec.imgPx}
            height={spec.imgPx}
            showSkeleton={false}
            className="size-full rounded-[4px] bg-white object-contain"
            fallback={null}
          />
        </span>
      ) : null}
    </div>
  );
}
