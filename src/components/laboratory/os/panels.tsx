"use client";
import { useMemo, useState } from "react";
import { allocate, pageReplace, release, schedInfo, schedule, type Block, type FitAlgo, type PageAlgo, type Proc, type SchedAlgo } from "@/lib/algorithms/os";
import { Button, Field, Select, Slider } from "@/components/ui";
import { cn } from "@/lib/utils";
const shade = (i: number) => ["#f5f5f7", "#8de8ff", "#969ba5", "#8184f5", "#c4c9d2", "#5fb4cc"][i % 6];

export function Scheduler() {
  const [algo, setAlgo] = useState<SchedAlgo>("rr"), [q, setQ] = useState(2), [procs, setProcs] = useState<Proc[]>([{ id: "P1", arrival: 0, burst: 7, priority: 3 }, { id: "P2", arrival: 1, burst: 3, priority: 1 }, { id: "P3", arrival: 2, burst: 5, priority: 4 }, { id: "P4", arrival: 4, burst: 2, priority: 2 }]);
  const r = useMemo(() => schedule(algo, procs, q), [algo, procs, q]), idx = (id: string) => procs.findIndex((p) => p.id === id);
  const edit = (i: number, k: "arrival" | "burst" | "priority", v: string) => setProcs(procs.map((p, j) => (j === i ? { ...p, [k]: Math.max(k === "burst" ? 1 : 0, Math.min(20, Math.round(Number(v)) || 0)) } : p)));
  return (
    <div className="space-y-5 p-4">
      <div className="grid gap-4 sm:grid-cols-2"><Select label="Policy" value={algo} onChange={setAlgo} options={(Object.keys(schedInfo) as SchedAlgo[]).map((k) => ({ id: k, name: schedInfo[k].name }))} />{algo === "rr" && <Slider label="Time slice" min={1} max={6} value={q} onChange={setQ} />}</div>
      <p className="text-sm">{schedInfo[algo].idea}</p>
      <div role="img" aria-label={`Timeline: ${r.gantt.map((g) => `${g.id ?? "idle"} ${g.from} to ${g.to}`).join(", ")}`}><div className="flex h-12">{r.gantt.map((g, i) => <div key={i} className="tech grid min-w-0 place-items-center overflow-hidden border-r border-bg" style={{ width: `${((g.to - g.from) / r.end) * 100}%`, background: g.id ? shade(idx(g.id)) : "transparent", color: "#050505" }}>{g.id ?? <span className="text-mute">idle</span>}</div>)}</div><div className="relative h-5">{r.gantt.map((g, i) => <span key={i} className="tech absolute text-[0.6875rem] text-mute" style={{ left: `${(g.from / r.end) * 100}%` }}>{g.from}</span>)}<span className="tech absolute right-0 text-[0.6875rem] text-mute">{r.end}</span></div></div>
      <p className="text-fg">Average wait {r.avgWait.toFixed(2)}, turnaround {r.avgTurnaround.toFixed(2)}, response {r.avgResponse.toFixed(2)}</p>
      <div className="scroll-x"><table className="w-full min-w-[30rem] text-left text-sm"><thead className="text-mute"><tr>{["", "Arrives", "Burst", "Priority", "Waits", "Turnaround", ""].map((h, i) => <th key={i} className="py-1 pr-2 font-normal">{h}</th>)}</tr></thead><tbody>{procs.map((p, i) => <tr key={p.id} className="border-t border-line"><td className="py-1.5"><span className="mr-2 inline-block size-2.5" style={{ background: shade(i) }} />{p.id}</td>{(["arrival", "burst", "priority"] as const).map((k) => <td key={k}><input aria-label={`${p.id} ${k}`} type="number" className="field min-h-9 !w-16 px-2 py-1" value={p[k]} onChange={(e) => edit(i, k, e.target.value)} /></td>)}<td className="tech">{r.rows[i].waiting}</td><td className="tech">{r.rows[i].turnaround}</td><td><button type="button" disabled={procs.length < 2} className="min-h-9 px-1 underline underline-offset-4 disabled:opacity-30" onClick={() => setProcs(procs.filter((x) => x !== p))}>Remove</button></td></tr>)}</tbody></table></div>
      <Button sm disabled={procs.length >= 8} onClick={() => { const n = Math.max(0, ...procs.map((p) => +p.id.slice(1))) + 1; setProcs([...procs, { id: `P${n}`, arrival: n, burst: 1 + ((n * 3) % 7), priority: n % 5 }]); }}>Add process</Button>
    </div>
  );
}
export function Memory() {
  const [fit, setFit] = useState<FitAlgo>("first"), [size, setSize] = useState(48), [n, setN] = useState(4), [msg, setMsg] = useState("");
  const [b, setB] = useState<Block[]>([{ from: 0, size: 40, owner: "OS" }, { from: 40, size: 60, owner: null }, { from: 100, size: 50, owner: "J1" }, { from: 150, size: 30, owner: null }, { from: 180, size: 40, owner: "J2" }, { from: 220, size: 100, owner: null }]);
  const total = b.reduce((s, x) => s + x.size, 0), free = b.filter((x) => !x.owner).reduce((s, x) => s + x.size, 0);
  return (
    <div className="space-y-5 p-4">
      <div className="flex h-20" role="img" aria-label={b.map((x) => `${x.owner ?? "free"} ${x.size}`).join(", ")}>{b.map((x) => <div key={x.from} style={{ width: `${(x.size / total) * 100}%` }} className={cn("tech grid min-w-0 content-center overflow-hidden border border-bg text-center text-[0.6875rem]", x.owner ? "bg-fg2 text-bg" : "bg-bg2 text-mute")}><span>{x.owner ?? "free"}</span><span>{x.size}</span></div>)}</div>
      <p role="status" className="min-h-6 text-sm">{msg || `${free} of ${total} KB free, in ${b.filter((x) => !x.owner).length} pieces`}</p>
      <div className="grid gap-4 sm:grid-cols-2"><Select label="Placement" value={fit} onChange={setFit} options={[{ id: "first", name: "First fit" }, { id: "best", name: "Best fit" }, { id: "worst", name: "Worst fit" }]} /><Slider label="Size of new job" min={8} max={120} step={4} value={size} onChange={setSize} format={(v) => `${v} KB`} /></div>
      <div className="flex flex-wrap gap-2"><Button sm solid onClick={() => { const r = allocate(b, `J${n}`, size, fit); if (r) { setB(r); setN(n + 1); setMsg(`J${n} placed`); } else setMsg(free >= size ? `${free} KB is free in total, but no single piece is ${size} KB. This is external fragmentation.` : `Only ${free} KB is free`); }}>Allocate</Button>{b.filter((x) => x.owner && x.owner !== "OS").map((x) => <Button key={x.owner} sm onClick={() => { setB(release(b, x.owner!)); setMsg(`${x.owner} released, neighbouring free pieces joined`); }}>Free {x.owner}</Button>)}</div>
    </div>
  );
}
export function Paging() {
  const [algo, setAlgo] = useState<PageAlgo>("lru"), [frames, setFrames] = useState(3), [text, setText] = useState("7 0 1 2 0 3 0 4 2 3 0 3 2");
  const refs = useMemo(() => text.split(/[\s,]+/).filter(Boolean).map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < 100).slice(0, 24), [text]);
  const r = useMemo(() => pageReplace(algo, refs, frames), [algo, refs, frames]), all = useMemo(() => (["fifo", "lru", "optimal"] as const).map((a) => [a, pageReplace(a, refs, frames).faults] as const), [refs, frames]);
  return (
    <div className="space-y-5 p-4">
      <div className="grid gap-4 sm:grid-cols-2"><Select label="Policy" value={algo} onChange={setAlgo} options={[{ id: "fifo", name: "First in, first out" }, { id: "lru", name: "Least recently used" }, { id: "optimal", name: "Optimal (knows the future)" }]} /><Slider label="Frames" min={1} max={6} value={frames} onChange={setFrames} /></div>
      <Field label="Page requests" hint="Up to 24 numbers from 0 to 99">{(f) => <input {...f} className="field" value={text} onChange={(e) => setText(e.target.value)} />}</Field>
      <div className="scroll-x pb-2"><table className="tech border-separate border-spacing-1 text-center"><thead><tr>{r.steps.map((s, i) => <th key={i} className="font-normal text-fg">{s.ref}</th>)}</tr></thead><tbody>{Array.from({ length: frames }, (_, f) => <tr key={f}>{r.steps.map((s, i) => <td key={i} className={cn("size-8 border", s.slot === f ? (s.hit ? "border-accent text-accent" : "border-fg bg-fg text-bg") : "border-line")}>{s.frames[f] ?? ""}</td>)}</tr>)}<tr>{r.steps.map((s, i) => <td key={i} className="text-[0.6875rem] text-mute">{s.hit ? "hit" : "fault"}</td>)}</tr></tbody></table></div>
      <p className="text-fg">{r.faults} fault{r.faults === 1 ? "" : "s"} in {refs.length} requests. <span className="text-mute">{all.map(([a, n]) => `${a === "optimal" ? "Optimal" : a.toUpperCase()} ${n}`).join(", ")}.</span></p>
    </div>
  );
}
