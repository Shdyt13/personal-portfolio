import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { EASE_OUT_EXPO, MOTION_DURATION } from "../lib/motion";

export type ToastType = "success" | "error" | "info";

interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
}

interface ToastContextValue {
  notify: (type: ToastType, title: string, description?: string) => void;
  success: (title: string, description?: string) => void;
  error: (title: string, description?: string) => void;
  info: (title: string, description?: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(
    (type: ToastType, title: string, description?: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, title, description }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, type === "error" ? 5000 : 3500);
    },
    [],
  );

  const value: ToastContextValue = {
    notify,
    success: (title, desc) => notify("success", title, desc),
    error: (title, desc) => notify("error", title, desc),
    info: (title, desc) => notify("info", title, desc),
  };

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div
        aria-live="polite"
        aria-atomic="true"
        className="fixed top-20 right-4 sm:right-6 z-50 flex flex-col gap-3 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
      >
        <AnimatePresence mode="popLayout">
          {toasts.map((toast) => {
            const Icon =
              toast.type === "success"
                ? CheckCircle2
                : toast.type === "error"
                  ? AlertCircle
                  : Info;
            const iconColor =
              toast.type === "success"
                ? "text-(--status-open)"
                : toast.type === "error"
                  ? "text-(--status-closed)"
                  : "text-(--accent)";
            const borderAccent =
              toast.type === "success"
                ? "border-l-4 border-l-(--status-open)"
                : toast.type === "error"
                  ? "border-l-4 border-l-(--status-closed)"
                  : "border-l-4 border-l-(--accent)";

            return (
              <motion.div
                key={toast.id}
                layout
                initial={{ opacity: 0, x: 24, scale: 0.96 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 20, scale: 0.95 }}
                transition={{
                  duration: MOTION_DURATION.base,
                  ease: EASE_OUT_EXPO,
                }}
                role="status"
                className={`neu-card pointer-events-auto p-4 flex items-start gap-3 ${borderAccent}`}
              >
                <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${iconColor}`} />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="font-display text-sm font-semibold text-(--text-primary)">
                    {toast.title}
                  </p>
                  {toast.description && (
                    <p className="text-xs text-(--text-secondary) leading-relaxed">
                      {toast.description}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => dismiss(toast.id)}
                  aria-label="Tutup notifikasi"
                  className="text-(--text-muted) hover:text-(--text-primary) p-0.5 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
}
