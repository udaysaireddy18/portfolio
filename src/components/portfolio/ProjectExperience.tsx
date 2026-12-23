"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Banknote,
  CheckCircle2,
  CircleDot,
  Play,
  RotateCcw,
  Send,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import type { Project } from "@/types/content";
import { sampleDataDisclaimer } from "@/config/portfolio";

/* ───────────────────────────── ShareX workflow ───────────────────────────── */

const SHAREX_STEPS = [
  { label: "Browser UI", detail: "A student signs in through the HTML/CSS/JS pages and picks a PDF to share.", log: "POST /api/upload  ·  multipart file + Supabase bearer token" },
  { label: "Express API", detail: "The API validates the session, checks the upload and prepares storage keys.", log: "auth.getUser(jwt) → 200  ·  MIME + size checked" },
  { label: "Storage + DB", detail: "The file goes to the Supabase Storage bucket while metadata is written to Postgres.", log: "storage.from('sharex-files').upload()  ·  insert into files + shares" },
  { label: "Receiver", detail: "A share link lets the receiving student open the file through the receive page.", log: "GET /api/share/:token → signed access to the file" },
  { label: "AI Study layer", detail: "The AI page extracts text and offers study assistance on the shared academic file.", log: "pdf-parse → extracted text → OpenAI SDK study prompt" },
];

function ShareXFlow() {
  const [step, setStep] = useState(0);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    if (!running) return;
    timer.current = window.setInterval(() => {
      setStep((s) => {
        if (s >= SHAREX_STEPS.length - 1) {
          setRunning(false);
          setDone(true);
          return s;
        }
        return s + 1;
      });
    }, 1200);
    return () => {
      if (timer.current) window.clearInterval(timer.current);
    };
  }, [running]);

  const run = () => {
    setStep(0);
    setDone(false);
    setRunning(true);
  };
  const reset = () => {
    setRunning(false);
    setDone(false);
    setStep(0);
  };

  return (
    <div className="exp-panel">
      <div className="exp-head">
        <div>
          <p className="mono-label">Interactive workflow</p>
          <h3>From upload to understanding</h3>
        </div>
        <div className="exp-actions">
          <button type="button" className="btn btn-accent btn-sm" onClick={run} disabled={running}>
            <Play size={14} aria-hidden="true" /> {running ? "Running…" : "Run workflow"}
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={reset} aria-label="Reset workflow">
            <RotateCcw size={14} aria-hidden="true" /> Reset
          </button>
        </div>
      </div>

      <ol className="exp-steps">
        {SHAREX_STEPS.map((s, i) => (
          <li key={s.label} className={`exp-step ${i === step ? "is-current" : ""} ${i < step ? "is-done" : ""}`}>
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setDone(false);
                setStep(i);
              }}
            >
              <span className="exp-step-num">{i < step ? <CheckCircle2 size={14} aria-hidden="true" /> : `0${i + 1}`}</span>
              <span className="exp-step-label">{s.label}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className="exp-detail" aria-live="polite">
        <p>{SHAREX_STEPS[step].detail}</p>
        {done && <p className="exp-done"><CheckCircle2 size={14} aria-hidden="true" /> Simulated flow complete — this is an educational walkthrough, not a live upload.</p>}
      </div>

      <pre className="exp-log" aria-label="Simulated request log">
        {SHAREX_STEPS.slice(0, step + 1).map((s, i) => (
          <span key={s.label} className={i === step ? "is-current" : ""}>
            {`[0${i + 1}] ${s.log}\n`}
          </span>
        ))}
      </pre>
      <p className="exp-footnote">Simulated illustration of the documented repository architecture. No files leave your browser.</p>
    </div>
  );
}

/* ───────────────────────────── Campus Navigator ───────────────────────────── */

const CAMPUS_NODES = {
  gate: { label: "Main Gate", x: 70, y: 220 },
  admin: { label: "Admin Block", x: 210, y: 110 },
  library: { label: "Central Library", x: 370, y: 180 },
  cse: { label: "CSE Block", x: 300, y: 340 },
  labs: { label: "Innovation Labs", x: 560, y: 300 },
  cafe: { label: "Food Court", x: 610, y: 120 },
  hostel: { label: "Hostel Zone", x: 720, y: 390 },
} as const;

