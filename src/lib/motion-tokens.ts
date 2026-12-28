/**
 * FrameStack v3 — 60fps GPU-only Motion Physics Tokens.
 * Shared across `motion/react` components and CSS animation timing.
 *
 * Strict Allowlist: transform (translate3d/scale/rotate), opacity, clip-path, SVG pathLength.
 */

export const EASE_BAY_OUT = [0.22, 1, 0.36, 1] as const;
export const EASE_SHUTTER = [0.32, 0.72, 0, 1] as const;

export const SPRING_TACTILE = {
  type: "spring" as const,
  stiffness: 420,
  damping: 32,
  mass: 0.8,
};

export const SPRING_WEIGHTY = {
  type: "spring" as const,
  stiffness: 180,
  damping: 24,
  mass: 1,
};

export const SPRING_GENTLE = {
  type: "spring" as const,
  stiffness: 120,
  damping: 20,
};

export const DUR_MICRO = 0.16;
export const DUR_PANEL = 0.26;
export const DUR_CINEMA = 0.55;
export const DUR_KEN_BURNS = 6.4;

export const VIEWPORT_ONCE = {
  once: true,
  amount: "some" as const,
};
