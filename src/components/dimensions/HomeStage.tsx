"use client";
import { useEffect, useState } from "react";
import { core, emitCore, onCore } from "@/stores/core";
import { useUI } from "@/stores/ui";
import { useReduced } from "@/hooks";

/** Runs the opening sequence state and maps scroll position to the scene. */
export function HomeStage() {
  const ready = useUI((s) => s.ready), seen = useUI((s) => s.introSeen), quality = useUI((s) => s.quality), mode = useUI((s) => s.mode);
  const reduced = useReduced();
  const [state, setState] = useState<"idle" | "on" | "done">("idle");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!ready) return;
    const h = document.documentElement;
    const finish = () => { delete h.dataset.intro; core.introDone = true; setState("done"); if (!useUI.getState().introSeen) useUI.setState({ introSeen: true }); };
    if (h.dataset.intro !== "1" || reduced || quality === "lite" || mode !== "immersive") { if (h.dataset.intro === "1" || seen || reduced) finish(); return; }
    const sync = () => {
      setProgress(core.progress); setState("on");
      if (core.introDone) { finish(); off(); clearInterval(id); }
      else if (core.intro > 5.1) delete h.dataset.intro;
    };
    const off = onCore(sync); sync();
    const started = performance.now();
    const id = setInterval(() => {
      if (core.intro > 5.1) delete h.dataset.intro;
      if (core.intro <= 0 && performance.now() - started > 7000) { core.introDone = true; emitCore(); }
    }, 100);
    const skip = () => { core.skipIntro = true; if (core.intro < 0) core.introDone = true; emitCore(); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape" || e.key === " " || e.key === "Enter") skip(); };
    addEventListener("wheel", skip, { passive: true, once: true }); addEventListener("touchmove", skip, { passive: true, once: true }); addEventListener("keydown", key);
    return () => { off(); clearInterval(id); removeEventListener("wheel", skip); removeEventListener("touchmove", skip); removeEventListener("keydown", key); };
    // `seen` flips when this effect finishes; re-running then is a no-op.
  }, [ready, reduced, quality, mode, seen]);

  useEffect(() => {
    let kill = () => {};
    let dead = false;
    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (dead) return;
      gsap.registerPlugin(ScrollTrigger);
      const span = (trigger: string, start: string, end: string, on: (p: number) => void) => ScrollTrigger.create({ trigger, start, end, onUpdate: (s) => on(s.progress), onRefresh: (s) => { if (s.progress > 0) on(s.progress); } });
      const ts = [
        span("#dimensions", "top bottom", "top top", (p) => { core.stage = p; }),
        span("#dimensions", "top top", "bottom bottom", (p) => { const f = Math.min(4, Math.floor(p * 5)); if (f !== core.focus) { core.focus = f; emitCore(); } }),
        span("#work", "top bottom", "top 20%", (p) => { if (p > 0) core.stage = 1 + p; }),
        span("#contact", "top 85%", "top 15%", (p) => { if (p > 0) core.stage = 2 + p; }),
      ];
      kill = () => ts.forEach((t) => t.kill());
    });
    return () => { dead = true; kill(); core.stage = 0; core.focus = 0; core.hover = -1; };
  }, []);

  if (state !== "on") return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 flex items-end justify-between gap-6 px-[var(--gut)] pb-7">
      <div role="status" className="text-sm text-mute">{progress < 1 ? <><span>{progress < 0.6 ? "Loading the 3D engine" : "Building the scene"}</span><span className="mt-2 block h-px w-44 bg-line"><span className="block h-px bg-fg transition-[width] duration-500" style={{ width: `${progress * 100}%` }} /></span></> : <span className="sr-only">Opening sequence playing</span>}</div>
      <button type="button" className="btn bg-bg" onClick={() => { core.skipIntro = true; if (core.intro < 0) core.introDone = true; emitCore(); }}>Skip intro</button>
    </div>
  );
}
