"use client";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { dimensions, nextDimension } from "@/config/dimensions";
import { playCue } from "@/lib/audio";

export function useDimensionScroll(path: string, enabled: boolean) {
  const router = useRouter();
  const lastWheel = useRef({ time: -Infinity, direction: 0 });
  useEffect(() => {
    const index = dimensions.findIndex(d => d.href === path);
    if (!enabled || index < 0) return;

    const arrived = performance.now();
    let pending = false;
    let distance = 0, armed = false;
    let touch: { x: number; y: number; edge: number } | null = null;
    const edge = () => {
      if (scrollY <= 2) return -1;
      const next = document.querySelector("[data-next-dimension]");
      if (next && next.getBoundingClientRect().bottom <= innerHeight + 2) return 1;
      return scrollY + innerHeight >= document.documentElement.scrollHeight - 2 ? 1 : 0;
    };
    const blocked = (target: EventTarget | null) => document.querySelector("dialog[open], [aria-modal=true]") ||
      (target instanceof Element && target.closest("textarea, input, select, [contenteditable=true], [data-lenis-prevent], pre"));
    const go = (direction: number) => {
      if (pending || !direction) return;
      pending = true;
      playCue("travel");
      const href = direction < 0 ? dimensions[index - 1]?.href ?? "/#dimensions"
        : nextDimension(dimensions[index].id).href;
      router.push(href);
    };
    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY) || blocked(e.target)) return;
      const now = performance.now();
      const direction = Math.sign(e.deltaY);
      // Only a fresh gesture at the boundary advances. Ignore the tail of a fling.
      if (now - lastWheel.current.time > 160 || lastWheel.current.direction !== direction) {
        armed = edge() === direction;
        distance = 0;
      }
      lastWheel.current = { time: now, direction };
      if (pending || (!armed && direction === 1 && scrollY <= 2 && now - arrived < 450)) {
        e.preventDefault();
        return;
      }
      if (!armed || edge() !== direction) return;
      distance += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
      if (Math.abs(distance) >= 48) { e.preventDefault(); go(direction); }
    };
    const start = (e: TouchEvent) => {
      const t = e.touches[0];
      touch = e.touches.length === 1 && !blocked(e.target) ? { x: t.clientX, y: t.clientY, edge: edge() } : null;
    };
    const end = (e: TouchEvent) => {
      if (!touch || blocked(e.target)) return;
      const t = e.changedTouches[0], dy = touch.y - t.clientY;
      if (Math.abs(dy) > 55 && Math.abs(dy) > Math.abs(t.clientX - touch.x) && Math.sign(dy) === touch.edge) go(touch.edge);
      touch = null;
    };
    window.addEventListener("wheel", wheel, { passive: false, capture: true });
    window.addEventListener("touchstart", start, { passive: true });
    window.addEventListener("touchend", end);
    return () => {
      window.removeEventListener("wheel", wheel, true);
      window.removeEventListener("touchstart", start);
      window.removeEventListener("touchend", end);
    };
  }, [enabled, path, router]);
}
