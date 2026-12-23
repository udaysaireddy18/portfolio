"use client";

import { useMemo, useState } from "react";
import { Play, Route } from "lucide-react";
import { SAMPLE_GRAPH, runGraph, type GraphAlgo } from "@/lib/labs/algorithms";

const ALGOS: { id: GraphAlgo; label: string; blurb: string }[] = [
  { id: "bfs", label: "BFS", blurb: "Explores in rings of increasing hop count with a queue — finds the fewest-edges path." },
  { id: "dfs", label: "DFS", blurb: "Dives as deep as possible with a stack before backtracking — good for reachability." },
  { id: "dijkstra", label: "Dijkstra", blurb: "Repeatedly settles the reachable node with the lowest known cost — shortest weighted path." },
  { id: "astar", label: "A*", blurb: "Dijkstra plus a distance heuristic — shortest weighted path while steering toward the goal." },
];

export default function GraphLab() {
  const [algo, setAlgo] = useState<GraphAlgo>("dijkstra");
  const [start, setStart] = useState("A");
  const [goal, setGoal] = useState("H");
  const [runCount, setRunCount] = useState(1);

  const result = useMemo(() => runGraph(SAMPLE_GRAPH, start, goal, algo), [algo, start, goal]);
  const visited = new Set(result.visitedOrder);
  const onPath = new Set(result.path);
  const nodeById = Object.fromEntries(SAMPLE_GRAPH.nodes.map((n) => [n.id, n]));
  const meta = ALGOS.find((a) => a.id === algo) ?? ALGOS[0];

  const pathEdges = new Set<string>();
  for (let i = 0; i < result.path.length - 1; i++) {
    pathEdges.add(`${result.path[i]}-${result.path[i + 1]}`);
    pathEdges.add(`${result.path[i + 1]}-${result.path[i]}`);
  }

  return (
    <div className="lab-card">
      <div className="lab-card-head">
        <div>
          <p className="mono-label">Algorithms · graph traversal</p>
          <h4>Find a route across the teaching graph</h4>
        </div>
        <span className="tag">
          <Route size={12} aria-hidden="true" /> {SAMPLE_GRAPH.nodes.length} nodes · {SAMPLE_GRAPH.edges.length} edges
        </span>
      </div>

      <div className="graph-layout">
        <div className="graph-canvas-wrap">
          <svg className="graph-canvas" viewBox="0 0 860 440" role="img" aria-label={`Graph with ${SAMPLE_GRAPH.nodes.length} nodes. ${result.path.length ? `Best path: ${result.path.join(" to ")}` : "No path found"}`}>
            {SAMPLE_GRAPH.edges.map((e) => {
              const a = nodeById[e.from];
              const b = nodeById[e.to];
              const active = pathEdges.has(`${e.from}-${e.to}`);
              return (
                <g key={`${e.from}-${e.to}`} className={active ? "graph-edge is-active" : "graph-edge"}>
                  <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
                  <rect x={(a.x + b.x) / 2 - 13} y={(a.y + b.y) / 2 - 11} width="26" height="20" rx="10" className="graph-weight-bg" />
                  <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 + 4} textAnchor="middle" className="graph-weight">
                    {e.weight}
                  </text>
                </g>
              );
            })}
            {SAMPLE_GRAPH.nodes.map((n) => {
              const cls = [
                "graph-node",
                n.id === start ? "is-start" : "",
                n.id === goal ? "is-goal" : "",
                onPath.has(n.id) ? "is-path" : "",
                visited.has(n.id) && !onPath.has(n.id) ? "is-visited" : "",
              ].join(" ");
              return (
                <g key={n.id} className={cls}>
                  <circle cx={n.x} cy={n.y} r="24" />
                  <text x={n.x} y={n.y + 5} textAnchor="middle">{n.id}</text>
                  {n.id === start && <text x={n.x} y={n.y - 32} textAnchor="middle" className="graph-node-tag">START</text>}
                  {n.id === goal && n.id !== start && <text x={n.x} y={n.y - 32} textAnchor="middle" className="graph-node-tag">GOAL</text>}
                </g>
              );
            })}
          </svg>
          <p className="graph-legend mono-label">Edge numbers are weights (sample units). Layout distances are visual only.</p>
        </div>

        <div className="graph-controls">
          <label className="lab-field">
            <span className="mono-label">Algorithm</span>
            <select className="select" value={algo} onChange={(e) => setAlgo(e.target.value as GraphAlgo)}>
              {ALGOS.map((a) => (
                <option key={a.id} value={a.id}>{a.label}</option>
              ))}
            </select>
          </label>
          <div className="lab-form-row">
            <label className="lab-field lab-grow">
              <span className="mono-label">Start</span>
              <select className="select" value={start} onChange={(e) => setStart(e.target.value)}>
                {SAMPLE_GRAPH.nodes.map((n) => (
                  <option key={n.id} value={n.id}>{n.id}</option>
                ))}
              </select>
            </label>
            <label className="lab-field lab-grow">
              <span className="mono-label">Goal</span>
              <select className="select" value={goal} onChange={(e) => setGoal(e.target.value)}>
                {SAMPLE_GRAPH.nodes.map((n) => (
                  <option key={n.id} value={n.id}>{n.id}</option>
                ))}
              </select>
            </label>
          </div>
          <button type="button" className="btn btn-accent btn-sm" onClick={() => setRunCount((n) => n + 1)}>
            <Play size={14} aria-hidden="true" /> Run {meta.label}
          </button>

          <div className="graph-result" aria-live="polite" key={runCount}>
            <p className="mono-label">{meta.label} result</p>
            <p className="graph-path">
              {result.path.length > 0 ? (
                result.path.map((id, i) => (
                  <span key={`${id}-${i}`}>
                    <strong>{id}</strong>
                    {i < result.path.length - 1 && <span aria-hidden="true"> → </span>}
                  </span>
                ))
              ) : (
                <em>No route exists between {start} and {goal}.</em>
              )}
            </p>
            <dl className="graph-stats">
              <div>
                <dt className="mono-label">Total cost</dt>
                <dd>{result.cost === null ? "—" : result.cost}</dd>
              </div>
              <div>
                <dt className="mono-label">Nodes settled</dt>
                <dd>{result.visitedOrder.length}</dd>
              </div>
              <div>
                <dt className="mono-label">Visit order</dt>
                <dd>{result.visitedOrder.join(" → ")}</dd>
              </div>
            </dl>
          </div>
          <p className="lab-explain">{meta.blurb}</p>
        </div>
      </div>

      <div className="graph-table-wrap">
        <table className="lab-table">
          <thead>
            <tr>
              <th>Node</th>
              {SAMPLE_GRAPH.nodes.map((n) => (
                <th key={n.id}>{n.id}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Best cost from {start}</th>
              {SAMPLE_GRAPH.nodes.map((n) => (
                <td key={n.id}>{Number.isFinite(result.distances[n.id]) ? result.distances[n.id] : "∞"}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="lab-explain">
        For BFS and DFS the table shows hop count; the path found by DFS depends on neighbour order and is not guaranteed to be
        the cheapest. Dijkstra and A* both return the minimum-weight path — here A→C→E→G→H with cost 2 + 6 + 3 + 3 = 14.
        A*&apos;s heuristic is scaled by the smallest weight-per-pixel ratio so it never overestimates.
      </p>
    </div>
  );
}
