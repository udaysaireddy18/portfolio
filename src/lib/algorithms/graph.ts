export interface GNode { id: string; x: number; y: number }
export interface GEdge { a: string; b: string; w: number }
export interface GraphStep { current: string | null; visited: string[]; frontier: string[]; dist: Record<string, number>; edge: [string, string] | null; path: string[]; note: string }
export type GraphAlgo = "bfs" | "dfs" | "dijkstra" | "astar";
export const graphInfo: Record<GraphAlgo, { name: string; idea: string; cost: string }> = {
  bfs: { name: "Breadth-first search", cost: "O(V + E)", idea: "Explores in rings, using a queue. It finds the path with the fewest edges and ignores weights." },
  dfs: { name: "Depth-first search", cost: "O(V + E)", idea: "Follows one path as far as it goes, using a stack, then backs up. It finds a path, not the best one." },
  dijkstra: { name: "Dijkstra's algorithm", cost: "O((V + E) log V)", idea: "Always settles the nearest unsettled node. With non-negative weights, the first time it settles a node the distance is final." },
  astar: { name: "A* search", cost: "Depends on the heuristic", idea: "Dijkstra plus an estimate of what remains. Here the estimate is straight-line distance, scaled so it never overestimates, which keeps the result optimal." },
};
/** Largest scale for which straight-line distance never exceeds true edge cost. */
export function heuristicScale(nodes: GNode[], edges: GEdge[]) {
  const by = Object.fromEntries(nodes.map((n) => [n.id, n])); let k = Infinity;
  for (const e of edges) { const d = Math.hypot(by[e.a].x - by[e.b].x, by[e.a].y - by[e.b].y); if (d > 0) k = Math.min(k, e.w / d); }
  return Number.isFinite(k) ? k : 0;
}
export function runGraph(algo: GraphAlgo, nodes: GNode[], edges: GEdge[], start: string, goal: string): GraphStep[] {
  const by = Object.fromEntries(nodes.map((n) => [n.id, n])), adj: Record<string, { to: string; w: number }[]> = {};
  nodes.forEach((n) => { adj[n.id] = []; }); edges.forEach((e) => { adj[e.a].push({ to: e.b, w: e.w }); adj[e.b].push({ to: e.a, w: e.w }); });
  Object.values(adj).forEach((l) => l.sort((x, y) => x.to.localeCompare(y.to)));
  const steps: GraphStep[] = [], visited: string[] = [], prev: Record<string, string> = {}, dist: Record<string, number> = { [start]: 0 }; let front: string[] = [start];
  const snap = (note: string, current: string | null = null, edge: [string, string] | null = null, path: string[] = []) => steps.push({ current, visited: [...visited], frontier: [...front], dist: { ...dist }, edge, path, note });
  const trace = () => { const p = [goal]; while (p[0] !== start) p.unshift(prev[p[0]]); return p; };
  snap(`Start at ${start}`);
  if (algo === "bfs" || algo === "dfs") {
    while (front.length) {
      const u = algo === "bfs" ? front.shift()! : front.pop()!; if (visited.includes(u)) continue; visited.push(u); snap(`Visit ${u}`, u);
      if (u === goal) { snap(`Reached ${goal}`, u, null, trace()); return steps; }
      for (const { to } of algo === "bfs" ? adj[u] : [...adj[u]].reverse()) if (!visited.includes(to) && !(algo === "bfs" && front.includes(to))) { prev[to] = u; dist[to] = dist[u] + 1; front.push(to); snap(`Add ${to} to the ${algo === "bfs" ? "queue" : "stack"}`, u, [u, to]); }
    }
  } else {
    const k = algo === "astar" ? heuristicScale(nodes, edges) : 0, h = (id: string) => k * Math.hypot(by[id].x - by[goal].x, by[id].y - by[goal].y);
    while (front.length) {
      front.sort((x, y) => dist[x] + h(x) - dist[y] - h(y) || x.localeCompare(y)); const u = front.shift()!; visited.push(u);
      snap(algo === "astar" ? `Settle ${u}: ${dist[u]} so far, about ${h(u).toFixed(1)} to go` : `Settle ${u} at distance ${dist[u]}`, u);
      if (u === goal) { snap(`Shortest path costs ${dist[goal]}`, u, null, trace()); return steps; }
      for (const { to, w } of adj[u]) { if (visited.includes(to)) continue; const d = dist[u] + w; if (d < (dist[to] ?? Infinity)) { dist[to] = d; prev[to] = u; if (!front.includes(to)) front.push(to); snap(`${to} can be reached for ${d}`, u, [u, to]); } else snap(`${to} already has a cheaper route`, u, [u, to]); }
    }
  }
  snap(`${goal} cannot be reached from ${start}`); return steps;
}
