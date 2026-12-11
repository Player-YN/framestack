"use client";

import { useState } from "react";

/**
 * Vendor and YouTube thumbnails are hotlinked and sometimes 404.
 * A failed load falls back to the monogram instead of a broken image icon.
 */
export function HotlinkImage({
  src,
  alt = "",
  width,
  height,
  eager = false,
  priority,
  className,
  fallback,
}: {
  src: string;
  alt?: string;
  width: number;
  height: number;
  eager?: boolean;
  priority?: "high" | "low";
  className?: string;
  fallback: React.ReactNode;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) return fallback;
  const loadEager = priority === "high" || eager;
  const fetchPriority = priority === "high" ? "high" : priority === "low" ? "low" : undefined;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={loadEager ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={fetchPriority}
      referrerPolicy="no-referrer"
      draggable={false}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
