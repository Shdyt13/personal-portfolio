import type { Transition, Variants } from "motion/react";

/**
 * Curated Motion Standard for Editorial Teknis + Neumorphism Portfolio.
 * Aligned with the UI/UX Animation Standard:
 * - Ease-Out exponential curve (no linear)
 * - 200-300ms interaction duration, faster exit (160ms)
 * - 35-45ms stagger for ordered lists
 * - Tactile spring for toggles/controls & 0.96 press scale
 * - GPU-only transforms (transform, opacity)
 */

export const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const MOTION_DURATION = {
  exit: 0.16,
  fast: 0.2,
  base: 0.25,
  slow: 0.3,
} as const;

export const MOTION_SPRING = {
  tactile: {
    type: "spring" as const,
    stiffness: 420,
    damping: 30,
    mass: 0.8,
  },
  toggle: {
    type: "spring" as const,
    stiffness: 520,
    damping: 34,
  },
} satisfies Record<string, Transition>;

export const MOTION_PRESS = {
  scale: 0.96,
  transition: MOTION_SPRING.tactile,
} as const;

export const STAGGER_CONTAINER: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.04, // 40ms stagger (30-50ms standard)
      delayChildren: 0.03,
    },
  },
};

export const STAGGER_ITEM: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATION.base,
      ease: EASE_OUT_EXPO,
    },
  },
  exit: {
    opacity: 0,
    y: -6,
    transition: {
      duration: MOTION_DURATION.exit,
      ease: EASE_OUT_EXPO,
    },
  },
};

export const SCROLL_REVEAL_VIEWPORT = {
  once: true,
  amount: 0.2,
} as const;
