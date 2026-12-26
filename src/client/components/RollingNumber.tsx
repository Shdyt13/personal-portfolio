import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";

interface RollingNumberProps {
  value: number;
  suffix?: string;
  className?: string;
}

export function RollingNumber({
  value,
  suffix = "",
  className = "",
}: RollingNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.4 });
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!isInView) return;
    if (prefersReduced || value <= 0) {
      setDisplay(value);
      return;
    }

    const durationMs = 420;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / durationMs, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isInView, value, prefersReduced]);

  return (
    <span ref={ref} className={`font-mono-data tabular-nums ${className}`.trim()}>
      {display}
      {suffix}
    </span>
  );
}
