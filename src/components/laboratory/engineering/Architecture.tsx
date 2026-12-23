"use client";
import { useMemo, useRef, useState } from "react";
import { assemble, boot, evaluate, instructionSet, programs, stepCPU, type CPU, type Gate, type Part, type Wire } from "@/lib/algorithms/cpu";
import { useLoop } from "@/hooks";
import { Button, Field, Select, Slider, Tabs } from "@/components/ui";
import { cn } from "@/lib/utils";
type Tab = "cpu" | "numbers" | "logic";
export default function Architecture() {
  const [t, set] = useState<Tab>("cpu");
  return <div><Tabs label="Module" value={t} onChange={set} tabs={[{ id: "cpu", name: "Processor and cache" }, { id: "numbers", name: "Number systems" }, { id: "logic", name: "Logic gates" }]} />{t === "cpu" ? <Processor /> : t === "numbers" ? <Numbers /> : <Logic />}</div>;
}
function Processor() {
  const [key, setKey] = useState("sum"), [src, setSrc] = useState(programs.sum.src), [mem, setMem] = useState<number[]>([]), [cpu, setCpu] = useState<CPU>(() => boot()), [on, setOn] = useState(false), [speed, setSpeed] = useState(4);
  const asm = useMemo(() => assemble(src), [src]), acc = useRef(0);
  const load = (k: string) => { setKey(k); setSrc(programs[k].src); setMem(programs[k].mem); setCpu(boot(programs[k].mem)); setOn(false); };
  const running = on && cpu.phase !== "halted" && !asm.error;
  useLoop((dt) => { acc.current += dt * speed; if (acc.current >= 1) { acc.current = 0; setCpu((c) => (c.cycles > 5000 ? { ...c, phase: "halted", note: "Stopped after 5,000 cycles" } : stepCPU(c, asm.program))); } }, running);
  const at = cpu.phase === "fetch" ? cpu.pc : cpu.pc - 1;
  return (
    <div className="grid lg:grid-cols-[20rem_1fr]">
      <div className="space-y-5 border-line p-4 sm:p-6 lg:border-r">
        <Select label="Sample program" value={key} onChange={load} options={Object.entries(programs).map(([id, p]) => ({ id, name: p.name }))} />
        <Field label="Program" error={asm.error} hint={`Instructions: ${instructionSet.join(", ")}`}>{(f) => <textarea {...f} className="field tech leading-6" rows={9} spellCheck={false} value={src} onChange={(e) => { setSrc(e.target.value); setCpu(boot(mem)); setOn(false); }} />}</Field>
        <div className="flex flex-wrap gap-2"><Button solid disabled={!!asm.error || cpu.phase === "halted"} onClick={() => setOn(!on)}>{running ? "Pause" : "Run"}</Button><Button disabled={!!asm.error || cpu.phase === "halted" || running} onClick={() => setCpu(stepCPU(cpu, asm.program))}>Step</Button><Button onClick={() => { setCpu(boot(mem)); setOn(false); }}>Reset</Button></div>
        <Slider label="Clock" min={1} max={30} value={speed} onChange={setSpeed} format={(v) => `${v} Hz`} />
      </div>
      <div className="min-w-0 space-y-7 p-4 sm:p-6">
        <ol className="grid grid-cols-3 gap-2 text-center">{(["fetch", "decode", "execute"] as const).map((p) => <li key={p} className={cn("border py-3 font-display capitalize transition-colors", cpu.phase === p ? "border-fg bg-fg text-bg" : "border-line text-mute")}>{p}</li>)}</ol>
        <p className="min-h-7 text-fg" aria-live={running ? "off" : "polite"}>{cpu.error ?? cpu.note}</p>
        <div className="grid gap-6 sm:grid-cols-2">
          <div><h3 className="mb-2 text-base">Instructions</h3><ol className="tech max-h-52 overflow-auto">{asm.program.map((l, i) => <li key={i} className={cn("px-2 py-0.5", i === at && cpu.phase !== "halted" && "bg-bg2 text-accent")}><span className="mr-3 text-mute">{i}</span>{l}</li>)}</ol></div>
          <div><h3 className="mb-2 text-base">Registers</h3><dl className="tech grid grid-cols-2 gap-x-6">{cpu.r.map((v, i) => <div key={i} className={cn("flex justify-between border-b border-line py-1", cpu.touched.reg === `R${i}` && "text-accent")}><dt>R{i}</dt><dd>{v}</dd></div>)}<div className="flex justify-between border-b border-line py-1"><dt>PC</dt><dd>{cpu.pc}</dd></div><div className="flex justify-between border-b border-line py-1"><dt>Zero</dt><dd>{cpu.zero ? 1 : 0}</dd></div></dl><p className="tech mt-2 truncate">IR {cpu.ir || "empty"}</p><p className="tech">Cycles {cpu.cycles}</p></div>
        </div>
        <div><h3 className="mb-2 text-base">Cache <span className="ml-2 text-sm font-normal tracking-normal text-mute">{cpu.hits} hits, {cpu.misses} misses</span></h3><div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{cpu.cache.map((l, i) => <div key={i} className={cn("tech border p-2", cpu.touched.line === i ? (cpu.touched.hit ? "border-accent" : "border-[var(--warn)]") : "border-line")}><div className="text-mute">line {i}</div>{l.valid ? <>tag {l.tag}: {l.data.join(" ")}</> : "empty"}</div>)}</div></div>
        <div><h3 className="mb-2 text-base">RAM</h3><div className="tech grid grid-cols-8 gap-1 text-center">{cpu.mem.map((v, i) => <div key={i} className={cn("border py-1", cpu.touched.mem === i ? "border-accent text-accent" : "border-line")}><span className="block text-[0.625rem] text-mute">{i}</span>{v}</div>)}</div></div>
      </div>
    </div>
  );
}
function Numbers() {
  const [n, setN] = useState(181);
  const put = (s: string, base: number) => { const v = parseInt(s || "0", base); if (Number.isFinite(v) && v >= 0 && v <= 255) setN(v); };
  return (
    <div className="space-y-9 p-4 sm:p-8">
      <div><h3 className="mb-3 text-base">Eight bits. Press one to flip it.</h3><div className="grid max-w-3xl grid-cols-8 gap-1 sm:gap-2">{Array.from({ length: 8 }, (_, i) => 7 - i).map((b) => { const on = !!(n & (1 << b)); return <button key={b} type="button" aria-pressed={on} aria-label={`Bit ${b}, worth ${1 << b}`} onClick={() => setN(n ^ (1 << b))} className={cn("border py-4 font-mono text-xl transition-colors sm:text-3xl", on ? "border-fg bg-fg text-bg" : "border-line text-mute hover:border-fg")}>{on ? 1 : 0}<span className="mt-1 block text-[0.6875rem] opacity-70">{1 << b}</span></button>; })}</div></div>
      <div className="grid max-w-3xl gap-5 sm:grid-cols-4">{([["Decimal", 10, String(n)], ["Binary", 2, n.toString(2).padStart(8, "0")], ["Hexadecimal", 16, n.toString(16).toUpperCase().padStart(2, "0")], ["Octal", 8, n.toString(8)]] as const).map(([l, b, v]) => <Field key={l} label={l}>{(f) => <input {...f} className="field tech" value={v} onChange={(e) => put(e.target.value.trim(), b)} />}</Field>)}</div>
      <p className="max-w-2xl">{Array.from({ length: 8 }, (_, i) => 7 - i).filter((b) => n & (1 << b)).map((b) => 1 << b).join(" + ") || "0"} = {n}. Read as a signed two’s complement byte, the same bits mean {n > 127 ? n - 256 : n}. Four bits make one hexadecimal digit: {(n >> 4).toString(2).padStart(4, "0")} is {(n >> 4).toString(16).toUpperCase()}, and {(n & 15).toString(2).padStart(4, "0")} is {(n & 15).toString(16).toUpperCase()}.</p>
    </div>
  );
}
const P0: Part[] = [{ id: "A", type: "IN", x: 50, y: 90, on: true }, { id: "B", type: "IN", x: 50, y: 270 }, { id: "g1", type: "XOR", x: 290, y: 100 }, { id: "g2", type: "AND", x: 290, y: 260 }, { id: "Sum", type: "OUT", x: 560, y: 100 }, { id: "Carry", type: "OUT", x: 560, y: 260 }];
const W0: Wire[] = [{ from: "A", to: "g1", pin: 0 }, { from: "B", to: "g1", pin: 1 }, { from: "A", to: "g2", pin: 0 }, { from: "B", to: "g2", pin: 1 }, { from: "g1", to: "Sum", pin: 0 }, { from: "g2", to: "Carry", pin: 0 }];
function Logic() {
  const [parts, setParts] = useState(P0), [wires, setWires] = useState(W0), [from, setFrom] = useState<string | null>(null), n = useRef(3), drag = useRef<string | null>(null), moved = useRef(false), svg = useRef<SVGSVGElement>(null);
  const { values, stable } = useMemo(() => evaluate(parts, wires), [parts, wires]), by = Object.fromEntries(parts.map((p) => [p.id, p]));
  const pinY = (p: Part, i: number) => (p.type === "NOT" || p.type === "OUT" ? 0 : i ? 14 : -14);
  const add = (type: Gate | "IN" | "OUT") => { const k = n.current++; setParts([...parts, { id: type === "IN" ? `I${k}` : type === "OUT" ? `O${k}` : `g${k}`, type, x: type === "IN" ? 50 : type === "OUT" ? 560 : 180 + ((k * 73) % 260), y: 50 + ((k * 61) % 270) }]); };
  const link = (to: string, pin: number) => { if (from && from !== to) setWires([...wires.filter((w) => !(w.to === to && w.pin === pin)), { from, to, pin }]); else setWires(wires.filter((w) => !(w.to === to && w.pin === pin))); setFrom(null); };
  const ins = parts.filter((p) => p.type === "IN"), outs = parts.filter((p) => p.type === "OUT");
  const table = useMemo(() => (ins.length > 4 ? [] : Array.from({ length: 1 << ins.length }, (_, m) => { const set = parts.map((p) => (p.type === "IN" ? { ...p, on: !!(m & (1 << (ins.length - 1 - ins.findIndex((x) => x.id === p.id)))) } : p)); return { m, v: evaluate(set, wires).values, bits: set.filter((p) => p.type === "IN").map((p) => !!p.on) }; })), [parts, wires]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="grid lg:grid-cols-[1fr_17rem]">
      <div className="min-w-0 border-line p-4 sm:p-6 lg:border-r">
        <div className="mb-3 flex flex-wrap gap-2">{(["AND", "OR", "XOR", "NAND", "NOR", "NOT", "IN", "OUT"] as const).map((g) => <Button key={g} sm disabled={parts.length >= 24} onClick={() => add(g)}>{g === "IN" ? "Input" : g === "OUT" ? "Output" : g}</Button>)}<Button sm onClick={() => { setParts(P0); setWires(W0); setFrom(null); }}>Half adder</Button></div>
        <svg ref={svg} viewBox="0 0 640 360" className="w-full touch-none border border-line bg-bg" role="group" aria-label="Circuit" onPointerMove={(e) => { if (!drag.current) return; const r = svg.current!.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * 640, y = ((e.clientY - r.top) / r.height) * 360; moved.current = true; setParts((ps) => ps.map((p) => (p.id === drag.current ? { ...p, x: Math.max(40, Math.min(600, x)), y: Math.max(24, Math.min(336, y)) } : p))); }} onPointerUp={() => { drag.current = null; }} onPointerLeave={() => { drag.current = null; }}>
          {wires.map((w) => { const a = by[w.from], b = by[w.to]; if (!a || !b) return null; const x1 = a.x + 34, y1 = a.y, x2 = b.x - 34, y2 = b.y + pinY(b, w.pin), m = (x1 + x2) / 2; return <path key={`${w.to}${w.pin}`} d={`M${x1} ${y1} C${m} ${y1} ${m} ${y2} ${x2} ${y2}`} fill="none" stroke={values[w.from] ? "var(--accent)" : "var(--mute)"} strokeWidth={values[w.from] ? 2.5 : 1.2} />; })}
          {parts.map((p) => { const v = values[p.id], act = () => { if (p.type === "IN") setParts(parts.map((q) => (q.id === p.id ? { ...q, on: !q.on } : q))); }; return (
            <g key={p.id} transform={`translate(${p.x},${p.y})`}>
              <g onPointerDown={() => { drag.current = p.id; moved.current = false; }} onClick={() => { if (!moved.current) act(); }} tabIndex={0} role="button" aria-label={`${p.type} ${p.id}, ${v ? "on" : "off"}`} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); act(); } if (e.key === "Delete") { setParts(parts.filter((q) => q.id !== p.id)); setWires(wires.filter((w) => w.from !== p.id && w.to !== p.id)); } }} onDoubleClick={() => { if (p.type !== "IN") { setParts(parts.filter((q) => q.id !== p.id)); setWires(wires.filter((w) => w.from !== p.id && w.to !== p.id)); } }} style={{ cursor: "pointer" }}>
                <rect x="-34" y="-22" width="68" height="44" fill={v ? "var(--fg)" : "var(--bg1)"} stroke="var(--fg2)" /><text textAnchor="middle" dy="5" fontSize="13" fontFamily="var(--font-mono)" fill={v ? "var(--bg)" : "var(--fg)"}>{p.type === "IN" || p.type === "OUT" ? `${p.id} ${v ? 1 : 0}` : p.type}</text></g>
              {p.type !== "OUT" && <circle cx="34" r="8" tabIndex={0} role="button" aria-label={`Wire from ${p.id}`} fill={from === p.id ? "var(--accent)" : "var(--bg)"} stroke="var(--accent)" style={{ cursor: "crosshair" }} onClick={() => setFrom(from === p.id ? null : p.id)} onKeyDown={(e) => { if (e.key === "Enter") setFrom(p.id); }} />}
              {p.type !== "IN" && (p.type === "NOT" || p.type === "OUT" ? [0] : [0, 1]).map((i) => <circle key={i} cx="-34" cy={pinY(p, i)} r="7" tabIndex={0} role="button" aria-label={`Pin ${i + 1} of ${p.id}`} fill="var(--bg)" stroke={from ? "var(--accent)" : "var(--mute)"} style={{ cursor: "crosshair" }} onClick={() => link(p.id, i)} onKeyDown={(e) => { if (e.key === "Enter") link(p.id, i); }} />)}
            </g>); })}
        </svg>
        <p className="mt-3 text-sm text-mute">{from ? `Choose an input pin to connect from ${from}.` : "Press an input to toggle it. To wire: press the circle on a part’s right, then a pin on another’s left. Press a wired pin to disconnect it. Double-click a gate to remove it."}</p>
        {!stable && <p role="alert" className="mt-2 text-[var(--warn)]">This loop never settles, so its output has no stable value.</p>}
      </div>
      <div className="p-4 sm:p-6"><h3 className="mb-3 text-base">Truth table</h3>{table.length ? <table className="tech w-full text-center"><thead><tr>{[...ins, ...outs].map((p) => <th key={p.id} className="border-b border-line py-1 font-normal text-mute">{p.id}</th>)}</tr></thead><tbody>{table.map((r) => <tr key={r.m} className={ins.every((p, i) => !!p.on === r.bits[i]) ? "bg-bg2 text-fg" : ""}>{r.bits.map((b, i) => <td key={i} className="py-1">{b ? 1 : 0}</td>)}{outs.map((o) => <td key={o.id} className="text-accent">{r.v[o.id] ? 1 : 0}</td>)}</tr>)}</tbody></table> : <p className="text-sm text-mute">Shown for up to four inputs.</p>}</div>
    </div>
  );
}
