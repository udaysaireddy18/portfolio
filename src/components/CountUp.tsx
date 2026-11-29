import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../hooks/useReducedMotion";

interface CountUpProps {
  /** Values like "06", "2nd" or "12+" — the leading number animates. */
  value: string;
  className?: string;
  duration?: number;
}

/**
 * Counts the numeric prefix of a stat from zero when it scrolls into view.
 * The suffix and any non-numeric values pass through untouched.
 */
export function CountUp({ value, className = "", duration = 1400 }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const match = value.match(/^(\d+)(.*)$/);
  const target = match ? Number(match[1]) : null;
  const pad = match?.[1].length ?? 1;
  const suffix = match?.[2] ?? "";
  const [display, setDisplay] = useState(() => `0${suffix}`);

  useEffect(() => {
    if (reduced || target === null) return;
    const el = ref.current;
    if (!el) return;

    let frame = 0;
    let started = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        started = performance.now();

        const tick = (now: number) => {
          const t = Math.min((now - started) / duration, 1);
          const eased = 1 - Math.pow(1 - t, 4);
          const current = Math.round(target * eased);
          setDisplay(`${String(current).padStart(pad, "0")}${suffix}`);
          if (t < 1) frame = window.requestAnimationFrame(tick);
        };
        frame = window.requestAnimationFrame(tick);
      },
      { threshold: 0.5 },
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [duration, pad, reduced, suffix, target, value]);

  return (
    <span className={`count-up ${className}`.trim()} ref={ref}>
      {reduced || target === null ? value : display}
    </span>
  );
}
