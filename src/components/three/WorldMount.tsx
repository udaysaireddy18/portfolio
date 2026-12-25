"use client";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { dimensions } from "@/config/dimensions";
import { useUI, type Quality } from "@/stores/ui";
import { core, emitCore, type Form } from "@/stores/core";

const World = dynamic(() => { core.progress = 0.15; emitCore(); return import("./World").then((m) => { core.progress = 0.6; emitCore(); return m; }); }, { ssr: false });
const order: Quality[] = ["ultra", "high", "medium", "low", "lite"];

function detect(): Quality {
  const c = document.createElement("canvas"), gl = c.getContext("webgl2");
  if (!gl) return "lite";
  const ext = gl.getExtension("WEBGL_debug_renderer_info");
  const name = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  if (/swiftshader|llvmpipe|software|basic render/i.test(name)) return "lite";
  const mem = (navigator as { deviceMemory?: number }).deviceMemory ?? 8, cores = navigator.hardwareConcurrency ?? 4;
  if (matchMedia("(pointer: coarse)").matches) return mem <= 2 || cores <= 2 ? "lite" : "low";
  return cores <= 4 || mem <= 4 ? "medium" : "high";
}
export default function WorldMount({ portrait }: { portrait: string | null }) {
  const path = usePathname();
  const { quality, qualityChosen, suggestion, set } = useUI();
  const [go, setGo] = useState(false), [met, setMet] = useState(false);
  const dim = dimensions.find((d) => d.href === path);
  const form: Form | null = path === "/" ? "home" : dim && dim.id !== "identity" ? dim.id : null;
  useEffect(() => {
    if (!met) return;
    if (!qualityChosen) { const q = detect(); if (q !== useUI.getState().quality) set({ quality: q }); if (q === "lite") { core.introDone = true; emitCore(); return; } }
    // The page's own content paints first; the engine loads when the browser is idle.
    const idle = window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 250));
    const id = idle(() => setGo(true), { timeout: 900 });
    return () => (window.cancelIdleCallback ?? clearTimeout)(id as number);
  }, [qualityChosen, set, met]);
  useEffect(() => { if (form) { core.form = form; emitCore(); } }, [form]);
  // Pages without a scene never download the engine. Once a scene has been seen it stays mounted, paused, so going back is instant.
  if (form && !met) setMet(true);
  if (!go || !met) return null;
  return (
    <>
      <div className="world immersive-only" aria-hidden style={{ opacity: form ? 1 : 0, pointerEvents: "none" }}><World route={path} active={!!form} portrait={portrait} /></div>
      {suggestion && (
        <div role="status" className="fixed bottom-4 left-4 right-4 z-50 flex flex-wrap items-center gap-3 border border-line bg-bg p-4 text-[0.9375rem] sm:right-auto">
          <span>The 3D scene is running slowly on this device.</span>
          <button className="btn btn-sm btn-solid" onClick={() => set({ quality: suggestion, qualityChosen: true, suggestion: null })}>Use {suggestion} quality</button>
          <button className="btn btn-sm" onClick={() => set({ suggestion: null, qualityChosen: true })}>Keep it</button>
        </div>
      )}
    </>
  );
}
export const lower = (q: Quality): Quality => order[Math.min(order.length - 1, order.indexOf(q) + 1)];
