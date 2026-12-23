"use client";
import { useEffect, useRef, useState } from "react";
import { initialSys, runShell, lookup, shellCommands, type Sys, type FS } from "@/lib/algorithms/shell";
import { cn } from "@/lib/utils";
import { useMedia } from "@/hooks";
import { Icon } from "@/components/ui";
import { Memory, Paging, Scheduler } from "./panels";

const apps = [["terminal", "Terminal"], ["files", "Files"], ["processes", "Processes"], ["cpu", "CPU scheduler"], ["memory", "Memory"], ["paging", "Page replacement"]] as const;
type App = (typeof apps)[number][0];
interface Win { app: App; x: number; y: number; z: number }

/** A small windowed desktop. Terminal, Files and Processes share one simulated machine. */
export default function OperatingSystem() {
  const [sys, setSys] = useState<Sys>(initialSys), [wins, setWins] = useState<Win[]>([{ app: "cpu", x: 43, y: 5, z: 1 }, { app: "terminal", x: 2, y: 9, z: 2 }]), [top, setTop] = useState(2);
  const [lines, setLines] = useState<{ p?: string; t: string }[]>([{ t: "Matrix OS, browser edition. Type help to begin." }]);
  const small = useMedia("(max-width: 767px)"), desk = useRef<HTMLDivElement>(null), drag = useRef<{ app: App; dx: number; dy: number } | null>(null);
  const focus = (app: App) => { setTop((t) => t + 1); setWins((w) => w.map((x) => (x.app === app ? { ...x, z: top + 1 } : x))); };
  const open = (app: App) => { if (wins.some((w) => w.app === app)) return focus(app); setTop((t) => t + 1); setWins((w) => [...w, { app, x: 6 + ((w.length * 9) % 34), y: 6 + ((w.length * 7) % 26), z: top + 1 }]); };
  const shown = small ? [...wins].sort((a, b) => b.z - a.z).slice(0, 1) : wins;
  return (
    <div className="flex h-[44rem] flex-col bg-bg md:h-[42rem]">
      <div ref={desk} className="relative min-h-0 flex-1 overflow-hidden" style={{ backgroundImage: "radial-gradient(var(--line) 1px, transparent 1px)", backgroundSize: "26px 26px" }}
        onPointerMove={(e) => { const d = drag.current; if (!d) return; const r = desk.current!.getBoundingClientRect(); setWins((w) => w.map((x) => (x.app === d.app ? { ...x, x: Math.max(0, Math.min(82, ((e.clientX - r.left - d.dx) / r.width) * 100)), y: Math.max(0, Math.min(88, ((e.clientY - r.top - d.dy) / r.height) * 100)) } : x))); }}
        onPointerUp={() => { drag.current = null; }} onPointerLeave={() => { drag.current = null; }}>
        {shown.map((w) => (
          <section key={w.app} aria-label={apps.find((a) => a[0] === w.app)![1]} onPointerDown={() => focus(w.app)} style={small ? { inset: 0, width: "100%", zIndex: w.z } : { left: `${w.x}%`, top: `${w.y}%`, zIndex: w.z, width: w.app === "terminal" || w.app === "files" || w.app === "processes" ? "min(32rem, 90%)" : "max(24rem, 55%)", maxHeight: `${98 - w.y}%` }} className="absolute flex flex-col border border-line bg-bg1">
            <div className="flex shrink-0 touch-none items-center justify-between border-b border-line pl-3 md:cursor-grab" onPointerDown={(e) => { if (small || (e.target as HTMLElement).closest("button")) return; const r = e.currentTarget.parentElement!.getBoundingClientRect(); drag.current = { app: w.app, dx: e.clientX - r.left, dy: e.clientY - r.top }; }}>
              <h3 className="text-sm">{apps.find((a) => a[0] === w.app)![1]}</h3><button type="button" aria-label="Close window" className="grid size-10 place-items-center text-mute hover:text-fg" onClick={() => setWins((ws) => ws.filter((x) => x.app !== w.app))}><Icon name="close" size={15} /></button>
            </div>
            <div className="min-h-0 flex-1 overflow-auto" data-lenis-prevent>
              {w.app === "terminal" && <Term sys={sys} setSys={setSys} lines={lines} setLines={setLines} />}
              {w.app === "files" && <Files sys={sys} setSys={setSys} />}
              {w.app === "processes" && <Procs sys={sys} setSys={setSys} />}
              {w.app === "cpu" && <Scheduler />}{w.app === "memory" && <Memory />}{w.app === "paging" && <Paging />}
            </div>
          </section>
        ))}
        {!wins.length && <p className="grid h-full place-items-center text-mute">Open an application from the bar below.</p>}
      </div>
      <nav aria-label="Applications" className="scroll-x no-bar flex shrink-0 border-t border-line bg-bg1">{apps.map(([id, n]) => <button key={id} type="button" onClick={() => open(id)} className={cn("min-h-12 shrink-0 border-r border-line px-4 text-sm -outline-offset-2", wins.some((w) => w.app === id) ? "text-fg shadow-[inset_0_2px_0_var(--accent)]" : "text-mute hover:text-fg")}>{n}</button>)}</nav>
    </div>
  );
}
type P = { sys: Sys; setSys: (s: Sys) => void };
function Term({ sys, setSys, lines, setLines }: P & { lines: { p?: string; t: string }[]; setLines: React.Dispatch<React.SetStateAction<{ p?: string; t: string }[]>> }) {
  const [v, setV] = useState(""), [hist, setHist] = useState<string[]>([]), [h, setH] = useState(-1), end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.parentElement?.parentElement?.scrollTo({ top: 1e6 }); }, [lines]);
  const prompt = `/${sys.cwd.join("/")} $`;
  const go = () => { const r = runShell(sys, v); setSys(r.sys); setLines((l) => (r.clear ? [] : [...l, { p: prompt, t: v }, ...(r.out ? [{ t: r.out }] : [])].slice(-160))); if (v.trim()) setHist([v, ...hist].slice(0, 40)); setV(""); setH(-1); };
  return (
    <div className="tech min-h-56 p-3">
      <div role="log" aria-label="Terminal output">{lines.map((l, i) => <pre key={i} className="whitespace-pre-wrap break-words">{l.p && <span className="text-accent">{l.p} </span>}<span className={l.p ? "text-fg" : ""}>{l.t}</span></pre>)}</div>
      <form ref={end as never} className="flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); go(); }}><label htmlFor="os-in" className="text-accent">{prompt}</label>
        <input id="os-in" autoComplete="off" autoCapitalize="none" spellCheck={false} className="min-h-9 min-w-0 flex-1 bg-transparent text-base text-fg outline-none sm:text-[0.8125rem]" value={v} onChange={(e) => setV(e.target.value)} aria-label={`Command, in ${prompt}`}
          onKeyDown={(e) => {
            if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); const n = Math.max(-1, Math.min(hist.length - 1, h + (e.key === "ArrowUp" ? 1 : -1))); setH(n); setV(n < 0 ? "" : hist[n]); }
            if (e.key === "Tab" && v.trim()) { const parts = v.split(" "), last = parts.at(-1)!, dir = lookup(sys.fs, sys.cwd), pool = parts.length === 1 ? shellCommands : typeof dir === "object" ? Object.keys(dir) : [], hit = pool.find((c) => c.startsWith(last)); if (hit) { e.preventDefault(); setV([...parts.slice(0, -1), hit].join(" ")); } }
          }} /></form>
    </div>
  );
}
function Files({ sys, setSys }: P) {
  const [sel, setSel] = useState<string | null>(null), dir = lookup(sys.fs, sys.cwd) as FS, body = sel && Object.hasOwn(dir, sel) ? dir[sel] : null;
  return (
    <div className="grid min-h-56 sm:grid-cols-2">
      <ul className="border-b border-line p-2 sm:border-b-0 sm:border-r"><li className="tech px-2 py-1 text-mute">/{sys.cwd.join("/")}</li>
        {sys.cwd.length > 0 && <li><button type="button" className="min-h-9 w-full px-2 text-left hover:bg-bg2" onClick={() => { setSel(null); setSys({ ...sys, cwd: sys.cwd.slice(0, -1) }); }}>.. up</button></li>}
        {Object.keys(dir).sort().map((k) => <li key={k}><button type="button" aria-pressed={sel === k} className={cn("min-h-9 w-full truncate px-2 text-left hover:bg-bg2", sel === k && "bg-bg2 text-fg")} onClick={() => { if (typeof dir[k] === "object") { setSel(null); setSys({ ...sys, cwd: [...sys.cwd, k] }); } else setSel(k); }}>{k}{typeof dir[k] === "object" && "/"}</button></li>)}</ul>
      <pre className="tech whitespace-pre-wrap p-4">{typeof body === "string" ? body || "(empty file)" : "Choose a file to read it."}</pre>
    </div>
  );
}
function Procs({ sys, setSys }: P) {
  const used = sys.procs.reduce((s, p) => s + p.mem, 0);
  return (
    <div className="p-4"><p className="mb-2 text-sm">Simulated memory: {used} of 256 MB</p><div className="mb-4 flex h-3 bg-bg2" aria-hidden>{sys.procs.map((p, i) => <div key={p.pid} style={{ width: `${(p.mem / 256) * 100}%`, opacity: 0.45 + (i % 3) * 0.25 }} className="border-r border-bg bg-accent" />)}</div>
      <table className="w-full text-left text-sm"><thead className="text-mute"><tr>{["PID", "Name", "State", "MB", ""].map((h) => <th key={h} className="py-1 font-normal">{h}</th>)}</tr></thead><tbody>{sys.procs.map((p) => <tr key={p.pid} className="border-t border-line"><td className="tech py-1.5">{p.pid}</td><td className="text-fg">{p.name}</td><td>{p.state}</td><td className="tech">{p.mem}</td><td className="text-right"><button type="button" disabled={p.pid === 1} className="min-h-8 px-2 text-fg underline underline-offset-4 disabled:opacity-30" onClick={() => setSys({ ...sys, procs: sys.procs.filter((x) => x.pid !== p.pid) })}>Stop<span className="sr-only"> {p.name}</span></button></td></tr>)}</tbody></table></div>
  );
}
