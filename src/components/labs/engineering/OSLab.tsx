"use client";

import { useMemo, useState } from "react";
import { CircleDot, Cpu, Layers } from "lucide-react";
import { SAMPLE_PROCESSES, schedule, type ProcessSpec, type SchedAlgo } from "@/lib/labs/os";
import { CLASSIC_REFS, pageReplacement, type PageAlgo } from "@/lib/labs/algorithms";

const SCHED_OPTIONS: { id: SchedAlgo; label: string; blurb: string }[] = [
  { id: "fcfs", label: "FCFS", blurb: "First-Come, First-Served — non-preemptive, in arrival order. Simple, but a long job arriving first delays everyone behind it (convoy effect)." },
  { id: "sjf", label: "SJF", blurb: "Shortest Job First — non-preemptive. Among arrived processes, run the shortest burst first. Minimises average waiting time when bursts are known." },
  { id: "priority", label: "Priority", blurb: "Non-preemptive priority — lower number means higher priority. Ties break by arrival, then input order." },
  { id: "rr", label: "Round Robin", blurb: "Preemptive time slicing — each runnable process gets at most one quantum, then rejoins the back of the ready queue." },
];

const PAGE_OPTIONS: { id: PageAlgo; label: string; blurb: string }[] = [
  { id: "fifo", label: "FIFO", blurb: "Evict the page that has been in memory the longest. Simple to implement, but can suffer Belady's anomaly." },
  { id: "lru", label: "LRU", blurb: "Evict the least recently used page — approximates future behaviour from the past." },
  { id: "optimal", label: "Optimal (Belady)", blurb: "Evict whichever page will be used farthest in the future. Impossible in practice; a useful lower bound." },
];

const PROCESS_COLORS = ["#6366f1", "#8de8ff", "#f0b35a", "#a78bfa", "#34d399", "#f472b6"];

