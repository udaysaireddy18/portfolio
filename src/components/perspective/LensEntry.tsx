"use client";
import { useEffect, useRef, useState } from "react";
import { core, onCore } from "@/stores/core";
import { Button, Icon } from "@/components/ui";
import { useReduced } from "@/hooks";
/** Clicking the 3D lens, or this button, flies the camera into the lens and lands in the gallery. */
export function LensEntry() {
  const [on, setOn] = useState(false), id = useRef(0), reduced = useReduced(), still = useRef(reduced); useEffect(() => { still.current = reduced; }, [reduced]);
  useEffect(() => {
    const land = () => { document.getElementById("gallery")?.scrollIntoView({ behavior: "instant" as ScrollBehavior }); document.getElementById("gallery-title")?.setAttribute("tabindex", "-1"); document.getElementById("gallery-title")?.focus({ preventScroll: true }); };
    const off = onCore(() => { if (core.form !== "perspective" || core.lensZoom <= 0 || id.current) return; if (still.current || !document.querySelector("canvas")) { core.lensZoom = 0; land(); return; } setOn(true); const t0 = performance.now(); const tick = (n: number) => { const k = Math.min(1, (n - t0) / 1500); core.lensZoom = Math.max(0.001, k * k * (3 - 2 * k)); if (k < 1) id.current = requestAnimationFrame(tick); else { land(); setTimeout(() => { core.lensZoom = 0; setOn(false); id.current = 0; }, 350); } }; id.current = requestAnimationFrame(tick); });
    return () => { off(); cancelAnimationFrame(id.current); id.current = 0; core.lensZoom = 0; };
  }, []);
  return <><Button solid onClick={() => { if (!core.lensZoom) { core.lensZoom = 0.001; import("@/stores/core").then((m) => m.emitCore()); } }}>Step through the lens<Icon name="arrow" /></Button><div aria-hidden className="pointer-events-none fixed inset-0 z-[45] bg-black transition-opacity duration-300" style={{ opacity: on ? 1 : 0, transitionDelay: on ? "1150ms" : "0ms" }} /></>;
}