type CampusId = keyof typeof CAMPUS_NODES;

const CAMPUS_EDGES: [CampusId, CampusId, number][] = [
  ["gate", "admin", 180],
  ["gate", "cse", 160],
  ["admin", "library", 190],
  ["admin", "cafe", 240],
  ["library", "cse", 140],
  ["library", "labs", 200],
  ["library", "cafe", 190],
  ["cse", "labs", 170],
  ["labs", "hostel", 160],
  ["labs", "cafe", 210],
  ["cafe", "hostel", 250],
];

function shortestPath(start: CampusId, end: CampusId) {
  const dist: Record<string, number> = {};
  const prev: Record<string, CampusId | null> = {};
  const unvisited = new Set<string>();
  (Object.keys(CAMPUS_NODES) as CampusId[]).forEach((id) => {
    dist[id] = Infinity;
    prev[id] = null;
    unvisited.add(id);
  });
  dist[start] = 0;
  while (unvisited.size) {
    let current: string | null = null;
    for (const id of unvisited) if (current === null || dist[id] < dist[current]) current = id;
    if (current === null || dist[current] === Infinity) break;
    unvisited.delete(current);
    if (current === end) break;
    for (const [a, b, w] of CAMPUS_EDGES) {
      const next = a === current ? b : b === current ? a : null;
      if (!next || !unvisited.has(next)) continue;
      const alt = dist[current] + w;
      if (alt < dist[next]) {
        dist[next] = alt;
        prev[next] = current as CampusId;
      }
    }
  }
  const path: CampusId[] = [];
  let cursor: CampusId | null = end;
  while (cursor) {
    path.unshift(cursor);
    cursor = prev[cursor];
  }
  return { path: path[0] === start ? path : [], distance: dist[end] };
}

