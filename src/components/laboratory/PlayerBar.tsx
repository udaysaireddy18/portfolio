"use client";
import type { Player } from "@/hooks";
import { Button, Icon, Slider } from "@/components/ui";
export function PlayerBar({ p, length, max = 30 }: { p: Player; length: number; max?: number }) {
  return (
    <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
      <div className="flex gap-2">
        <Button solid onClick={p.toggle} className="min-w-28"><Icon name={p.playing ? "pause" : "play"} />{p.playing ? "Pause" : p.done && length > 1 ? "Replay" : "Play"}</Button>
        <Button aria-label="Step back" onClick={() => p.step(-1)} disabled={p.i === 0} className="px-3"><Icon name="left" /></Button>
        <Button aria-label="Step forward" onClick={() => p.step(1)} disabled={p.done} className="px-3"><Icon name="arrow" /></Button>
        <Button aria-label="Reset" onClick={p.reset} className="px-3"><Icon name="reset" /></Button>
      </div>
      <div className="w-40"><Slider label="Speed" value={p.speed} min={1} max={max} onChange={p.setSpeed} format={(v) => `${v}/s`} /></div>
      <div className="min-w-40 flex-1"><Slider label="Step" value={p.i} min={0} max={Math.max(0, length - 1)} onChange={(v) => p.setI(v)} format={(v) => `${v + 1} of ${length}`} /></div>
    </div>
  );
}
