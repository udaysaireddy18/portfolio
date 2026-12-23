"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { dimensions } from "@/config/dimensions";
import { core, emitCore, onCore } from "@/stores/core";
import { useUI } from "@/stores/ui";
import { cn } from "@/lib/utils";

/** The five dimensions as a list, and the same five as regions around the core. Both are links. */
export function CoreNav() {
  const [active, setActive] = useState(0);
  const has3D = useUI((s) => s.ready && s.quality !== "lite" && s.mode === "immersive");
  const drag = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => onCore(() => setActive(core.hover >= 0 ? core.hover : core.focus)), []);
  const point = (i: number) => { core.focus = i; core.hover = i; emitCore(); };
  const d = dimensions[active];
  return (
    <section id="dimensions" aria-labelledby="dim-h" className="relative h-[260svh]">
      <div
        className="sticky top-0 flex h-[100svh] touch-pan-y select-none flex-col justify-end pb-8 md:justify-center md:pb-0 md:pt-16"
        onPointerDown={(e) => { if (!(e.target as HTMLElement).closest("a")) drag.current = { x: e.clientX, y: e.clientY }; }}
        onPointerMove={(e) => { const s = drag.current; if (!s) return; core.dragX += e.clientX - s.x; core.dragY += e.pointerType === "touch" ? 0 : e.clientY - s.y; drag.current = { x: e.clientX, y: e.clientY }; }}
        onPointerUp={() => { drag.current = null; }} onPointerLeave={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
      >
        <div className="wrap">
          <h2 id="dim-h" className="sr-only">Five dimensions</h2>
          <ul onPointerLeave={() => { core.hover = -1; emitCore(); }} className="w-fit">
            {dimensions.map((x, i) => (
              <li key={x.id}>
                <Link href={x.href} onPointerEnter={() => point(i)} onFocus={() => point(i)} onBlur={() => { core.hover = -1; emitCore(); }}
                  className={cn("hero-type block py-1 text-[clamp(2.6rem,min(7.6vw,11.2svh),7.5rem)] leading-[0.95] transition-[opacity,transform] duration-500", active === i ? "translate-x-0 opacity-100 md:translate-x-5" : "opacity-60 hover:opacity-100")}>{x.name}</Link>
              </li>
            ))}
          </ul>
          <div className="mt-6 min-h-28 max-w-md md:mt-9" aria-live="polite"><p className="text-lg text-fg2">{d.purpose}</p><Link href={d.href} className="link mt-2 inline-flex min-h-11 items-center font-display">{d.enter}</Link></div>
        </div>
        {has3D && (
          <div aria-hidden className="pointer-events-none fixed inset-0 z-10 hidden overflow-hidden md:block">
            {dimensions.map((x, i) => <span key={x.id} ref={(el) => { core.labels[i] = el; }} className="absolute left-0 top-0 font-display text-[0.9375rem] text-fg" style={{ opacity: 0 }}>{x.name}</span>)}
          </div>
        )}
      </div>
    </section>
  );
}
