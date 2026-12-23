"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useUI } from "@/stores/ui";

export function useMedia(q: string, fallback = false) {
  return useSyncExternalStore(
    (f) => { const m = matchMedia(q); m.addEventListener("change", f); return () => m.removeEventListener("change", f); },
    () => matchMedia(q).matches, () => fallback,
  );
}
/** True when motion should be limited, by system setting or the site's own control. */
export function useReduced() {
  const sys = useMedia("(prefers-reduced-motion: reduce)");
  return !useUI((s) => s.motion) || sys;
}
export function useVisible<T extends Element>(margin = "0px", once = false) {
  const ref = useRef<T>(null);
  const [v, set] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting || !once) set(e.isIntersecting); }, { rootMargin: margin });
    o.observe(ref.current);
    return () => o.disconnect();
  }, [margin, once]);
  return [ref, v] as const;
}
/** Animation loop that stops in hidden tabs and when `on` is false. */
export function useLoop(fn: (dt: number, t: number) => void, on = true) {
  const cb = useRef(fn);
  useEffect(() => { cb.current = fn; });
  useEffect(() => {
    if (!on) return;
    let id = 0, last = performance.now();
    const start = last;
    const tick = (n: number) => { id = requestAnimationFrame(tick); const dt = Math.min(0.05, (n - last) / 1000); last = n; cb.current(dt, (n - start) / 1000); };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [on]);
}
/** Plays through a precomputed list of algorithm steps. */
export function usePlayer(length: number, resetKey: unknown) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(4);
  const [key, setKey] = useState(resetKey);
  if (key !== resetKey) { setKey(resetKey); setI(0); setPlaying(false); }
  const done = i >= length - 1;
  useEffect(() => {
    if (!playing || done) return;
    const t = setTimeout(() => setI((n) => Math.min(length - 1, n + 1)), 1000 / speed);
    return () => clearTimeout(t);
  }, [playing, done, i, speed, length]);
  const active = playing && !done;
  return { i: Math.min(i, Math.max(0, length - 1)), setI, playing: active, speed, setSpeed, done,
    toggle: () => { if (done) { setI(0); setPlaying(true); } else setPlaying(!playing); },
    step: (d: number) => { setPlaying(false); setI((n) => Math.max(0, Math.min(length - 1, n + d))); },
    reset: () => { setPlaying(false); setI(0); } };
}
export type Player = ReturnType<typeof usePlayer>;
