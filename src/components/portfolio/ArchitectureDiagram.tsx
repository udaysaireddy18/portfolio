"use client";
import { useState } from "react";
import type { Project } from "@/types/content";
import { useMedia } from "@/hooks";
import { cn } from "@/lib/utils";

/** Data-flow diagram. Selecting a component isolates the paths that touch it. */
export function ArchitectureDiagram({ arch, title }: { arch: Project["architecture"]; title: string }) {
  const [sel, setSel] = useState<string | null>(null);
  const tall = useMedia("(max-width: 639px)");
  const at = (n: { x: number; y: number }) => (tall ? { x: 12 + n.y * 0.76, y: 6 + n.x * 0.88 } : { x: 8 + n.x * 0.84, y: 8 + n.y * 0.84 });
  const by = Object.fromEntries(arch.nodes.map((n) => [n.id, n]));
  const node = sel ? by[sel] : null;
  const touching = arch.edges.filter((e) => !sel || e.from === sel || e.to === sel);
  return (
    <figure>
      <div className={cn("relative w-full border border-line bg-bg1", tall ? "aspect-[4/5]" : "aspect-[16/10]")}>
        <svg aria-hidden className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          {arch.edges.map((e) => {
            const a = at(by[e.from]), b = at(by[e.to]), on = !sel || e.from === sel || e.to === sel;
            return <g key={e.from + e.to} opacity={on ? 1 : 0.15}><line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="var(--line)" strokeWidth="1" vectorEffect="non-scaling-stroke" /><line className="flow" x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="var(--accent)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" /></g>;
          })}
        </svg>
        {arch.nodes.map((n) => { const p = at(n); return (
          <button key={n.id} type="button" aria-pressed={sel === n.id} onClick={() => setSel(sel === n.id ? null : n.id)} style={{ left: `${p.x}%`, top: `${p.y}%` }}
            className={cn("absolute min-h-10 -translate-x-1/2 -translate-y-1/2 border bg-bg px-2.5 py-1.5 text-center font-display text-[0.8125rem] leading-tight text-fg transition-colors sm:px-3.5 sm:text-[0.9375rem]", sel === n.id ? "border-accent" : "border-line hover:border-fg")}>{n.label}</button>); })}
      </div>
      <figcaption className="mt-4 min-h-20 text-[0.9375rem]" aria-live="polite">
        {node ? <><strong className="font-medium text-fg">{node.label}.</strong> {node.detail} <span className="text-mute">{touching.map((e) => `${by[e.from].label} to ${by[e.to].label}: ${e.label}`).join("; ")}.</span></> : <span className="text-mute">How data moves through {title}. Select a component to see what it does.</span>}
      </figcaption>
    </figure>
  );
}
