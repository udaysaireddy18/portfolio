import { describe, expect, it } from "vitest";
import { algorithms } from "@/lib/algorithms/sorting";
import { heuristicScale, runGraph, type GEdge, type GNode } from "@/lib/algorithms/graph";
import { bst, list, type Item, type Tree } from "@/lib/algorithms/structures";
import { allocate, pageReplace, release, schedule } from "@/lib/algorithms/os";
import { assemble, boot, evaluate, programs, stepCPU } from "@/lib/algorithms/cpu";
import { initialSys, runShell } from "@/lib/algorithms/shell";
import { makeCluster, makeTraffic, propose, stepCluster, stepTraffic, toggleNode, tokenBucket } from "@/lib/algorithms/distributed";
import { categorise, parseCSV, sampleCSV, summarise } from "@/lib/algorithms/finance";
import { safeRoute } from "@/lib/algorithms/roads";
import { rng } from "@/lib/utils";

const r = rng(1), rand = (n: number) => Array.from({ length: n }, () => Math.floor(r() * 50));
describe("sorting", () => {
  for (const a of algorithms.filter((x) => x.id !== "binary")) it(`${a.name} sorts, keeps every value and only names real pseudocode lines`, () => {
    for (const input of [[2, 1], [5, 5, 5], [1, 2, 3, 4], [9, 8, 7, 6, 5], ...Array.from({ length: 25 }, (_, i) => rand(2 + i))]) {
      const copy = [...input], s = a.run(input); expect(input).toEqual(copy); expect(s.at(-1)!.arr).toEqual([...input].sort((x, y) => x - y)); expect(s.at(-1)!.sorted.length).toBe(input.length); expect(s.every((x) => x.line < a.code.length)).toBe(true);
    }
  });
  it("binary search finds present values and reports missing ones", () => { const b = algorithms.find((x) => x.id === "binary")!; expect(b.run([5, 1, 9, 3], 9).at(-1)!.note).toMatch(/Found 9/); expect(b.run([5, 1, 9, 3], 4).at(-1)!.note).toMatch(/not in/); });
});
describe("graphs", () => {
  const nodes: GNode[] = [["A", 0, 0], ["B", 10, 0], ["C", 0, 10], ["D", 10, 10], ["E", 50, 50]].map(([id, x, y]) => ({ id: String(id), x: +x, y: +y })), edges: GEdge[] = [{ a: "A", b: "B", w: 1 }, { a: "B", b: "D", w: 1 }, { a: "A", b: "C", w: 5 }, { a: "C", b: "D", w: 1 }, { a: "A", b: "D", w: 9 }];
  it("BFS uses fewest edges, Dijkstra and A* the least cost", () => { expect(runGraph("bfs", nodes, edges, "A", "D").at(-1)!.path).toEqual(["A", "D"]); for (const k of ["dijkstra", "astar"] as const) { const s = runGraph(k, nodes, edges, "A", "D").at(-1)!; expect(s.path).toEqual(["A", "B", "D"]); expect(s.dist.D).toBe(2); } });
  it("DFS returns a connected path", () => { const p = runGraph("dfs", nodes, edges, "A", "D").at(-1)!.path; p.slice(1).forEach((n, i) => expect(edges.some((e) => [e.a, e.b].includes(n) && [e.a, e.b].includes(p[i]))).toBe(true)); });
  it("reports an unreachable goal", () => { for (const k of ["bfs", "dfs", "dijkstra", "astar"] as const) expect(runGraph(k, nodes, edges, "A", "E").at(-1)!.path).toEqual([]); });
  it("A* equals Dijkstra on random graphs", () => { for (let t = 0; t < 60; t++) { const n = Array.from({ length: 9 }, (_, i) => ({ id: `${i}`, x: r() * 100, y: r() * 100 })), e: GEdge[] = []; for (let i = 0; i < 9; i++) for (let j = i + 1; j < 9; j++) if (r() < 0.4) e.push({ a: `${i}`, b: `${j}`, w: 1 + Math.floor(r() * 20) }); expect(heuristicScale(n, e)).toBeGreaterThanOrEqual(0); expect(runGraph("astar", n, e, "0", "8").at(-1)!.dist["8"]).toBe(runGraph("dijkstra", n, e, "0", "8").at(-1)!.dist["8"]); } });
});
describe("structures", () => {
  it("tree keeps order through random inserts and deletes", () => { let t: Tree | null = null; const set = new Set<number>(); for (let i = 0; i < 300; i++) { const v = Math.floor(r() * 40); if (r() < 0.6) { t = bst.insert(t, v).state; set.add(v); } else { t = bst.remove(t, v).state; set.delete(v); } expect(bst.layout(t).map((n) => n.v)).toEqual([...set].sort((a, b) => a - b)); } });
  it("list operations", () => { let s: Item[] = []; s = list.push(s, 1).state; s = list.push(s, 3).state; s = list.insertAt(s, 2, 1, true).state; expect(s.map((x) => x.v)).toEqual([1, 2, 3]); expect(list.dequeue(s).state.map((x) => x.v)).toEqual([2, 3]); expect(list.pop(s).state.map((x) => x.v)).toEqual([1, 2]); expect(list.pop([]).ok).toBe(false); expect(list.remove(s, 9, false).ok).toBe(false); });
});
describe("operating system", () => {
  const p = [{ id: "P1", arrival: 0, burst: 5, priority: 2 }, { id: "P2", arrival: 1, burst: 3, priority: 1 }, { id: "P3", arrival: 2, burst: 1, priority: 3 }];
  it("matches worked scheduling examples", () => { expect(schedule("fcfs", p).rows.map((x) => x.waiting)).toEqual([0, 4, 6]); expect(schedule("sjf", p).rows.map((x) => x.waiting)).toEqual([0, 5, 3]); expect(schedule("priority", p).rows.map((x) => x.finish)).toEqual([5, 8, 9]); expect(schedule("rr", p, 2).gantt.map((g) => g.id)).toEqual(["P1", "P2", "P3", "P1", "P2", "P1"]); });
  it("shows idle time", () => { for (const a of ["fcfs", "rr"] as const) expect(schedule(a, [{ id: "P1", arrival: 3, burst: 2, priority: 0 }]).gantt[0]).toEqual({ id: null, from: 0, to: 3 }); });
  it("matches the textbook page fault counts", () => { const ref = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1]; expect(pageReplace("fifo", ref, 3).faults).toBe(15); expect(pageReplace("lru", ref, 3).faults).toBe(12); expect(pageReplace("optimal", ref, 3).faults).toBe(9); });
  it("allocates by policy and joins free blocks", () => { const b = [{ from: 0, size: 50, owner: null }, { from: 50, size: 10, owner: "X" }, { from: 60, size: 20, owner: null }, { from: 80, size: 5, owner: "Y" }, { from: 85, size: 90, owner: null }]; const at = (f: "first" | "best" | "worst") => allocate(b, "J", 15, f)!.find((x) => x.owner === "J")!.from; expect([at("first"), at("best"), at("worst")]).toEqual([0, 60, 85]); expect(allocate(b, "J", 100, "first")).toBeNull(); expect(release(b, "X")[0].size).toBe(80); });
  it("shell stays inside its own data", () => { let s = initialSys(); const run = (l: string) => { const o = runShell(s, l); s = o.sys; return o.out; }; run("mkdir a"); run("cd a"); run('echo "hello there" > n.txt'); expect(run("cat n.txt")).toBe("hello there"); expect(run("rm -r ../a")).toMatch(/in use/); run("cd .."); expect(run("rm a")).toMatch(/-r/); run("rm -r a"); expect(run("ls a")).toMatch(/not found/); expect(run("mkdir __proto__")).toMatch(/cannot/); expect(run("cat constructor")).toMatch(/not found/); expect(run("kill 1")).toMatch(/init/); expect(run("sudo x")).toMatch(/not found/); });
});
describe("processor", () => {
  const go = (k: string) => { const a = assemble(programs[k].src); expect(a.error).toBeUndefined(); let c = boot(programs[k].mem); for (let i = 0; i < 2000 && c.phase !== "halted"; i++) c = stepCPU(c, a.program); expect(c.phase).toBe("halted"); return c; };
  it("runs the sample programs", () => { expect(go("sum").mem[20]).toBe(15); expect(go("mul").mem[2]).toBe(42); const c = go("scan"); expect(c.hits).toBeGreaterThan(0); expect(c.misses).toBeGreaterThan(3); });
  it("explains mistakes", () => { expect(assemble("FLY R1 2").error).toMatch(/not an instruction/); expect(assemble("MOV R9 2").error).toMatch(/not a register/); expect(assemble("ADD R1").error).toMatch(/takes 2/); });
  it("detects a loop that never settles", () => { expect(evaluate([{ id: "n", type: "NOT", x: 0, y: 0 }], [{ from: "n", to: "n", pin: 0 }]).stable).toBe(false); });
});
describe("distributed systems", () => {
  const run = (c: ReturnType<typeof makeCluster>, n: number) => { for (let i = 0; i < n; i++) { c = stepCluster(c); const L = c.nodes.filter((x) => x.role === "leader"); expect(new Set(L.map((x) => x.term)).size).toBe(L.length); } return c; };
  it("elects one leader, commits by majority, survives a leader failure", () => { for (let seed = 1; seed < 25; seed++) { let c = run(makeCluster(5, seed), 900); const l = c.nodes.find((x) => x.role === "leader")!; expect(l).toBeTruthy(); c = run(propose(c, "x"), 100); expect(c.nodes.find((x) => x.role === "leader")!.commit).toBe(1); c = run(toggleNode(c, l.id), 1200); const m = c.nodes.find((x) => x.up && x.role === "leader")!; expect(m.id).not.toBe(l.id); expect(m.log).toHaveLength(1); } });
  it("cannot commit without a majority", () => { let c = run(makeCluster(5, 3), 900); const l = c.nodes.find((x) => x.role === "leader")!; c.nodes.filter((x) => x.id !== l.id).slice(0, 3).forEach((x) => { c = toggleNode(c, x.id); }); c = run(propose(c, "x"), 400); expect(c.nodes[l.id].commit).toBe(0); });
  it("token bucket allows a burst then limits", () => { const t = tokenBucket(3, 1); expect([0, 0, 0, 0].map(t)).toEqual([true, true, true, false]); expect(t(1000)).toBe(true); });
  it("traffic drains, caches and fails when all servers are down", () => { const base = { rate: 5, servers: [{ up: true }, { up: true }, { up: true }], policy: "least-busy" as const, cache: true, limit: false, service: 0.3, keys: 5 }; let s = makeTraffic(); for (let i = 0; i < 1200; i++) s = stepTraffic(s, base, 1 / 60); expect(s.stats.served).toBeGreaterThan(80); expect(s.stats.hits).toBeGreaterThan(10); expect(s.stats.failed).toBe(0); s = makeTraffic(); for (let i = 0; i < 300; i++) s = stepTraffic(s, { ...base, cache: false, servers: base.servers.map(() => ({ up: false })) }, 1 / 60); expect(s.stats.served).toBe(0); expect(s.stats.failed).toBeGreaterThan(10); });
});
describe("project demos", () => {
  it("reads messy CSV", () => { const c = parseCSV('date,description,amount\n2026-01-02,"Cafe, downtown",-120\n03/02/2026,Salary,"₹1,500"\nbad line\n'); expect(c.rows.map((x) => [x.date, x.amount])).toEqual([["2026-01-02", -120], ["2026-02-03", 1500]]); expect(c.rows[0].description).toBe("Cafe, downtown"); expect(c.skipped).toBe(1); });
  it("totals agree with the rows", () => { const { rows } = parseCSV(sampleCSV), s = summarise(rows); expect(rows).toHaveLength(21); expect(s.income).toBe(27000); expect(s.categories.reduce((a, c) => a + c[1], 0)).toBe(s.spent); expect(s.unusual.map((x) => x.description)).toContain("Course certificate"); expect(categorise("Bus pass", -1)).toBe("Transport"); });
  it("the careful route is never riskier and never shorter", () => { for (let i = 0; i < 40; i++) { const reps = Array.from({ length: 8 }, (_, id) => ({ id, x: r() * 800, y: r() * 480, type: "Flooding" as const, severity: 1 + Math.floor(r() * 3), days: r() * 30 })), a = safeRoute("n00", "n19", reps, 0), b = safeRoute("n00", "n19", reps, 1); expect(b.risk).toBeLessThanOrEqual(a.risk + 1e-9); expect(b.length).toBeGreaterThanOrEqual(a.length); } });
});