export default function OSLab() {
  const [processes, setProcesses] = useState<ProcessSpec[]>(SAMPLE_PROCESSES);
  const [algo, setAlgo] = useState<SchedAlgo>("rr");
  const [quantum, setQuantum] = useState(2);
  const result = useMemo(() => schedule(processes, algo, quantum), [processes, algo, quantum]);
  const meta = SCHED_OPTIONS.find((s) => s.id === algo) ?? SCHED_OPTIONS[0];

  const updateProcess = (index: number, key: "arrival" | "burst" | "priority", raw: number) => {
    setProcesses((prev) =>
      prev.map((p, i) => {
        if (i !== index) return p;
        const value = Number.isFinite(raw) ? Math.max(0, Math.trunc(raw)) : 0;
        // Burst must stay at least 1 or the process would never run.
        return { ...p, [key]: key === "burst" ? Math.max(1, value) : value };
      }),
    );
  };

  return (
    <div className="lab-stack">
      <div className="lab-card">
        <div className="lab-card-head">
          <div>
            <p className="mono-label">Operating systems · CPU scheduling</p>
            <h4>Who gets the CPU next?</h4>
          </div>
          <span className="tag">
            <Cpu size={12} aria-hidden="true" /> {processes.length} sample processes
          </span>
        </div>

        <div className="os-algo-tabs" role="group" aria-label="Scheduling algorithm">
          {SCHED_OPTIONS.map((o) => (
            <button
              key={o.id}
              type="button"
              className={`chip-btn ${algo === o.id ? "is-active" : ""}`}
              aria-pressed={algo === o.id}
              onClick={() => setAlgo(o.id)}
            >
              {o.label}
            </button>
          ))}
        </div>

        <div className="os-table-wrap">
          <table className="lab-table os-process-table">
            <thead>
              <tr>
                <th>Process</th>
                <th>Arrival</th>
                <th>Burst</th>
                <th>Priority (1 = high)</th>
              </tr>
            </thead>
            <tbody>
              {processes.map((p, i) => (
                <tr key={p.id}>
                  <th scope="row">
                    <span className="os-dot" style={{ background: PROCESS_COLORS[i % PROCESS_COLORS.length] }} aria-hidden="true" />
                    {p.name}
                  </th>
                  <td>
                    <input className="input lab-input-sm" type="number" min={0} value={p.arrival} onChange={(e) => updateProcess(i, "arrival", Number(e.target.value))} aria-label={`${p.name} arrival time`} />
                  </td>
                  <td>
                    <input className="input lab-input-sm" type="number" min={1} value={p.burst} onChange={(e) => updateProcess(i, "burst", Number(e.target.value))} aria-label={`${p.name} burst time`} />
                  </td>
                  <td>
                    <input className="input lab-input-sm" type="number" min={1} value={p.priority} onChange={(e) => updateProcess(i, "priority", Number(e.target.value))} aria-label={`${p.name} priority`} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {algo === "rr" && (
          <label className="lab-slider-row">
            <span className="mono-label">Time quantum · {quantum}</span>
            <input type="range" min={1} max={6} step={1} value={quantum} onChange={(e) => setQuantum(Number(e.target.value))} aria-label="Round Robin time quantum" />
          </label>
        )}

        <div className="gantt" role="img" aria-label={`Gantt chart for ${meta.label}: ${result.segments.map((s) => `${s.name} from ${s.start} to ${s.end}`).join(", ")}`}>
          <div className="gantt-track">
            {result.totalTime > 0 &&
              result.segments.map((seg, i) => {
                const idx = processes.findIndex((p) => p.id === seg.id);
                const width = ((seg.end - seg.start) / result.totalTime) * 100;
                return (
                  <div
                    className="gantt-seg"
                    key={`${seg.id}-${i}`}
                    style={{
                      width: `${width}%`,
                      background: PROCESS_COLORS[(idx >= 0 ? idx : 0) % PROCESS_COLORS.length],
                    }}
                    title={`${seg.name}: ${seg.start} → ${seg.end}`}
                  >
                    {width > 5 ? seg.name : ""}
                  </div>
                );
              })}
          </div>
          <div className="gantt-axis mono-label" aria-hidden="true">
            <span>0</span>
            <span>{result.totalTime}</span>
          </div>
        </div>

        <div className="os-metrics">
          <div className="os-metric">
            <span className="mono-label">Avg waiting</span>
            <strong>{result.avgWaiting.toFixed(2)}</strong>
          </div>
          <div className="os-metric">
            <span className="mono-label">Avg turnaround</span>
            <strong>{result.avgTurnaround.toFixed(2)}</strong>
          </div>
          <div className="os-metric">
            <span className="mono-label">Total time</span>
            <strong>{result.totalTime}</strong>
          </div>
          <div className="os-metric">
            <span className="mono-label">First run</span>
            <strong>{result.order[0] ?? "—"}</strong>
          </div>
        </div>

        <div className="os-table-wrap">
          <table className="lab-table">
            <thead>
              <tr>
                <th>Process</th>
                <th>Arrival</th>
                <th>Burst</th>
                <th>Completion</th>
                <th>Turnaround</th>
                <th>Waiting</th>
              </tr>
            </thead>
            <tbody>
              {processes.map((p) => (
                <tr key={p.id}>
                  <th scope="row">{p.name}</th>
                  <td>{p.arrival}</td>
                  <td>{p.burst}</td>
                  <td>{result.completion[p.id] ?? "—"}</td>
                  <td>{result.turnaround[p.id] ?? "—"}</td>
                  <td>{result.waiting[p.id] ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="lab-explain">
          <strong>{meta.label}:</strong> {meta.blurb} Turnaround = completion − arrival; waiting = turnaround − burst. With the
          sample processes, FCFS averages 5.75 waiting, SJF 4.00, priority 4.25 and Round Robin (quantum 2) 7.25 — so the
          “best” algorithm depends on what you optimise and whether burst lengths are known in advance.
        </p>
      </div>

      <PageReplacementLab />
    </div>
  );
}

function PageReplacementLab() {
  const [frames, setFrames] = useState(3);
  const [algo, setAlgo] = useState<PageAlgo>("lru");
  const [refsInput, setRefsInput] = useState(CLASSIC_REFS.join(", "));

  const refs = useMemo(() => {
    const parsed = refsInput
      .split(/[\s,]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map(Number)
      .filter((n) => Number.isInteger(n) && n >= 0 && n <= 99);
    return parsed.length > 0 ? parsed.slice(0, 40) : CLASSIC_REFS;
  }, [refsInput]);

  const result = useMemo(() => pageReplacement(frames, refs, algo), [frames, refs, algo]);
  const meta = PAGE_OPTIONS.find((p) => p.id === algo) ?? PAGE_OPTIONS[0];

  return (
    <div className="lab-card">
      <div className="lab-card-head">
        <div>
          <p className="mono-label">Operating systems · memory management</p>
          <h4>Page replacement on a reference string</h4>
        </div>
        <span className="tag">
          <Layers size={12} aria-hidden="true" /> {frames} frame{frames > 1 ? "s" : ""}
        </span>
      </div>

      <div className="lab-form-row">
        <label className="lab-field lab-grow">
          <span className="mono-label">Reference string (page numbers, comma separated, max 40)</span>
          <input className="input" value={refsInput} onChange={(e) => setRefsInput(e.target.value)} spellCheck={false} aria-label="Page reference string" />
        </label>
        <button type="button" className="btn btn-ghost btn-sm lab-reset-inline" onClick={() => setRefsInput(CLASSIC_REFS.join(", "))}>
          Classic string
        </button>
      </div>

      <div className="lab-form-row">
        <div className="os-algo-tabs lab-grow" role="group" aria-label="Page replacement algorithm">
          {PAGE_OPTIONS.map((o) => (
            <button key={o.id} type="button" className={`chip-btn ${algo === o.id ? "is-active" : ""}`} aria-pressed={algo === o.id} onClick={() => setAlgo(o.id)}>
              {o.label}
            </button>
          ))}
        </div>
        <label className="lab-slider-row lab-slider-inline">
          <span className="mono-label">Frames · {frames}</span>
          <input type="range" min={1} max={5} step={1} value={frames} onChange={(e) => setFrames(Number(e.target.value))} aria-label="Number of page frames" />
        </label>
      </div>

      <div className="page-grid-scroll">
        <div className="page-grid" style={{ gridTemplateColumns: `72px repeat(${result.steps.length}, 34px)` }} role="img" aria-label={`Page replacement table for ${meta.label}: ${result.faults} faults and ${result.hits} hits over ${result.steps.length} references`}>
          <div className="page-grid-label mono-label">ref</div>
          {result.steps.map((step, i) => (
            <div className={`page-ref ${step.fault ? "is-fault" : "is-hit"}`} key={`ref-${i}`}>{step.page}</div>
          ))}
          {Array.from({ length: frames }, (_, f) => (
            <div className="page-grid-row" key={`frame-${f}`} style={{ display: "contents" }}>
              <div className="page-grid-label mono-label">frame {f + 1}</div>
              {result.steps.map((step, i) => {
                const value = step.frames[f];
                const justLoaded = step.fault && value === step.page;
                return (
                  <div className={`page-cell ${justLoaded ? "is-new" : ""}`} key={`cell-${f}-${i}`}>
                    {value === null ? "·" : value}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="os-metrics">
        <div className="os-metric">
          <span className="mono-label">Page faults</span>
          <strong>{result.faults}</strong>
        </div>
        <div className="os-metric">
          <span className="mono-label">Hits</span>
          <strong>{result.hits}</strong>
        </div>
        <div className="os-metric">
          <span className="mono-label">Fault rate</span>
          <strong>{refs.length ? Math.round((result.faults / refs.length) * 100) : 0}%</strong>
        </div>
        <div className="os-metric">
          <span className="mono-label">References</span>
          <strong>{refs.length}</strong>
        </div>
      </div>

      <div className="lab-tag-row">
        <span className="tag"><CircleDot size={11} aria-hidden="true" /> Grey = hit</span>
        <span className="tag tag-accent"><CircleDot size={11} aria-hidden="true" /> Accent = page fault</span>
      </div>
      <p className="lab-explain">
        <strong>{meta.label}:</strong> {meta.blurb} On the classic 20-reference string with 3 frames: FIFO = 15 faults, LRU = 12,
        Optimal = 9.
      </p>
    </div>
  );
}
