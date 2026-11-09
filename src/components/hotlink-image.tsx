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
  className,
  fallback,
}: {
  src: string;
  alt?: string;
  width: number;
  height: number;
  eager?: boolean;
  className?: string;
  fallback: React.ReactNode;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) return fallback;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={eager ? "auto" : "low"}
      referrerPolicy="no-referrer"
      draggable={false}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