function CampusMap() {
  const [start, setStart] = useState<CampusId>("gate");
  const [end, setEnd] = useState<CampusId>("labs");
  const { path, distance } = useMemo(() => shortestPath(start, end), [start, end]);
  const pathEdges = useMemo(() => {
    const set = new Set<string>();
    for (let i = 0; i < path.length - 1; i++) set.add([path[i], path[i + 1]].sort().join("|"));
    return set;
  }, [path]);

  return (
    <div className="exp-panel">
      <div className="exp-head">
        <div>
          <p className="mono-label">Proposed concept · synthetic campus</p>
          <h3>AR/3D Campus Navigator</h3>
        </div>
        <div className="exp-controls-inline">
          <label className="exp-select">
            <span className="mono-label">From</span>
            <select className="select" value={start} onChange={(e) => setStart(e.target.value as CampusId)}>
              {(Object.keys(CAMPUS_NODES) as CampusId[]).map((id) => (
                <option key={id} value={id}>{CAMPUS_NODES[id].label}</option>
              ))}
            </select>
          </label>
          <label className="exp-select">
            <span className="mono-label">To</span>
            <select className="select" value={end} onChange={(e) => setEnd(e.target.value as CampusId)}>
              {(Object.keys(CAMPUS_NODES) as CampusId[]).map((id) => (
                <option key={id} value={id}>{CAMPUS_NODES[id].label}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="exp-map-wrap">
        <svg viewBox="0 0 800 470" className="exp-map" role="img" aria-label={`Synthetic campus map route from ${CAMPUS_NODES[start].label} to ${CAMPUS_NODES[end].label}`}>
          <defs>
            <pattern id="campusGrid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="var(--line)" strokeWidth="1" />
            </pattern>
            <filter id="routeGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          <rect width="800" height="470" fill="url(#campusGrid)" opacity="0.55" />
          {CAMPUS_EDGES.map(([a, b, w]) => {
            const active = pathEdges.has([a, b].sort().join("|"));
            return (
              <g key={`${a}-${b}`}>
                <line
                  x1={CAMPUS_NODES[a].x}
                  y1={CAMPUS_NODES[a].y}
                  x2={CAMPUS_NODES[b].x}
                  y2={CAMPUS_NODES[b].y}
                  stroke={active ? "#8de8ff" : "var(--line-strong)"}
                  strokeWidth={active ? 4 : 1.5}
                  strokeDasharray={active ? "none" : "4 6"}
                  filter={active ? "url(#routeGlow)" : undefined}
                  strokeLinecap="round"
                />
                <text
                  x={(CAMPUS_NODES[a].x + CAMPUS_NODES[b].x) / 2}
                  y={(CAMPUS_NODES[a].y + CAMPUS_NODES[b].y) / 2 - 7}
                  textAnchor="middle"
                  fontSize="10"
                  fill="var(--faint)"
                  fontFamily="var(--font-mono)"
                >
                  {w}m
                </text>
              </g>
            );
          })}
          {(Object.keys(CAMPUS_NODES) as CampusId[]).map((id) => {
            const n = CAMPUS_NODES[id];
            const onPath = path.includes(id);
            const isEnd = id === start || id === end;
            return (
              <g key={id}>
                <circle cx={n.x} cy={n.y} r={isEnd ? 15 : onPath ? 11 : 9} fill={isEnd ? "#6366f1" : onPath ? "#8de8ff" : "var(--bg-elevated)"} stroke={onPath ? "#f5f5f7" : "var(--line-strong)"} strokeWidth="1.5" />
                <text x={n.x} y={n.y + 4} textAnchor="middle" fontSize="9" fontWeight="600" fill={isEnd ? "#fff" : onPath ? "#050505" : "var(--muted)"}>
                  {id.slice(0, 1).toUpperCase()}
                </text>
                <text x={n.x} y={n.y + 30} textAnchor="middle" fontSize="11" fill="var(--fg-soft)" fontFamily="var(--font-display)">
                  {n.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="exp-result">
        <p>
          <CircleDot size={14} aria-hidden="true" />
          {path.length > 0 ? (
            <>
              <strong>Shortest path (Dijkstra):</strong> {path.map((id) => CAMPUS_NODES[id].label).join(" → ")}
            </>
          ) : (
            "No route found."
          )}
        </p>
        <span className="tag">≈ {distance} m · synthetic</span>
      </div>
      <p className="exp-footnote">Synthetic campus graph for demonstrating pathfinding. No real or AR build exists yet — {sampleDataDisclaimer}</p>
    </div>
  );
}

/* ───────────────────────────── SafeRoad AI ───────────────────────────── */

type Hazard = { id: number; type: string; severity: "Low" | "Medium" | "High"; zone: string; x: number; y: number };

const ROAD_ZONES = [
  { id: "north", label: "North arterial road", x: 150, y: 110 },
  { id: "market", label: "Market junction", x: 420, y: 200 },
  { id: "bridge", label: "Old bridge approach", x: 620, y: 120 },
  { id: "school", label: "School zone", x: 240, y: 350 },
  { id: "bypass", label: "Ring-road bypass", x: 570, y: 350 },
];

const SEED_REPORTS: Hazard[] = [
  { id: 1, type: "Pothole", severity: "High", zone: "market", x: 420, y: 200 },
  { id: 2, type: "Poor lighting", severity: "Medium", zone: "bridge", x: 620, y: 120 },
  { id: 3, type: "Pothole", severity: "Medium", zone: "school", x: 240, y: 350 },
  { id: 4, type: "Missing sign", severity: "Low", zone: "north", x: 150, y: 110 },
  { id: 5, type: "Pothole", severity: "High", zone: "bypass", x: 570, y: 350 },
  { id: 6, type: "Poor lighting", severity: "High", zone: "market", x: 430, y: 230 },
];

function RoadReports() {
  const [reports, setReports] = useState<Hazard[]>(SEED_REPORTS);
  const [type, setType] = useState("Pothole");
  const [severity, setSeverity] = useState<Hazard["severity"]>("Medium");
  const [zone, setZone] = useState("north");

  const addReport = (e: React.FormEvent) => {
    e.preventDefault();
    const z = ROAD_ZONES.find((r) => r.id === zone) ?? ROAD_ZONES[0];
    setReports((prev) => [
      ...prev,
      { id: (prev[prev.length - 1]?.id ?? 0) + 1, type, severity, zone, x: z.x + (prev.length % 3) * 16 - 16, y: z.y + (prev.length % 2) * 14 },
    ]);
  };

  const hotspots = useMemo(() => {
    const map = new Map<string, number>();
    reports.forEach((r) => map.set(r.zone, (map.get(r.zone) ?? 0) + (r.severity === "High" ? 3 : r.severity === "Medium" ? 2 : 1)));
    return [...map.entries()].map(([id, score]) => ({ zone: ROAD_ZONES.find((z) => z.id === id)?.label ?? id, score })).sort((a, b) => b.score - a.score);
  }, [reports]);
  const maxScore = hotspots[0]?.score ?? 1;
  const sevColor: Record<Hazard["severity"], string> = { High: "#ef6f6f", Medium: "#f0b35a", Low: "#8de8ff" };

  return (
    <div className="exp-panel">
      <div className="exp-head">
        <div>
          <p className="mono-label">Concept demo · synthetic reports</p>
          <h3>SafeRoad AI · hazard heat</h3>
        </div>
      </div>
      <div className="exp-map-wrap">
        <svg viewBox="0 0 800 470" className="exp-map" role="img" aria-label="Synthetic road hazard map">
          <path d="M40 120 C 200 80, 300 240, 460 190 S 680 100, 770 150" fill="none" stroke="var(--line-strong)" strokeWidth="14" strokeLinecap="round" opacity="0.4" />
          <path d="M120 420 C 200 300, 300 360, 440 330 S 640 300, 720 420" fill="none" stroke="var(--line-strong)" strokeWidth="10" strokeLinecap="round" opacity="0.35" />
          <line x1="420" y1="200" x2="570" y2="350" stroke="var(--line-strong)" strokeWidth="6" opacity="0.35" />
          {ROAD_ZONES.map((z) => (
            <text key={z.id} x={z.x} y={z.y - 22} textAnchor="middle" fontSize="10.5" fill="var(--faint)" fontFamily="var(--font-mono)">
              {z.label.toUpperCase()}
            </text>
          ))}
          {reports.map((r) => (
            <g key={r.id}>
              <circle cx={r.x} cy={r.y} r={r.severity === "High" ? 15 : r.severity === "Medium" ? 11 : 8} fill={sevColor[r.severity]} opacity="0.22" />
              <circle cx={r.x} cy={r.y} r={r.severity === "High" ? 7 : r.severity === "Medium" ? 5.5 : 4} fill={sevColor[r.severity]} />
            </g>
          ))}
        </svg>
      </div>
      <form className="exp-form-row" onSubmit={addReport}>
        <label className="exp-select">
          <span className="mono-label">Hazard</span>
          <select className="select" value={type} onChange={(e) => setType(e.target.value)}>
            {["Pothole", "Poor lighting", "Missing sign", "Waterlogging"].map((t) => (<option key={t}>{t}</option>))}
          </select>
        </label>
        <label className="exp-select">
          <span className="mono-label">Severity</span>
          <select className="select" value={severity} onChange={(e) => setSeverity(e.target.value as Hazard["severity"])}>
            {["Low", "Medium", "High"].map((s) => (<option key={s}>{s}</option>))}
          </select>
        </label>
        <label className="exp-select exp-select-wide">
          <span className="mono-label">Area</span>
          <select className="select" value={zone} onChange={(e) => setZone(e.target.value)}>
            {ROAD_ZONES.map((z) => (<option key={z.id} value={z.id}>{z.label}</option>))}
          </select>
        </label>
        <button type="submit" className="btn btn-accent btn-sm"><Send size={14} aria-hidden="true" /> Add synthetic report</button>
      </form>
      <div className="exp-hotspots">
        {hotspots.slice(0, 3).map((h) => (
          <div key={h.zone} className="exp-hotspot">
            <span>{h.zone}</span>
            <div className="exp-bar"><span style={{ width: `${Math.round((h.score / maxScore) * 100)}%` }} /></div>
            <span className="mono-label">risk {h.score}</span>
          </div>
        ))}
      </div>
      <p className="exp-footnote">Demonstration of clustering reported hazards by area. No classifier or real reports are running here — {sampleDataDisclaimer}</p>
    </div>
  );
}

/* ───────────────────────────── Matrix OS prototype ───────────────────────────── */

const MATRIX_HELP = [
  "help        — list available commands",
  "ps          — show simulated process table",
  "sched       — run a simulated Round-Robin trace",
  "ls          — list the virtual file system",
  "mem         — show simulated memory pages",
  "clear       — clear the screen",
];

function MatrixTerminal() {
  const [lines, setLines] = useState<string[]>([
    "Matrix OS · educational simulation (not the C++ program)",
    "Type `help` to explore the simulated subsystems.",
  ]);
  const [cmd, setCmd] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [lines]);

  const run = (e: React.FormEvent) => {
    e.preventDefault();
    const input = cmd.trim();
    if (!input) return;
    const out: string[] = [`matrix:~$ ${input}`];
    const [head] = input.toLowerCase().split(/\s+/);
    switch (head) {
      case "help":
        out.push(...MATRIX_HELP);
        break;
      case "ps":
        out.push("PID  NAME       STATE     PRIORITY  BURST");
        out.push("001  init       running   0         1");
        out.push("014  shell      ready     2         4");
        out.push("027  notes.exe  ready     5         7");
        out.push("031  sync       waiting   3         3");
        break;
      case "sched": {
        const procs = [
          { name: "shell", burst: 4 },
          { name: "notes", burst: 7 },
          { name: "sync", burst: 3 },
        ];
        const quantum = 2;
        const queue = procs.map((p) => ({ ...p }));
        const trace: string[] = [];
        let t = 0;
        while (queue.length) {
          const p = queue.shift()!;
          const slice = Math.min(quantum, p.burst);
          trace.push(`t=${t}→${t + slice}  ${p.name}  [quantum ${quantum}]`);
          t += slice;
          p.burst -= slice;
          if (p.burst > 0) queue.push(p);
        }
        out.push("Round-Robin trace (quantum = 2):", ...trace, `total simulated time = ${t}`);
        break;
      }
      case "ls":
        out.push("/");
        out.push("├── home/");
        out.push("│   └── uday/notes.txt");
        out.push("├── etc/scheduler.conf");
        out.push("└── var/log/boot.log");
        break;
      case "mem":
        out.push("Frame  Page  Owner    State");
        out.push("  0     1    kernel   resident");
        out.push("  1     4    shell    resident");
        out.push("  2     7    notes    resident");
        out.push("  3     9    sync     swapped");
        break;
      case "clear":
        setLines([]);
        setCmd("");
        return;
      default:
        out.push(`matrix: command not found: ${head}. Type \`help\`.`);
    }
    setLines((prev) => [...prev, ...out]);
    setCmd("");
  };

  return (
    <div className="exp-panel">
      <div className="exp-head">
        <div>
          <p className="mono-label">Educational simulation</p>
          <h3>Matrix Operating System · terminal preview</h3>
        </div>
        <form className="exp-inline" onSubmit={run}>
          <label htmlFor="matrix-input" className="sr-only">Simulated Matrix OS command</label>
          <input id="matrix-input" className="input exp-inline-input" value={cmd} onChange={(e) => setCmd(e.target.value)} placeholder="help" autoComplete="off" spellCheck={false} />
          <button type="submit" className="btn btn-accent btn-sm">Run</button>
        </form>
      </div>
      <div className="exp-terminal" role="log" aria-live="polite">
        {lines.map((line, i) => (
          <div key={i} className={line.startsWith("matrix:~$") ? "is-cmd" : ""}>{line}</div>
        ))}
        <div ref={endRef} />
      </div>
      <p className="exp-footnote">This preview is a browser-based teaching simulation of the Matrix OS idea — the C++ project itself is still in development and has no public repository yet.</p>
    </div>
  );
}

/* ───────────────────────────── Bank Management System ───────────────────────────── */

const SEED_ACCOUNTS = [
  { id: "ACC-1001", name: "A. Sharma", type: "Savings", balance: 24500 },
  { id: "ACC-1002", name: "R. Verma", type: "Current", balance: 61200 },
  { id: "ACC-1003", name: "S. Nair", type: "Savings", balance: 8700 },
];

function BankLedger() {
  const [accounts, setAccounts] = useState(SEED_ACCOUNTS);
  const [from, setFrom] = useState("ACC-1001");
  const [to, setTo] = useState("ACC-1002");
  const [amount, setAmount] = useState("2500");
  const [ledger, setLedger] = useState<{ id: number; text: string; ok: boolean }[]>([
    { id: 1, text: "Ledger ready · synthetic balances loaded", ok: true },
  ]);
  const [error, setError] = useState("");

  const transfer = (e: React.FormEvent) => {
    e.preventDefault();
    const value = Number(amount);
    setError("");
    const nextId = (ledger[ledger.length - 1]?.id ?? 0) + 1;
    if (from === to) return fail("Choose two different accounts.", nextId);
    if (!Number.isFinite(value) || value <= 0) return fail("Enter a positive amount.", nextId);
    const sender = accounts.find((a) => a.id === from);
    if (!sender || sender.balance < value) return fail("Insufficient balance — the transfer is rejected.", nextId);
    setAccounts((prev) =>
      prev.map((a) => (a.id === from ? { ...a, balance: a.balance - value } : a.id === to ? { ...a, balance: a.balance + value } : a)),
    );
    const receiver = accounts.find((a) => a.id === to);
    setLedger((prev) => [...prev, { id: nextId, text: `Transfer OK: ₹${value.toLocaleString("en-IN")} · ${sender.name} → ${receiver?.name}`, ok: true }]);
    function fail(message: string, id: number) {
      setError(message);
      setLedger((prev) => [...prev, { id, text: `Transfer rejected: ${message}`, ok: false }]);
    }
  };

  return (
    <div className="exp-panel">
      <div className="exp-head">
        <div>
          <p className="mono-label">Completed DBMS project · synthetic playground</p>
          <h3>SecureBank · transfer ledger</h3>
        </div>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setAccounts(SEED_ACCOUNTS); setLedger([{ id: 1, text: "Ledger reset", ok: true }]); setError(""); }}>
          <RotateCcw size={14} aria-hidden="true" /> Reset balances
        </button>
      </div>

      <div className="bank-accounts">
        {accounts.map((a) => (
          <div key={a.id} className={`bank-account ${a.id === from ? "is-from" : ""} ${a.id === to ? "is-to" : ""}`}>
            <span className="mono-label">{a.id} · {a.type}</span>
            <strong>{a.name}</strong>
            <span className="bank-balance">₹{a.balance.toLocaleString("en-IN")}</span>
          </div>
        ))}
      </div>

      <form className="exp-form-row" onSubmit={transfer}>
        <label className="exp-select">
          <span className="mono-label">From account</span>
          <select className="select" value={from} onChange={(e) => setFrom(e.target.value)}>
            {accounts.map((a) => (<option key={a.id} value={a.id}>{a.id} · {a.name}</option>))}
          </select>
        </label>
        <label className="exp-select">
          <span className="mono-label">To account</span>
          <select className="select" value={to} onChange={(e) => setTo(e.target.value)}>
            {accounts.map((a) => (<option key={a.id} value={a.id}>{a.id} · {a.name}</option>))}
          </select>
        </label>
        <label className="exp-select">
          <span className="mono-label">Amount (₹)</span>
          <input className="input" type="number" min="1" step="100" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </label>
        <button type="submit" className="btn btn-accent btn-sm"><Banknote size={14} aria-hidden="true" /> Transfer</button>
      </form>
      {error && <p className="exp-error" role="alert"><TriangleAlert size={14} aria-hidden="true" /> {error}</p>}

      <div className="exp-ledger" role="log" aria-live="polite">
        {[...ledger].reverse().slice(0, 5).map((l) => (
          <p key={l.id} className={l.ok ? "is-ok" : "is-bad"}>
            {l.ok ? <CheckCircle2 size={13} aria-hidden="true" /> : <TriangleAlert size={13} aria-hidden="true" />} {l.text}
          </p>
        ))}
      </div>
      <p className="exp-footnote">
        In the real project these transfers run through Express endpoints and Supabase stored functions protected by RLS. This browser demo uses synthetic in-memory balances.
      </p>
    </div>
  );
}

/* ───────────────────────────── Personal Finance Insights ───────────────────────────── */

const FIN_TX = [
  { month: "Jan", category: "Food", amount: 4200 },
  { month: "Jan", category: "Transport", amount: 1800 },
  { month: "Jan", category: "Books", amount: 2600 },
  { month: "Jan", category: "Subscriptions", amount: 900 },
  { month: "Feb", category: "Food", amount: 3900 },
  { month: "Feb", category: "Transport", amount: 2100 },
  { month: "Feb", category: "Books", amount: 1200 },
  { month: "Feb", category: "Subscriptions", amount: 900 },
  { month: "Mar", category: "Food", amount: 5100 },
  { month: "Mar", category: "Transport", amount: 1700 },
  { month: "Mar", category: "Books", amount: 600 },
  { month: "Mar", category: "Subscriptions", amount: 1100 },
];
const FIN_COLORS: Record<string, string> = { Food: "#6366f1", Transport: "#8de8ff", Books: "#f0b35a", Subscriptions: "#a78bfa" };

function FinanceDashboard() {
  const [month, setMonth] = useState("All");
  const rows = month === "All" ? FIN_TX : FIN_TX.filter((t) => t.month === month);
  const totals = useMemo(() => {
    const map = new Map<string, number>();
    rows.forEach((r) => map.set(r.category, (map.get(r.category) ?? 0) + r.amount));
    return [...map.entries()].map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount);
  }, [rows]);
  const grand = totals.reduce((sum, t) => sum + t.amount, 0);
  const top = totals[0];
  const months = ["All", "Jan", "Feb", "Mar"];

  return (
    <div className="exp-panel">
      <div className="exp-head">
        <div>
          <p className="mono-label">Concept demo · synthetic transactions</p>
          <h3>Personal Finance Insights</h3>
        </div>
        <div className="exp-seg" role="group" aria-label="Filter by month">
          {months.map((m) => (
            <button key={m} type="button" className={month === m ? "is-active" : ""} aria-pressed={month === m} onClick={() => setMonth(m)}>
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="fin-grid">
        <div className="fin-chart" role="img" aria-label={`Spending by category for ${month}: ${totals.map((t) => `${t.category} ₹${t.amount}`).join(", ")}`}>
          {totals.map((t) => (
            <div key={t.category} className="fin-bar-col">
              <span className="fin-value">₹{Math.round(t.amount / 100) / 10}k</span>
              <div className="fin-bar-track">
                <span className="fin-bar-fill" style={{ height: `${(t.amount / (totals[0]?.amount ?? 1)) * 100}%`, background: FIN_COLORS[t.category] }} />
              </div>
              <span className="fin-cat">{t.category}</span>
            </div>
          ))}
        </div>
        <div className="fin-insight">
          <p className="mono-label">Plain-language insight</p>
          {top ? (
            <p>
              <strong>{top.category}</strong> is the largest category for {month === "All" ? "Jan–Mar" : month} at{" "}
              <strong>₹{top.amount.toLocaleString("en-IN")}</strong> — {Math.round((top.amount / grand) * 100)}% of the ₹{grand.toLocaleString("en-IN")} total.{" "}
              {month === "All"
                ? `Food spending peaked in ${FIN_TX.filter((t) => t.category === "Food").sort((a, b) => b.amount - a.amount)[0].month} and every insight can be traced back to the transactions it came from.`
                : "Switch months to compare how the same categories move."}
            </p>
          ) : (
            <p>No transactions in this period.</p>
          )}
          <div className="fin-legend">
            {Object.entries(FIN_COLORS).map(([name, color]) => (
              <span key={name}><i style={{ background: color }} /> {name}</span>
            ))}
          </div>
        </div>
      </div>
      <p className="exp-footnote">Synthetic sample data for demonstrating explainable spending insights — the project is a concept with no public repository yet.</p>
    </div>
  );
}

/* ───────────────────────────── dispatcher ───────────────────────────── */

export default function ProjectExperience({ experience, title }: { experience: Project["experience"]; title: string }) {
  const body = (() => {
    switch (experience) {
      case "sharex-flow":
        return <ShareXFlow />;
      case "campus-map":
        return <CampusMap />;
      case "road-reports":
        return <RoadReports />;
      case "matrix-terminal":
        return <MatrixTerminal />;
      case "bank-ledger":
        return <BankLedger />;
      case "finance-dashboard":
        return <FinanceDashboard />;
      default:
        return null;
    }
  })();

  return (
    <section className="project-experience" aria-label={`Interactive demonstration for ${title}`}>
      <div className="exp-banner">
        <ShieldCheck size={15} aria-hidden="true" />
        <span>Interactive demonstration · clearly labelled simulations, synthetic data where stated</span>
      </div>
      {body}
    </section>
  );
}
