import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../hooks/useReducedMotion";
import "./opening-sequence.css";

interface OpeningSequenceProps {
  onComplete: () => void;
}

export function OpeningSequence({ onComplete }: OpeningSequenceProps) {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<"in" | "out">("in");
  const [visible, setVisible] = useState(!reduced);
  const finished = useRef(false);
  const exitTimer = useRef<number | null>(null);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    onComplete();
    setPhase("out");
    exitTimer.current = window.setTimeout(() => {
      document.body.style.overflow = "";
      setVisible(false);
    }, 900);
  }, [onComplete]);

  useEffect(() => {
    if (reduced) {
      onComplete();
      return;
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(finish, 2200);
    const handleKey = () => finish();
    window.addEventListener("keydown", handleKey);
    window.addEventListener("wheel", handleKey, { passive: true });
    return () => {
      document.body.style.overflow = prev;
      window.clearTimeout(timer);
      window.removeEventListener("keydown", handleKey);
      window.removeEventListener("wheel", handleKey);
      if (exitTimer.current) window.clearTimeout(exitTimer.current);
    };
  }, [finish, onComplete, reduced]);

  if (!visible) return null;

  return (
    <div className={`intro ${phase === "out" ? "is-out" : ""}`} role="dialog" aria-modal="true" aria-label="Opening animation" onClick={finish} onPointerDown={finish}>
      <div className="intro__inner">
        <p className="intro__eyebrow">portfolio / 2026</p>
        <h2 className="intro__name" aria-label="Uday Sai Reddy">
          <span className="intro__line"><span className="intro__word" style={{ ["--d" as string]: "0ms" }}>uday</span></span>
          <span className="intro__line"><span className="intro__word intro__word--serif" style={{ ["--d" as string]: "120ms" }}>sai reddy</span></span>
        </h2>
        <p className="intro__role"><span>software developer</span><span className="intro__dot" /><span>photographer</span></p>
        <div className="intro__bar"><span className="intro__bar-fill" /></div>
      </div>
      <button type="button" className="intro__skip" onClick={(e) => { e.stopPropagation(); finish(); }}>Skip</button>
    </div>
  );
}