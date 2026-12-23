"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { useReduced } from "@/hooks";
/** Pulls its child towards the pointer with a damped spring. */
export function Magnetic({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null), reduced = useReduced();
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced || matchMedia("(pointer: coarse)").matches) return;
    let x = 0, y = 0, vx = 0, vy = 0, tx = 0, ty = 0, id = 0;
    const run = () => {
      vx = (vx + (tx - x) * 0.16) * 0.74; vy = (vy + (ty - y) * 0.16) * 0.74; x += vx; y += vy;
      el.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px)`;
      id = Math.abs(vx) + Math.abs(vy) + Math.abs(tx - x) + Math.abs(ty - y) > 0.04 ? requestAnimationFrame(run) : 0;
    };
    const kick = () => { if (!id) id = requestAnimationFrame(run); };
    const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); tx = (e.clientX - r.left - r.width / 2) * 0.28; ty = (e.clientY - r.top - r.height / 2) * 0.35; kick(); };
    const leave = () => { tx = ty = 0; kick(); };
    el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave);
    return () => { cancelAnimationFrame(id); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, [reduced]);
  return <span ref={ref} className="inline-block">{children}</span>;
}
