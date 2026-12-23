"use client";

import { useMemo, useState } from "react";
import { Cpu, Pause, Play, RotateCcw, SkipBack, SkipForward, ToggleLeft } from "lucide-react";
import { COUNTDOWN_PROGRAM, FACTORIAL_PROGRAM, runCpuProgram } from "@/lib/labs/architecture";
import { useStepPlayer } from "@/components/labs/useStepPlayer";

const PROGRAMS = [
  { id: "factorial", label: "5! (factorial loop)", lines: FACTORIAL_PROGRAM, expected: "expected output: 120" },
  { id: "countdown", label: "Countdown from 3", lines: COUNTDOWN_PROGRAM, expected: "expected output: 3, 2, 1, 0" },
];

type Gate = "AND" | "OR" | "XOR" | "NAND" | "NOR" | "NOT";
const GATES: Gate[] = ["AND", "OR", "XOR", "NAND", "NOR", "NOT"];

function evaluateGate(gate: Gate, a: boolean, b: boolean): boolean {
  switch (gate) {
    case "AND":
      return a && b;
    case "OR":
      return a || b;
    case "XOR":
      return a !== b;
    case "NAND":
      return !(a && b);
    case "NOR":
      return !(a || b);
    case "NOT":
      return !a;
  }
}

export default function ArchitectureLab() {
  const [programId, setProgramId] = useState("factorial");
  const program = PROGRAMS.find((p) => p.id === programId) ?? PROGRAMS[0];
  const trace = useMemo(() => {
    try {
      return runCpuProgram(program.lines);
    } catch {
      return [];
    }
  }, [program]);
  const player = useStepPlayer(trace.length, 300);
  const snap = trace[Math.min(player.index, trace.length - 1)];

  const changeProgram = (id: string) => {
    setProgramId(id);
    player.reset(false);
  };

  return (
    <div className="lab-stack">
      <div className="lab-card">
        <div className="lab-card-head">
          <div>
            <p className="mono-label">Computer architecture · fetch → decode → execute</p>
            <h4>A tiny accumulator CPU, one clock at a time</h4>
          </div>
          <span className="tag">
            <Cpu size={12} aria-hidden="true" /> Educational toy ISA
          </span>
        </div>

        <div className="lab-form-row">
          <label className="lab-field lab-grow">
            <span className="mono-label">Program</span>
            <select className="select" value={programId} onChange={(e) => changeProgram(e.target.value)}>
              {PROGRAMS.map((p) => (
                <option key={p.id} value={p.id}>{p.label} — {p.expected}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="cpu-layout">
          <div className="cpu-code" aria-label="Program listing">
            {program.lines.map((line, i) => {
              const current = snap?.instructionIndex === i;
              return (
                <div className={`cpu-line ${current ? "is-current" : ""}`} key={`${program.id}-${i}`}>
                  <span className="cpu-addr mono-label">{String(i).padStart(2, "0")}</span>
                  <code>{line}</code>
                  {current && <span className="cpu-pc-tag mono-label">PC</span>}
                </div>
              );
            })}
            <div className="cpu-code-note mono-label">Instructions shown are an educational pseudo-assembly, not a real ISA.</div>
          </div>

          <div className="cpu-state">
            <div className="cpu-registers" role="group" aria-label="Registers">
              {(["A", "B", "C", "D"] as const).map((reg) => (
                <div className={`cpu-reg ${snap?.changed.includes(reg) ? "is-changed" : ""}`} key={reg}>
                  <span className="mono-label">{reg}</span>
                  <strong>{snap ? snap.registers[reg] : 0}</strong>
                </div>
              ))}
            </div>
            <dl className="cpu-meta">
              <div>
                <dt className="mono-label">Cycle</dt>
                <dd>{snap?.cycle ?? 0}</dd>
              </div>
              <div>
                <dt className="mono-label">Next PC</dt>
                <dd>{snap?.pc ?? 0}</dd>
              </div>
              <div>
                <dt className="mono-label">Instruction</dt>
                <dd><code>{snap?.ir || "—"}</code></dd>
              </div>
              <div>
                <dt className="mono-label">Output</dt>
                <dd className="cpu-output">{snap && snap.output.length > 0 ? snap.output.join(", ") : "—"}</dd>
              </div>
            </dl>
            <p className={`cpu-note ${snap?.halted ? "is-halted" : ""}`} aria-live="polite">
              <strong>{snap?.halted ? "Halted:" : "Step:"}</strong> {snap?.note}
            </p>
          </div>
        </div>

        <div className="lab-playback">
          <div className="lab-playback-buttons">
            <button type="button" className="icon-btn" onClick={player.prev} disabled={player.index === 0} aria-label="Previous cycle">
              <SkipBack size={16} aria-hidden="true" />
            </button>
            <button type="button" className="btn btn-accent btn-sm" onClick={player.toggle}>
              {player.playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              {player.playing ? "Pause" : player.index >= trace.length - 1 ? "Replay" : "Clock"}
            </button>
            <button type="button" className="icon-btn" onClick={player.next} disabled={player.index >= trace.length - 1} aria-label="Next cycle">
              <SkipForward size={16} aria-hidden="true" />
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => player.reset(false)}>
              <RotateCcw size={14} aria-hidden="true" /> Reset
            </button>
          </div>
          <span className="mono-label">Cycle {Math.min(player.index, Math.max(0, trace.length - 1))} / {Math.max(0, trace.length - 1)}</span>
        </div>

        <p className="lab-explain">
          <strong>What you are watching:</strong> each cycle increments the program counter, reads the instruction at that address,
          decodes it and writes at most one register. A jump (JNZ) simply replaces the next PC — that single feedback path is what
          turns a list of instructions into a loop.
        </p>
      </div>

      <LogicGateLab />
    </div>
  );
}

function LogicGateLab() {
  const [gate, setGate] = useState<Gate>("XOR");
  const [a, setA] = useState(true);
  const [b, setB] = useState(false);
  const output = evaluateGate(gate, a, b);
  const usesB = gate !== "NOT";
  const rows = (usesB ? [false, true] : [false]).flatMap((av) => (usesB ? [false, true] : [false]).map((bv) => ({ a: av, b: bv, out: evaluateGate(gate, av, bv) })));

  return (
    <div className="lab-card">
      <div className="lab-card-head">
        <div>
          <p className="mono-label">Digital logic · gates</p>
          <h4>From transistors to truth tables</h4>
        </div>
        <span className="tag">
          <ToggleLeft size={12} aria-hidden="true" /> Boolean logic
        </span>
      </div>

      <div className="gate-layout">
        <div className="gate-builder">
          <div className="gate-tabs" role="group" aria-label="Logic gate">
            {GATES.map((g) => (
              <button type="button" key={g} className={`chip-btn ${gate === g ? "is-active" : ""}`} aria-pressed={gate === g} onClick={() => setGate(g)}>
                {g}
              </button>
            ))}
          </div>

          <div className="gate-circuit" role="img" aria-label={`${gate} gate with A=${a ? 1 : 0}${usesB ? ` and B=${b ? 1 : 0}` : ""}, output ${output ? 1 : 0}`}>
            <div className="gate-inputs">
              <button type="button" className={`gate-bit ${a ? "is-on" : ""}`} onClick={() => setA((v) => !v)} aria-label={`Toggle input A (currently ${a ? 1 : 0})`}>
                <span className="mono-label">A</span>
                <strong>{a ? 1 : 0}</strong>
              </button>
              {usesB ? (
                <button type="button" className={`gate-bit ${b ? "is-on" : ""}`} onClick={() => setB((v) => !v)} aria-label={`Toggle input B (currently ${b ? 1 : 0})`}>
                  <span className="mono-label">B</span>
                  <strong>{b ? 1 : 0}</strong>
                </button>
              ) : (
                <span className="gate-bit is-disabled" aria-hidden="true">
                  <span className="mono-label">B</span>
                  <strong>—</strong>
                </span>
              )}
            </div>
            <span className="gate-wire" aria-hidden="true" />
            <div className="gate-symbol">
              <span className="mono-label">Gate</span>
              <strong>{gate}</strong>
            </div>
            <span className={`gate-wire ${output ? "is-live" : ""}`} aria-hidden="true" />
            <div className={`gate-output ${output ? "is-on" : ""}`}>
              <span className="mono-label">Out</span>
              <strong>{output ? 1 : 0}</strong>
            </div>
          </div>
          <p className="lab-explain">Click the input bits to toggle them. A lit wire marks a logical 1.</p>
        </div>

        <div className="lab-table-wrap">
          <table className="lab-table gate-table">
            <caption className="mono-label">Truth table · {gate}</caption>
            <thead>
              <tr>
                <th>A</th>
                {usesB && <th>B</th>}
                <th>Out</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const active = r.a === a && (!usesB || r.b === b);
                return (
                  <tr key={`${r.a}-${r.b}`} className={active ? "is-active" : ""}>
                    <td>{r.a ? 1 : 0}</td>
                    {usesB && <td>{r.b ? 1 : 0}</td>}
                    <td><strong>{r.out ? 1 : 0}</strong></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <p className="lab-explain">
        A gate is a physical function from input bits to an output bit. NOT needs one input; the others combine two. XNOR,
        a full adder or a latch can all be built by wiring a handful of these together.
      </p>
    </div>
  );
}
