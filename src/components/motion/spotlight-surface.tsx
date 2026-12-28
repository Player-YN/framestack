"use client";

import { useCallback, useEffect, useRef, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type SpotlightTone = "amber" | "emerald" | "teal" | "neutral";

const TONE_RGB: Record<SpotlightTone, string> = {
  amber: "229 161 62",
  emerald: "52 211 153",
  teal: "92 194 182",
  neutral: "242 244 247",
};

interface SpotlightSurfaceProps extends HTMLAttributes<HTMLDivElement> {
  tone?: SpotlightTone;
  children: ReactNode;
}

/**
 * Lightweight rAF-throttled `--mx`/`--my` hairline spotlight wrapper.
 * Renders a razor 1px masked border sheen + faint surface wash strictly on
 * pointer-fine hover devices. Zero SVG noise filters, zero layout thrash.
 */
export function SpotlightSurface({
  tone = "amber",
  className,
  style,
  onPointerMove,
  onPointerLeave,
  children,
  ...rest
}: SpotlightSurfaceProps) {
  const ref = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const coordsRef = useRef<{ x: number; y: number } | null>(null);
  const finePointerRef = useRef<boolean>(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    finePointerRef.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      finePointerRef.current = e.matches;
    };
    mq.addEventListener("change", onChange);
    return () => {
      mq.removeEventListener("change", onChange);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const flush = useCallback(() => {
    rafRef.current = null;
    const el = ref.current;
    const coords = coordsRef.current;
    if (!el || !coords) return;
    el.style.setProperty("--mx", `${coords.x}px`);
    el.style.setProperty("--my", `${coords.y}px`);
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      onPointerMove?.(e);
      if (!finePointerRef.current) return;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      coordsRef.current = {
        x: Math.round(e.clientX - rect.left),
        y: Math.round(e.clientY - rect.top),
      };
      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(flush);
      }
    },
    [flush, onPointerMove],
  );

  const handlePointerLeave = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      onPointerLeave?.(e);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    },
    [onPointerLeave],
  );

  const mergedStyle = {
    "--spot-color": TONE_RGB[tone],
    ...style,
  } as CSSProperties;

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={mergedStyle}
      className={cn("fs-spotlight-card", className)}
      {...rest}
    >
      {children}
    </div>
  );
}
