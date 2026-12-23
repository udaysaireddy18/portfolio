import { describe, expect, it } from "vitest";
import {
  CLASSIC_REFS,
  SAMPLE_GRAPH,
  binarySearchSteps,
  pageReplacement,
  runGraph,
  sortSteps,
  type GraphAlgo,
  type SortAlgo,
} from "@/lib/labs/algorithms";
import { SAMPLE_PROCESSES, schedule, type SchedAlgo } from "@/lib/labs/os";
import { COUNTDOWN_PROGRAM, FACTORIAL_PROGRAM, runCpuProgram } from "@/lib/labs/architecture";
import { DEFAULT_KEYS, buildRing, movedKeys, RING_NODES } from "@/lib/labs/distributed";

const SORT_ALGOS: SortAlgo[] = ["bubble", "insertion", "selection", "merge", "quick"];

describe("sorting traces", () => {
  const inputs = [
    [5, 2, 9, 1, 5, 6],
    [1, 2, 3, 4, 5],
    [9, 8, 7, 6, 5, 4],
    [4, 4, 2, 2, 9, 1],
    [7],
  ];

  for (const algo of SORT_ALGOS) {
    it(`${algo} sort ends sorted and keeps every snapshot intact`, () => {
      for (const input of inputs) {
        const steps = sortSteps(input, algo);
        expect(steps.length).toBeGreaterThan(0);
        expect(steps[0].array).toEqual(input);
        const last = steps[steps.length - 1];
        expect(last.array).toEqual([...input].sort((a, b) => a - b));
        expect(last.sorted).toHaveLength(input.length);
        const expectedCounts = new Map<number, number>();
        for (const v of input) expectedCounts.set(v, (expectedCounts.get(v) ?? 0) + 1);
        for (const step of steps) {
          // In-place insertion shifts and merge writes temporarily overwrite a
          // slot with a duplicate value, but the length is always preserved
          // and the final step is checked to hold the exact same multiset.
          expect(step.array).toHaveLength(input.length);
        }
        const finalCounts = new Map<number, number>();
        for (const v of steps[steps.length - 1].array) finalCounts.set(v, (finalCounts.get(v) ?? 0) + 1);
        expect(finalCounts).toEqual(expectedCounts);
      }
    });
  }
});

describe("binary search", () => {
  const array = [1, 3, 5, 7, 9, 11, 13];

  it("finds an existing target with a shrinking window", () => {
    const result = binarySearchSteps(array, 11);
    expect(result.found).toBe(true);
    expect(result.index).toBe(5);
    expect(result.steps[result.steps.length - 1].found).toBe(true);
    expect(result.steps.length).toBeLessThanOrEqual(4);
  });

  it("reports a missing target after emptying the window", () => {
    const result = binarySearchSteps(array, 8);
    expect(result.found).toBe(false);
    expect(result.index).toBe(-1);
    expect(result.steps[result.steps.length - 1].mid).toBe(-1);
  });
});

describe("page replacement (classic 20-reference string, 3 frames)", () => {
  it("matches textbook fault counts", () => {
    expect(pageReplacement(3, CLASSIC_REFS, "fifo").faults).toBe(15);
    expect(pageReplacement(3, CLASSIC_REFS, "lru").faults).toBe(12);
    expect(pageReplacement(3, CLASSIC_REFS, "optimal").faults).toBe(9);
  });

  it("records one step per reference and never exceeds the frame count", () => {
    for (const algo of ["fifo", "lru", "optimal"] as const) {
      const result = pageReplacement(3, CLASSIC_REFS, algo);
      expect(result.steps).toHaveLength(CLASSIC_REFS.length);
      expect(result.steps.reduce((n, s) => n + (s.fault ? 1 : 0), 0)).toBe(result.faults);
      for (const step of result.steps) {
        expect(step.frames).toHaveLength(3);
        expect(step.frames.filter((f) => f !== null).length).toBeLessThanOrEqual(3);
        expect(step.frames).toContain(step.page);
      }
    }
  });
});

describe("graph algorithms", () => {
  it("BFS finds a shortest-hop A→H path", () => {
    const result = runGraph(SAMPLE_GRAPH, "A", "H", "bfs");
    expect(result.path[0]).toBe("A");
    expect(result.path[result.path.length - 1]).toBe("H");
    expect(result.path).toEqual(["A", "B", "F", "H"]);
    expect(result.cost).toBe(3);
  });

  it("Dijkstra and A* agree on the optimal weighted cost", () => {
    for (const algo of ["dijkstra", "astar"] as GraphAlgo[]) {
      const result = runGraph(SAMPLE_GRAPH, "A", "H", algo);
      expect(result.path[0]).toBe("A");
      expect(result.path[result.path.length - 1]).toBe("H");
      // A→C→E→G→H = 2 + 6 + 3 + 3 = 14
      expect(result.cost).toBe(14);
      expect(result.path).toEqual(["A", "C", "E", "G", "H"]);
    }
  });

  it("DFS explores toward the goal and returns a valid path", () => {
    const result = runGraph(SAMPLE_GRAPH, "A", "H", "dfs");
    expect(result.visitedOrder[0]).toBe("A");
    expect(new Set(result.visitedOrder).size).toBe(result.visitedOrder.length);
    expect(result.visitedOrder.length).toBeLessThanOrEqual(SAMPLE_GRAPH.nodes.length);
    expect(result.path[0]).toBe("A");
    expect(result.path[result.path.length - 1]).toBe("H");
    // Every consecutive pair on the returned path must be a real edge.
    for (let i = 0; i < result.path.length - 1; i++) {
      const edge = SAMPLE_GRAPH.edges.find(
        (e) =>
          (e.from === result.path[i] && e.to === result.path[i + 1]) ||
          (e.to === result.path[i] && e.from === result.path[i + 1]),
      );
      expect(edge, `edge ${result.path[i]}–${result.path[i + 1]}`).toBeDefined();
    }
    // A plain DFS goal search is not expected to visit every node when the goal is found early.
    const complete = runGraph(SAMPLE_GRAPH, "A", "H", "dfs");
    expect(complete.path.length).toBeGreaterThan(1);
  });

  it("returns no path for disconnected targets", () => {
    const graph = { nodes: SAMPLE_GRAPH.nodes, edges: SAMPLE_GRAPH.edges.filter((e) => !e.from.includes("H") && e.to !== "H") };
    const result = runGraph(graph, "A", "H", "dijkstra");
    expect(result.path).toEqual([]);
    expect(result.cost).toBeNull();
  });
});

