"use client";
import { useEffect, useRef, useState } from "react";
import { core, emitCore, onCore } from "@/stores/core";
import { useUI } from "@/stores/ui";
import { startOpening } from "@/lib/audio";
import { useReduced } from "@/hooks";

/** Runs the opening sequence state and maps scroll position to the scene. */
export function HomeStage() {
  const ready = useUI((s) => s.ready), quality = useUI((s) => s.quality), mode = useUI((s) => s.mode);
  const reduced = useReduced();
  const stopOpening = useRef<(() => void) | null>(null);
  const [state, setState] = useState<"idle" | "on" | "done">("idle");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!ready || reduced || mode !== "immersive" || location.hash || scrollY > 40) return;
    stopOpening.current = startOpening();
    return () => {
      stopOpening.current?.();
      stopOpening.current = null;
    };
  }, [ready, reduced, mode]);

  useEffect(() => {
    if (!ready) return;
    const h = document.documentElement;
    if (reduced || quality === "lite" || mode !== "immersive" || location.hash || scrollY > 40) {
      delete h.dataset.intro;
      core.introDone = true;
      return;
    }
    h.dataset.intro = "1";
    core.introDone = false;
    core.intro = core.progress === 1 ? 0 : -1;
    const controls = new AbortController();
    const finish = () => {
      if (core.intro < 6) stopOpening.current?.();
      delete h.dataset.intro;
      core.introDone = true;
      controls.abort();
      setState("done");
    };
    const sync = () => {
      if (core.introDone) return finish();
      setProgress(core.progress);
      setState("on");
      if (core.intro > 5.1) delete h.dataset.intro;
    };
    const off = onCore(sync);
    const started = performance.now();
    const id = setInterval(() => {
      if (core.intro > 5.1) delete h.dataset.intro;
      if (performance.now() - started > (core.intro <= 0 ? 7000 : 15000)) finish();
    }, 100);
    const { signal } = controls;
    signal.addEventListener("abort", () => { off(); clearInterval(id); });
    sync();
    const opts = { passive: true, signal };
    addEventListener("wheel", finish, opts);
    addEventListener("touchmove", finish, opts);
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" || ([" ", "Enter"].includes(e.key) && !(e.target instanceof HTMLButtonElement))) finish();
    }, opts);
    return () => {
      controls.abort();
      delete h.dataset.intro;
      core.introDone = true;
    };
  }, [ready, reduced, quality, mode]);

  useEffect(() => {
    let kill = () => {};
    let dead = false;
    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (dead) return;
      gsap.registerPlugin(ScrollTrigger);
      const span = (trigger: string, start: string, end: string, on: (p: number) => void) => ScrollTrigger.create({ trigger, start, end, onUpdate: (s) => on(s.progress), onRefresh: (s) => { if (s.progress > 0) on(s.progress); } });
      const ts = [
        span("#dimensions", "top bottom", "top top", (p) => { core.stage = p; }),
        span("#work", "top bottom", "top 20%", (p) => { if (p > 0) core.stage = 1 + p; }),
        span("#contact", "top 85%", "top 15%", (p) => { if (p > 0) core.stage = 2 + p; }),
      ];
      kill = () => ts.forEach((t) => t.kill());
    });
    return () => { dead = true; kill(); core.stage = 0; core.focus = 0; core.hover = -1; };
  }, []);

  if (state !== "on" || quality === "lite" || reduced || mode !== "immersive") return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 flex items-end justify-between gap-6 px-[var(--gut)] pb-7">
      <div role="status" className="hidden text-sm text-mute sm:block">{progress < 1 ? <><span>{progress < 0.6 ? "Loading the 3D engine" : "Building the scene"}</span><span className="mt-2 block h-px w-44 bg-line"><span className="block h-px bg-fg transition-[width] duration-500" style={{ width: `${progress * 100}%` }} /></span></> : <span className="sr-only">Opening sequence playing</span>}</div>
      <div className="flex shrink-0 flex-wrap gap-2">
      <button type="button" data-skip-intro className="btn bg-bg" onClick={() => { core.introDone = true; emitCore(); }}>Skip intro</button>
      </div>
    </div>
  );
}
