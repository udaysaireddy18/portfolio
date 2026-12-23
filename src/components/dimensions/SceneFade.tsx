"use client";
import { useEffect, useRef } from "react";
import { core } from "@/stores/core";
import { clamp } from "@/lib/utils";
/** Fades the 3D scene out as reading content arrives, then lets the renderer stop. */
export function SceneFade() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const f = () => { const s = ref.current?.parentElement; if (!s) return; const r = s.getBoundingClientRect(); core.dim = clamp(-r.top / (r.height * 0.72)); };
    f(); addEventListener("scroll", f, { passive: true });
    return () => { removeEventListener("scroll", f); core.dim = 0; };
  }, []);
  return <span ref={ref} hidden />;
}
