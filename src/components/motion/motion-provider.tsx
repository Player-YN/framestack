"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { EASE_BAY_OUT } from "@/lib/motion-tokens";

/**
 * Global reduced-motion boundary for FrameStack v3.
 * Ensures every `motion/react` primitive honors OS prefers-reduced-motion automatically.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ ease: EASE_BAY_OUT, duration: 0.24 }}>
      {children}
    </MotionConfig>
  );
}
