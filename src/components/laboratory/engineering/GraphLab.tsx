"use client";
import { useMemo, useRef, useState } from "react";
import { graphInfo, runGraph, type GEdge, type GNode, type GraphAlgo } from "@/lib/algorithms/graph";
import { usePlayer } from "@/hooks";
import { Button, Select, Slider, Tabs } from "@/components/ui";
import { PlayerBar } from "../PlayerBar";
const N0: GNode[] = [["A", 90, 220], ["B", 230, 90], ["C", 240, 340], ["D", 400, 210], ["E", 540, 80], ["F", 560, 350], ["G", 710, 210]].map(([id, x, y]) => ({ id: String(id), x: +x, y: +y }));
const E0: GEdge[] = [["A", "B", 4], ["A", "C", 3], ["B", "D", 5], ["C", "D", 6], ["B", "E", 9], ["D", "E", 4], ["D", "F", 5], ["C", "F", 11], ["E", "G", 5], ["F", "G", 4]].map(([a, b, w]) => ({ a: String(a), b: String(b), w: +w }));
export default function GraphLab() {
  const [nodes, setNodes] = useState(N0), [edges, setEdges] = useState(E0), [algo, setAlgo] = useState<GraphAlgo>("dijkstra"), [start, setStart] = useState("A"), [goal, setGoal] = useState("G");
  const [tool, setTool] = useState<"move" | "node" | "edge" | "delete">("move"), [pick, setPick] = useState<string | null>(null), [weight, setWeight] = useState(5), [from, setFrom] = useState("A"), [to, setTo] = useState("D");
  const svg = useRef<SVGSVGElement>(null), drag = useRef<string | null>(null);
  const steps = useMemo(() => runGraph(algo, nodes, edges, start, goal), [algo, nodes, edges, start, goal]);
  const p = usePlayer(steps.length, steps), s = steps[p.i], by = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const pt = (e: React.PointerEvent | React.MouseEvent) => { const r = svg.current!.getBoundingClientRect(); return { x: Math.round(Math.max(20, Math.min(780, ((e.clientX - r.left) / r.width) * 800))), y: Math.round(Math.max(20, Math.min(410, ((e.clientY - r.top) / r.height) * 430))) }; };
  const addNode = (x: number, y: number) => { const id = "ABCDEFGHIJKLMNOP".split("").find((c) => !by[c]); if (id) setNodes([...nodes, { id, x, y }]); };
  const connect = (a: string, b: string) => { if (a !== b) setEdges([...edges.filter((e) => !((e.a === a && e.b === b) || (e.a === b && e.b === a))), { a, b, w: weight }]); };
  const drop = (id: string) => { if (nodes.length <= 2) return; const rest = nodes.filter((n) => n.id !== id); setNodes(rest); setEdges(edges.filter((e) => e.a !== id && e.b !== id)); if (start === id) setStart(rest[0].id); if (goal === id) setGoal(rest.at(-1)!.id); };
  const onNode = (id: string) => { if (tool === "delete") drop(id); if (tool === "edge") { if (pick && pick !== id) { connect(pick, id); setPick(null); } else setPick(pick === id ? null : id); } };
  const onPath = (a: string, b: string) => s.path.some((x, i) => i && ((x === b && s.path[i - 1] === a) || (x === a && s.path[i - 1] === b)));
  const ids = nodes.map((n) => n.id);
  return (
    <div>
      <Tabs label="Algorithm" value={algo} onChange={setAlgo} tabs={[{ id: "bfs", name: "BFS" }, { id: "dfs", name: "DFS" }, { id: "dijkstra", name: "Dijkstra" }, { id: "astar", name: "A*" }]} />
      <div className="grid lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0 border-line p-4 sm:p-6 lg:border-r">
          <div role="group" aria-label="Edit the graph" className="mb-3 flex flex-wrap gap-2">{(["move", "node", "edge", "delete"] as const).map((t) => <Button key={t} sm aria-pressed={tool === t} onClick={() => { setTool(t); setPick(null); }}>{{ move: "Move", node: "Add node", edge: "Connect", delete: "Delete" }[t]}</Button>)}</div>
          <svg ref={svg} viewBox="0 0 800 430" className="w-full border border-line bg-bg" style={{ touchAction: tool === "move" ? "none" : "manipulation" }} role="group" aria-label={`Graph with ${nodes.length} nodes and ${edges.length} edges`}
            onClick={(e) => { if (tool === "node" && e.target === svg.current) { const q = pt(e); addNode(q.x, q.y); } }}
            onPointerMove={(e) => { if (!drag.current) return; const q = pt(e); setNodes((ns) => ns.map((n) => (n.id === drag.current ? { ...n, ...q } : n))); }} onPointerUp={() => { drag.current = null; }} onPointerLeave={() => { drag.current = null; }}>
            {edges.map((e) => { const a = by[e.a], b = by[e.b], path = onPath(e.a, e.b), hot = s.edge && ((s.edge[0] === e.a && s.edge[1] === e.b) || (s.edge[0] === e.b && s.edge[1] === e.a)); return (
              <g key={e.a + e.b} onClick={() => { if (tool === "delete") setEdges(edges.filter((x) => x !== e)); }}><line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="transparent" strokeWidth="18" /><line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={path ? "var(--accent)" : hot ? "var(--indigo)" : "var(--mute)"} strokeWidth={path ? 5 : hot ? 4 : 1.2} />
                <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 8} textAnchor="middle" fontSize="16" fontFamily="var(--font-mono)" fill="var(--fg2)" stroke="var(--bg)" strokeWidth="5" paintOrder="stroke">{e.w}</text></g>); })}
            {nodes.map((n) => { const cur = s.current === n.id, vis = s.visited.includes(n.id), fr = s.frontier.includes(n.id), path = s.path.includes(n.id), d = s.dist[n.id]; return (
              <g key={n.id} transform={`translate(${n.x},${n.y})`} style={{ cursor: "pointer" }} onClick={() => onNode(n.id)} onPointerDown={() => { if (tool === "move") drag.current = n.id; }}>
                <circle r="23" fill={path ? "var(--accent)" : cur ? "var(--indigo)" : vis ? "var(--fg2)" : "var(--bg1)"} stroke={pick === n.id ? "var(--accent)" : fr ? "var(--indigo)" : "var(--fg2)"} strokeWidth={pick === n.id || fr ? 4 : 1.2} /><text textAnchor="middle" dy="6" fontSize="17" fontWeight="600" fontFamily="var(--font-display)" fill={path || vis ? "var(--bg)" : "var(--fg)"} style={{ pointerEvents: "none" }}>{n.id}</text>
                {d !== undefined && <text textAnchor="middle" y="43" fontSize="15" fontFamily="var(--font-mono)" fill="var(--accent)" stroke="var(--bg)" strokeWidth="4" paintOrder="stroke">{d}</text>}</g>); })}
          </svg>
          <p className="mt-4 min-h-7 text-fg" aria-live={p.playing ? "off" : "polite"}>{s.note}{s.path.length > 0 && `: ${s.path.join(" → ")}`}</p>
          <div className="mt-5"><PlayerBar p={p} length={steps.length} max={12} /></div>
        </div>
        <div className="space-y-6 p-4 sm:p-7">
          <div><h3 className="text-xl">{graphInfo[algo].name}</h3><p className="mt-2 text-[0.9375rem]">{graphInfo[algo].idea}</p><p className="mt-2 text-sm text-mute">{graphInfo[algo].cost}</p></div>
          <dl className="space-y-2 text-[0.9375rem]"><div className="flex justify-between gap-4"><dt>{algo === "dfs" ? "Stack" : algo === "bfs" ? "Queue" : "Priority queue"}</dt><dd className="tech text-fg">{s.frontier.join(" ") || "empty"}</dd></div><div className="flex justify-between gap-4"><dt>Visited</dt><dd className="tech text-fg">{s.visited.join(" ") || "none"}</dd></div></dl>
          <div className="grid grid-cols-2 gap-3"><Select label="Start" value={start} options={ids} onChange={setStart} /><Select label="Goal" value={goal} options={ids} onChange={setGoal} /></div>
          <fieldset className="space-y-3 border-t border-line pt-5"><legend className="sr-only">Add an edge</legend><div className="grid grid-cols-2 gap-3"><Select label="Connect" value={by[from] ? from : ids[0]} options={ids} onChange={setFrom} /><Select label="To" value={by[to] ? to : ids[1]} options={ids} onChange={setTo} /></div><Slider label="Weight" min={1} max={20} value={weight} onChange={setWeight} /><div className="flex flex-wrap gap-2"><Button sm onClick={() => connect(by[from] ? from : ids[0], by[to] ? to : ids[1])}>Set edge</Button><Button sm disabled={nodes.length >= 14} onClick={() => addNode(120 + ((nodes.length * 137) % 560), 60 + ((nodes.length * 89) % 310))}>Add node</Button><Button sm onClick={() => { setNodes(N0); setEdges(E0); setStart("A"); setGoal("G"); }}>Restore</Button></div></fieldset>
        </div>
      </div>
    </div>
  );
}
