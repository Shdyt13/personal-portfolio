import type { ReactNode } from "react";
import { motion } from "motion/react";
import { EASE_OUT_EXPO, MOTION_DURATION, MOTION_PRESS } from "../lib/motion";

interface NeumorphicCardProps {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
  inset?: boolean;
  onClick?: () => void;
}

export function NeumorphicCard({
  children,
  className = "",
  interactive = false,
  inset = false,
  onClick,
}: NeumorphicCardProps) {
  const baseClass = inset
    ? "neu-card-inset"
    : interactive
      ? "neu-card neu-card-interactive"
      : "neu-card";

  return (
    <motion.div
      layout
      onClick={onClick}
      whileTap={interactive ? MOTION_PRESS : undefined}
      transition={{ duration: MOTION_DURATION.base, ease: EASE_OUT_EXPO }}
      className={`${baseClass} ${className}`.trim()}
    >
      {children}
    </motion.div>
  );
}