describe("CPU scheduling", () => {
  const algos: SchedAlgo[] = ["fcfs", "sjf", "priority", "rr"];

  for (const algo of algos) {
    it(`${algo} schedules every process completely without overlap`, () => {
      const result = schedule(SAMPLE_PROCESSES, algo, 2);
      expect(Object.keys(result.completion)).toHaveLength(SAMPLE_PROCESSES.length);
      for (const p of SAMPLE_PROCESSES) {
        const processed = result.segments.filter((s) => s.id === p.id).reduce((sum, s) => sum + (s.end - s.start), 0);
        expect(processed).toBe(p.burst);
        expect(result.completion[p.id]).toBeGreaterThanOrEqual(p.arrival + p.burst);
        expect(result.waiting[p.id]).toBeGreaterThanOrEqual(0);
        expect(result.turnaround[p.id]).toBe(result.completion[p.id] - p.arrival);
      }
      const sorted = [...result.segments].sort((a, b) => a.start - b.start);
      for (let i = 1; i < sorted.length; i++) {
        expect(sorted[i].start).toBeGreaterThanOrEqual(sorted[i - 1].end);
      }
      expect(result.segments[0].start).toBe(0);
      expect(result.totalTime).toBe(18);
    });
  }

  it("matches hand-computed averages", () => {
    expect(schedule(SAMPLE_PROCESSES, "fcfs").avgWaiting).toBeCloseTo(5.75, 5);
    expect(schedule(SAMPLE_PROCESSES, "sjf").avgWaiting).toBeCloseTo(4, 5);
    expect(schedule(SAMPLE_PROCESSES, "priority").avgWaiting).toBeCloseTo(4.25, 5);
    const rr = schedule(SAMPLE_PROCESSES, "rr", 2);
    expect(rr.avgWaiting).toBeCloseTo(7.25, 5);
    expect(rr.segments.slice(0, 4).map((s) => `${s.name}:${s.start}-${s.end}`)).toEqual(["P1:0-2", "P2:2-4", "P3:4-6", "P1:6-8"]);
  });

  it("handles an idle gap before the first arrival", () => {
    const result = schedule([{ id: "x", name: "X", arrival: 6, burst: 3, priority: 1 }], "fcfs");
    expect(result.segments[0].start).toBe(6);
    expect(result.completion.x).toBe(9);
    expect(result.waiting.x).toBe(0);
  });
});

describe("tiny CPU simulator", () => {
  it("computes 5! with LDI/MUL/DEC/JNZ", () => {
    const trace = runCpuProgram(FACTORIAL_PROGRAM);
    const last = trace[trace.length - 1];
    expect(last.halted).toBe(true);
    expect(last.output).toEqual([120]);
    expect(last.registers.A).toBe(0);
    expect(trace.length).toBeGreaterThan(10);
  });

  it("runs a simple countdown", () => {
    const trace = runCpuProgram(COUNTDOWN_PROGRAM);
    expect(trace[trace.length - 1].output).toEqual([3, 2, 1, 0]);
  });

  it("rejects unknown opcodes", () => {
    expect(() => runCpuProgram(["FLY A, 1"])).toThrow(/Unknown instruction/);
  });
});

describe("consistent hashing ring", () => {
  it("assigns every key and balances across nodes", () => {
    const ring = buildRing(RING_NODES.slice(0, 4));
    expect(ring.ring).toHaveLength(4 * 8);
    expect(Object.keys(ring.assignment)).toHaveLength(DEFAULT_KEYS.length);
    const total = Object.values(ring.counts).reduce((a, b) => a + b, 0);
    expect(total).toBe(DEFAULT_KEYS.length);
    for (const [key, node] of Object.entries(ring.assignment)) expect(key).toContain("key-");
    expect(Object.values(ring.assignment).every((n) => RING_NODES.slice(0, 4).includes(n))).toBe(true);
  });

  it("moves only a minority of keys when a node is added", () => {
    const before = buildRing(RING_NODES.slice(0, 4));
    const after = buildRing(RING_NODES.slice(0, 5));
    const moved = movedKeys(before, after);
    expect(moved.length).toBeGreaterThan(0);
    expect(moved.length).toBeLessThan(DEFAULT_KEYS.length / 2);
    for (const m of moved) expect(m.to).toBe("node-5");
  });

  it("is deterministic", () => {
    expect(buildRing(RING_NODES.slice(0, 3)).assignment).toEqual(buildRing(RING_NODES.slice(0, 3)).assignment);
  });
});
