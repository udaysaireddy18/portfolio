"use client";
import { useMemo, useState } from "react";
import { algorithms } from "@/lib/algorithms/sorting";
import { usePlayer } from "@/hooks";
import { rng, cn } from "@/lib/utils";
import { Button, Field, Slider, Tabs } from "@/components/ui";
import { PlayerBar } from "../PlayerBar";
const random = (n: number, seed: number) => { const r = rng(seed); return Array.from({ length: n }, () => 5 + Math.floor(r() * 95)); };
export default function Algorithms() {
  const [id, setId] = useState("quick"), [size, setSize] = useState(16), [seed, setSeed] = useState(4), [custom, setCustom] = useState(""), [target, setTarget] = useState<number | null>(null);
  const parsed = useMemo(() => { if (!custom.trim()) return { v: null, err: "" }; const p = custom.split(/[\s,]+/).filter(Boolean).map(Number); if (p.some((n) => !Number.isFinite(n) || n < 1 || n > 999)) return { v: null, err: "Use numbers from 1 to 999, separated by commas." }; if (p.length < 2 || p.length > 40) return { v: null, err: "Use between 2 and 40 numbers." }; return { v: p.map(Math.round), err: "" }; }, [custom]);
  const input = useMemo(() => parsed.v ?? random(size, seed), [parsed.v, size, seed]);
  const algo = algorithms.find((a) => a.id === id)!, goal = target ?? input[Math.floor(input.length / 3)];
  const steps = useMemo(() => algo.run(input, goal), [algo, input, goal]);
  const p = usePlayer(steps.length, steps), s = steps[p.i], max = Math.max(...input);
  return (
    <div>
      <Tabs label="Algorithm" value={id} onChange={setId} tabs={algorithms.map((a) => ({ id: a.id, name: a.name }))} />
      <div className="grid lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0 border-line p-4 sm:p-7 lg:border-r">
          <div className="flex h-72 items-end gap-[2px] sm:h-96 lg:h-[33rem] sm:gap-1" role="img" aria-label={`Values: ${s.arr.join(", ")}`}>
            {s.arr.map((v, i) => { const cmp = s.compare.includes(i), sw = s.swap.includes(i), out = s.range && (i < s.range[0] || i > s.range[1]); return (
              <div key={i} className="flex h-full min-w-0 flex-1 flex-col justify-end text-center">
                {s.arr.length <= 20 && <span className="tech mb-1 text-[0.6875rem]">{v}</span>}
                <div className={cn("w-full transition-[height] duration-150", sw ? "bg-accent" : cmp ? "bg-indigo" : s.pivot === i ? "bg-fg" : s.sorted.includes(i) ? "bg-fg2" : "bg-mute/55", out && "opacity-25")} style={{ height: `${(v / max) * 86}%` }} />
              </div>); })}
          </div>
          <p className="mt-5 min-h-7 text-fg" aria-live={p.playing ? "off" : "polite"}>{s.note}</p>
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-mute"><span><i className="mr-2 inline-block size-2.5 bg-indigo" />Comparing</span><span><i className="mr-2 inline-block size-2.5 bg-accent" />Writing</span><span><i className="mr-2 inline-block size-2.5 bg-fg2" />In final place</span></div>
          <div className="mt-7"><PlayerBar p={p} length={steps.length} max={60} /></div>
        </div>
        <div className="space-y-7 p-4 sm:p-7">
          <pre className="tech scroll-x leading-7" aria-label="Pseudocode">{algo.code.map((c, i) => <div key={i} className={cn("-mx-2 px-2", s.line === i && "bg-fg text-bg")}>{c}</div>)}</pre>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-[0.9375rem] [&_dd]:text-right [&_dd]:text-fg"><dt>Comparisons</dt><dd className="tech">{s.comparisons}</dd><dt>Writes</dt><dd className="tech">{s.writes}</dd><dt>Best case</dt><dd>{algo.best}</dd><dt>Average case</dt><dd>{algo.average}</dd><dt>Worst case</dt><dd>{algo.worst}</dd><dt>Extra memory</dt><dd>{algo.space}</dd><dt>Stable</dt><dd>{algo.stable}</dd></dl>
          <p className="text-[0.9375rem]">{algo.idea}</p>
          <div className="space-y-5 border-t border-line pt-6">
            <Slider label="Number of values" value={size} min={5} max={40} onChange={(v) => { setSize(v); setCustom(""); }} />
            <Field label="Your own values" error={parsed.err} hint="Separated by commas">{(f) => <input {...f} className="field" value={custom} placeholder="42, 7, 19, 3" onChange={(e) => setCustom(e.target.value)} inputMode="numeric" />}</Field>
            {id === "binary" && <Field label="Search for">{(f) => <input {...f} type="number" className="field" value={goal} onChange={(e) => setTarget(Number(e.target.value))} />}</Field>}
            <Button onClick={() => { setCustom(""); setSeed((n) => n + 1); }}>New random values</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
