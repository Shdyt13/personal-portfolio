import type { ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Loader2, AlertCircle } from "lucide-react";
import { EASE_OUT_EXPO, MOTION_DURATION, MOTION_PRESS } from "../lib/motion";

export type MorphStatus = "idle" | "loading" | "success" | "error";

interface MorphButtonProps {
  status: MorphStatus;
  idleLabel: string;
  loadingLabel?: string;
  successLabel?: string;
  errorLabel?: string;
  icon?: ReactNode;
  variant?: "primary" | "neutral" | "danger";
  type?: "button" | "submit";
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
}

export function MorphButton({
  status,
  idleLabel,
  loadingLabel = "Menyimpan...",
  successLabel = "Tersimpan",
  errorLabel = "Gagal",
  icon,
  variant = "primary",
  type = "button",
  disabled = false,
  onClick,
  className = "",
}: MorphButtonProps) {
  const isDisabled = disabled || status === "loading";

  const toneClass =
    variant === "primary"
      ? "text-(--accent) font-semibold"
      : variant === "danger"
        ? "text-(--status-closed) font-medium"
        : "text-(--text-primary) font-medium";

  return (
    <motion.button
      type={type}
      disabled={isDisabled}
      onClick={onClick}
      whileTap={!isDisabled ? MOTION_PRESS : undefined}
      className={`neu-button inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${toneClass} ${className}`.trim()}
    >
      <AnimatePresence mode="wait" initial={false}>
        {status === "loading" && (
          <motion.span
            key="loading"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: MOTION_DURATION.exit, ease: EASE_OUT_EXPO }}
            className="inline-flex items-center gap-2"
          >
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>{loadingLabel}</span>
          </motion.span>
        )}

        {status === "success" && (
          <motion.span
            key="success"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: MOTION_DURATION.exit, ease: EASE_OUT_EXPO }}
            className="inline-flex items-center gap-2 text-(--status-open)"
          >
            <Check className="w-4 h-4" />
            <span>{successLabel}</span>
          </motion.span>
        )}

        {status === "error" && (
          <motion.span
            key="error"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: MOTION_DURATION.exit, ease: EASE_OUT_EXPO }}
            className="inline-flex items-center gap-2 text-(--status-closed)"
          >
            <AlertCircle className="w-4 h-4" />
            <span>{errorLabel}</span>
          </motion.span>
        )}

        {status === "idle" && (
          <motion.span
            key="idle"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: MOTION_DURATION.exit, ease: EASE_OUT_EXPO }}
            className="inline-flex items-center gap-2"
          >
            {icon}
            <span>{idleLabel}</span>
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
