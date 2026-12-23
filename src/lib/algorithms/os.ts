export interface Proc { id: string; arrival: number; burst: number; priority: number }
export interface Slice { id: string | null; from: number; to: number }
export type SchedAlgo = "fcfs" | "sjf" | "rr" | "priority";
export const schedInfo: Record<SchedAlgo, { name: string; idea: string }> = {
  fcfs: { name: "First come, first served", idea: "Runs in arrival order. One long job makes everyone behind it wait." },
  sjf: { name: "Shortest job first", idea: "Picks the shortest waiting job. Lowest average wait, but long jobs can starve." },
  rr: { name: "Round robin", idea: "Everyone gets a short turn. Feels responsive, at the cost of more switching." },
  priority: { name: "Priority", idea: "Lowest number runs first. Non-preemptive here: a running job is not interrupted." },
};
export function schedule(algo: SchedAlgo, procs: Proc[], quantum = 2) {
  const left = Object.fromEntries(procs.map((p) => [p.id, p.burst])), done: Record<string, number> = {}, first: Record<string, number> = {}, g: Slice[] = [];
  const order = [...procs].sort((a, b) => a.arrival - b.arrival || a.id.localeCompare(b.id, undefined, { numeric: true })); let t = 0;
  const run = (id: string | null, d: number) => { const l = g.at(-1); if (l && l.id === id && algo !== "rr") l.to += d; else g.push({ id, from: t, to: t + d }); t += d; };
  if (algo === "rr") {
    const q: Proc[] = [], pending = [...order]; const admit = () => { while (pending.length && pending[0].arrival <= t) q.push(pending.shift()!); };
    admit(); while (q.length || pending.length) { if (!q.length) { run(null, pending[0].arrival - t); admit(); continue; } const p = q.shift()!; first[p.id] ??= t; const d = Math.min(quantum, left[p.id]); run(p.id, d); left[p.id] -= d; admit(); if (left[p.id] > 0) q.push(p); else done[p.id] = t; }
  } else {
    const wait = new Set(order.map((p) => p.id));
    while (wait.size) { const ready = order.filter((p) => wait.has(p.id) && p.arrival <= t); if (!ready.length) { run(null, Math.min(...order.filter((p) => wait.has(p.id)).map((p) => p.arrival)) - t); continue; } const p = algo === "fcfs" ? ready[0] : [...ready].sort((a, b) => (algo === "sjf" ? a.burst - b.burst : a.priority - b.priority) || a.arrival - b.arrival)[0]; first[p.id] = t; run(p.id, p.burst); done[p.id] = t; wait.delete(p.id); }
  }
  const rows = procs.map((p) => ({ id: p.id, finish: done[p.id], turnaround: done[p.id] - p.arrival, waiting: done[p.id] - p.arrival - p.burst, response: first[p.id] - p.arrival }));
  const avg = (k: "waiting" | "turnaround" | "response") => rows.reduce((s, r) => s + r[k], 0) / Math.max(1, rows.length);
  return { gantt: g, rows, avgWait: avg("waiting"), avgTurnaround: avg("turnaround"), avgResponse: avg("response"), end: t };
}
export type PageAlgo = "fifo" | "lru" | "optimal";
export function pageReplace(algo: PageAlgo, refs: number[], frames: number) {
  const mem: (number | null)[] = Array(frames).fill(null), loaded = Array(frames).fill(0), used = Array(frames).fill(0); let faults = 0;
  const steps = refs.map((p, i) => {
    let slot = mem.indexOf(p); const hit = slot >= 0; let out: number | null = null;
    if (!hit) { faults++; slot = mem.indexOf(null); if (slot < 0) { const score = (s: number) => { if (algo === "fifo") return loaded[s]; if (algo === "lru") return used[s]; const n = refs.indexOf(mem[s]!, i + 1); return n < 0 ? -Infinity : -n; }; slot = mem.map((_, s) => s).sort((a, b) => score(a) - score(b))[0]; out = mem[slot]; } mem[slot] = p; loaded[slot] = i; }
    used[slot] = i; return { ref: p, frames: [...mem], hit, slot, out };
  });
  return { steps, faults };
}
export type FitAlgo = "first" | "best" | "worst";
export interface Block { from: number; size: number; owner: string | null }
export function allocate(blocks: Block[], owner: string, size: number, fit: FitAlgo): Block[] | null {
  const free = blocks.map((b, i) => ({ ...b, i })).filter((b) => !b.owner && b.size >= size); if (!free.length) return null;
  const c = fit === "first" ? free[0] : free.sort((a, b) => (fit === "best" ? a.size - b.size : b.size - a.size))[0];
  return blocks.flatMap((b, i) => (i !== c.i ? [b] : b.size === size ? [{ ...b, owner }] : [{ from: b.from, size, owner }, { from: b.from + size, size: b.size - size, owner: null }]));
}
export function release(blocks: Block[], owner: string): Block[] {
  return blocks.map((b) => (b.owner === owner ? { ...b, owner: null } : b)).reduce<Block[]>((o, b) => { const l = o.at(-1); if (l && !l.owner && !b.owner) o[o.length - 1] = { ...l, size: l.size + b.size }; else o.push(b); return o; }, []);
}
