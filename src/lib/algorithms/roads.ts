import { runGraph, type GEdge, type GNode } from "./graph";
export type Hazard = "Pothole" | "Flooding" | "Poor lighting" | "Accident spot";
export interface Report { id: number; x: number; y: number; type: Hazard; severity: number; days: number }
export const weights: Record<Hazard, number> = { Pothole: 1, "Poor lighting": 0.8, Flooding: 1.5, "Accident spot": 1.8 };
/** risk = weight × severity × 0.5^(days/30). Older reports count for less. */
export const reportRisk = (r: Report) => weights[r.type] * r.severity * 0.5 ** (r.days / 30);
export const nodes: GNode[] = Array.from({ length: 20 }, (_, i) => ({ id: `n${String(i).padStart(2, "0")}`, x: 70 + (i % 5) * 165 + ((i * 37) % 34) - 17, y: 60 + Math.floor(i / 5) * 118 + ((i * 53) % 30) - 15 }));
export const roads: GEdge[] = nodes.flatMap((n, i) => [i % 5 < 4 ? i + 1 : -1, i + 5].filter((j) => j > 0 && j < 20 && !(i === 6 && j === 7) && !(i === 12 && j === 17)).map((j) => ({ a: n.id, b: nodes[j].id, w: Math.round(Math.hypot(n.x - nodes[j].x, n.y - nodes[j].y)) })));
const by = Object.fromEntries(nodes.map((n) => [n.id, n]));
export function roadRisk(e: GEdge, reports: Report[]) { const a = by[e.a], b = by[e.b], l2 = (b.x - a.x) ** 2 + (b.y - a.y) ** 2; return reports.reduce((s, r) => { const t = Math.max(0, Math.min(1, ((r.x - a.x) * (b.x - a.x) + (r.y - a.y) * (b.y - a.y)) / l2)), d = Math.hypot(a.x + t * (b.x - a.x) - r.x, a.y + t * (b.y - a.y) - r.y); return s + (d < 34 ? reportRisk(r) : 0); }, 0); }
export function safeRoute(start: string, goal: string, reports: Report[], caution: number) {
  const risk = roads.map((e) => roadRisk(e, reports)), cost = roads.map((e, i) => ({ ...e, w: e.w * (1 + caution * risk[i]) })), path = runGraph("dijkstra", nodes, cost, start, goal).at(-1)!.path; let length = 0, total = 0;
  path.slice(1).forEach((id, k) => { const i = roads.findIndex((e) => (e.a === id && e.b === path[k]) || (e.b === id && e.a === path[k])); length += roads[i].w; total += risk[i]; });
  return { path, length, risk: total };
}
