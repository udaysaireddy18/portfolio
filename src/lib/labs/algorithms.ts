/**
 * Deterministic teaching algorithms used by the Engineering Lab.
 * Everything here is synchronous, dependency-free and unit-tested so the
 * browser simulations stay honest: what you see is the real trace.
 */

export type SortAlgo = "bubble" | "insertion" | "selection" | "merge" | "quick";

export interface SortStep {
  array: number[];
  comparing: number[];
  swapping: number[];
  sorted: number[];
  pivot: number | null;
  note: string;
}

const clone = (arr: number[]) => [...arr];

function pushStep(
  steps: SortStep[],
  array: number[],
  partial: Partial<Pick<SortStep, "comparing" | "swapping" | "sorted" | "pivot" | "note">>,
) {
  steps.push({
    array: clone(array),
    comparing: partial.comparing ? [...partial.comparing] : [],
    swapping: partial.swapping ? [...partial.swapping] : [],
    sorted: partial.sorted ? [...partial.sorted] : [],
    pivot: partial.pivot ?? null,
    note: partial.note ?? "",
  });
}

export function sortSteps(input: number[], algo: SortAlgo): SortStep[] {
  const a = clone(input);
  const steps: SortStep[] = [];
  const n = a.length;
  const sorted = new Set<number>();
  pushStep(steps, a, { note: `Start · ${n} items` });
  if (n <= 1) {
    pushStep(steps, a, { sorted: Array.from({ length: n }, (_, i) => i), note: "Already sorted" });
    return steps;
  }

  if (algo === "bubble") {
    for (let i = 0; i < n - 1; i++) {
      let swapped = false;
      for (let j = 0; j < n - 1 - i; j++) {
        pushStep(steps, a, { comparing: [j, j + 1], sorted: [...sorted], note: `Compare ${a[j]} and ${a[j + 1]}` });
        if (a[j] > a[j + 1]) {
          [a[j], a[j + 1]] = [a[j + 1], a[j]];
          swapped = true;
          pushStep(steps, a, { swapping: [j, j + 1], sorted: [...sorted], note: `Swap ${a[j + 1]} ↔ ${a[j]}` });
        }
      }
      sorted.add(n - 1 - i);
      pushStep(steps, a, { sorted: [...sorted], note: `Position ${n - 1 - i} is settled` });
      if (!swapped) {
        for (let k = 0; k < n; k++) sorted.add(k);
        pushStep(steps, a, { sorted: [...sorted], note: "No swaps in this pass — the rest is already sorted" });
        break;
      }
    }
  } else if (algo === "insertion") {
    for (let i = 1; i < n; i++) {
      const key = a[i];
      let j = i - 1;
      pushStep(steps, a, { comparing: [i, i], sorted: sortedPrefix(i), note: `Insert ${key} into the sorted prefix` });
      while (j >= 0) {
        pushStep(steps, a, { comparing: [j, j + 1], sorted: sortedPrefix(i), note: `Compare ${a[j]} with ${key}` });
        if (a[j] > key) {
          a[j + 1] = a[j];
          pushStep(steps, a, { swapping: [j, j + 1], sorted: sortedPrefix(i), note: `Shift ${a[j]} right` });
          j--;
        } else {
          break;
        }
      }
      a[j + 1] = key;
      pushStep(steps, a, { sorted: sortedPrefix(i + 1), note: `${key} placed at index ${j + 1}` });
    }
  } else if (algo === "selection") {
    for (let i = 0; i < n - 1; i++) {
      let min = i;
      for (let j = i + 1; j < n; j++) {
        pushStep(steps, a, { comparing: [min, j], sorted: [...sorted], note: `Is ${a[j]} < ${a[min]}?` });
        if (a[j] < a[min]) min = j;
      }
      if (min !== i) {
        [a[i], a[min]] = [a[min], a[i]];
        pushStep(steps, a, { swapping: [i, min], sorted: [...sorted], note: `Swap smallest ${a[i]} into index ${i}` });
      } else {
        pushStep(steps, a, { sorted: [...sorted], note: `${a[i]} is already the smallest remaining item` });
      }
      sorted.add(i);
    }
  } else if (algo === "merge") {
    const ms = (l: number, r: number) => {
      if (l >= r) return;
      const mid = (l + r) >> 1;
      ms(l, mid);
      ms(mid + 1, r);
      const left = a.slice(l, mid + 1);
      const right = a.slice(mid + 1, r + 1);
      let i = 0;
      let j = 0;
      let k = l;
      while (i < left.length && j < right.length) {
        const li = l + i;
        const ri = mid + 1 + j;
        pushStep(steps, a, { comparing: [li, ri], note: `Merge: compare ${left[i]} and ${right[j]}` });
        if (left[i] <= right[j]) {
          a[k] = left[i++];
        } else {
          a[k] = right[j++];
        }
        pushStep(steps, a, { swapping: [k], note: `Write ${a[k]} to index ${k}` });
        k++;
      }
      while (i < left.length) {
        a[k] = left[i++];
        pushStep(steps, a, { swapping: [k], note: `Copy remaining ${a[k]} to index ${k}` });
        k++;
      }
      while (j < right.length) {
        a[k] = right[j++];
        pushStep(steps, a, { swapping: [k], note: `Copy remaining ${a[k]} to index ${k}` });
        k++;
      }
    };
    ms(0, n - 1);
  } else {
    const qs = (l: number, r: number) => {
      if (l >= r) {
        if (l === r) sorted.add(l);
        return;
      }
      const pivot = a[r];
      let i = l - 1;
      pushStep(steps, a, { pivot: r, sorted: [...sorted], note: `Partition ${l}…${r} around pivot ${pivot}` });
      for (let j = l; j < r; j++) {
        pushStep(steps, a, { pivot: r, comparing: [j, r], sorted: [...sorted], note: `Is ${a[j]} < pivot ${pivot}?` });
        if (a[j] < pivot) {
          i++;
          if (i !== j) {
            [a[i], a[j]] = [a[j], a[i]];
            pushStep(steps, a, { pivot: r, swapping: [i, j], sorted: [...sorted], note: `Move ${a[j]} to the left partition` });
          }
        }
      }
      [a[i + 1], a[r]] = [a[r], a[i + 1]];
      sorted.add(i + 1);
      pushStep(steps, a, { pivot: i + 1, swapping: [i + 1, r], sorted: [...sorted], note: `Pivot ${pivot} fixed at index ${i + 1}` });
      qs(l, i);
      qs(i + 2, r);
    };
    qs(0, n - 1);
  }

  for (let k = 0; k < n; k++) sorted.add(k);
  pushStep(steps, a, { sorted: [...sorted], note: "Sorted" });
  return steps;
}

function sortedPrefix(count: number): number[] {
  return Array.from({ length: count }, (_, i) => i);
}

/* ───────────────────────────── Binary search ───────────────────────────── */

export interface SearchStep {
  low: number;
  high: number;
  mid: number;
  found: boolean;
  eliminated: "left" | "right" | "none";
  note: string;
}

export interface SearchResult {
  steps: SearchStep[];
  found: boolean;
  index: number;
}

export function binarySearchSteps(sortedInput: number[], target: number): SearchResult {
  const a = [...sortedInput].sort((x, y) => x - y);
  const steps: SearchStep[] = [];
  let low = 0;
  let high = a.length - 1;
  while (low <= high) {
    const mid = (low + high) >> 1;
    if (a[mid] === target) {
      steps.push({ low, high, mid, found: true, eliminated: "none", note: `${target} found at index ${mid}` });
      return { steps, found: true, index: mid };
    }
    if (a[mid] < target) {
      steps.push({ low, high, mid, found: false, eliminated: "left", note: `${a[mid]} < ${target} → discard left half` });
      low = mid + 1;
    } else {
      steps.push({ low, high, mid, found: false, eliminated: "right", note: `${a[mid]} > ${target} → discard right half` });
      high = mid - 1;
    }
  }
  steps.push({ low, high, mid: -1, found: false, eliminated: "none", note: `${target} is not in the array (search window empty)` });
  return { steps, found: false, index: -1 };
}

/* ───────────────────────────── Graph algorithms ───────────────────────────── */

export interface GraphNode {
  id: string;
  label: string;
  x: number;
  y: number;
}

export interface GraphEdge {
  from: string;
  to: string;
  weight: number;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export type GraphAlgo = "bfs" | "dfs" | "dijkstra" | "astar";

export interface GraphResult {
  algo: GraphAlgo;
  start: string;
  goal: string;
  visitedOrder: string[];
  path: string[];
  cost: number | null;
  distances: Record<string, number>;
  previous: Record<string, string | null>;
}

function buildAdjacency(graph: GraphData): Map<string, { to: string; weight: number }[]> {
  const adj = new Map<string, { to: string; weight: number }[]>();
  graph.nodes.forEach((n) => adj.set(n.id, []));
  for (const e of graph.edges) {
    if (!adj.has(e.from) || !adj.has(e.to)) continue;
    adj.get(e.from)!.push({ to: e.to, weight: e.weight });
    adj.get(e.to)!.push({ to: e.from, weight: e.weight });
  }
  for (const list of adj.values()) list.sort((a, b) => a.to.localeCompare(b.to));
  return adj;
}

function buildPath(previous: Record<string, string | null>, start: string, goal: string): string[] {
  const path: string[] = [];
  let cursor: string | null = goal;
  const guard = new Set<string>();
  while (cursor && !guard.has(cursor)) {
    guard.add(cursor);
    path.unshift(cursor);
    if (cursor === start) return path;
    cursor = previous[cursor] ?? null;
  }
  return [];
}

export function runGraph(graph: GraphData, start: string, goal: string, algo: GraphAlgo): GraphResult {
  const adj = buildAdjacency(graph);
  const nodesById = new Map(graph.nodes.map((n) => [n.id, n]));
  const visitedOrder: string[] = [];
  const distances: Record<string, number> = {};
  const previous: Record<string, string | null> = {};
  graph.nodes.forEach((n) => {
    distances[n.id] = Infinity;
    previous[n.id] = null;
  });
  if (!adj.has(start) || !adj.has(goal)) {
    return { algo, start, goal, visitedOrder, path: [], cost: null, distances, previous };
  }
  distances[start] = 0;

  if (algo === "bfs" || algo === "dfs") {
    const frontier: string[] = [start];
    const seen = new Set<string>([start]);
    while (frontier.length) {
      const current = algo === "bfs" ? frontier.shift()! : frontier.pop()!;
      visitedOrder.push(current);
      if (current === goal) break;
      const neighbors = adj.get(current) ?? [];
      if (algo === "dfs") {
        // Push in reverse so the lexicographically smaller neighbour is explored first.
        for (let i = neighbors.length - 1; i >= 0; i--) {
          const next = neighbors[i].to;
          if (!seen.has(next)) {
            seen.add(next);
            previous[next] = current;
            distances[next] = distances[current] + 1;
            frontier.push(next);
          }
        }
      } else {
        for (const { to } of neighbors) {
          if (!seen.has(to)) {
            seen.add(to);
            previous[to] = current;
            distances[to] = distances[current] + 1;
            frontier.push(to);
          }
        }
      }
    }
    const path = buildPath(previous, start, goal);
    return { algo, start, goal, visitedOrder, path, cost: path.length ? path.length - 1 : null, distances, previous };
  }

  // Dijkstra / A*
  // Scale layout distance by the smallest edge weight-per-pixel ratio in the
  // graph; the resulting heuristic can never exceed the real path cost, which
  // keeps A* admissible on this synthetic graph.
  const ratio = graph.edges.reduce((min, e) => {
    const a = nodesById.get(e.from);
    const b = nodesById.get(e.to);
    const px = a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
    return px > 0 ? Math.min(min, e.weight / px) : min;
  }, Infinity);
  const open = new Set<string>([start]);
  const closed = new Set<string>();
  const heuristic = (id: string) => {
    if (algo !== "astar") return 0;
    const a = nodesById.get(id);
    const b = nodesById.get(goal);
    if (!a || !b || !Number.isFinite(ratio)) return 0;
    return Math.hypot(a.x - b.x, a.y - b.y) * ratio;
  };
  const score = (id: string) => distances[id] + heuristic(id);

  while (open.size) {
    let current: string | null = null;
    for (const id of open) {
      if (current === null || score(id) < score(current)) current = id;
    }
    if (current === null) break;
    open.delete(current);
    closed.add(current);
    visitedOrder.push(current);
    if (current === goal) break;
    for (const { to, weight } of adj.get(current) ?? []) {
      if (closed.has(to)) continue;
      const tentative = distances[current] + weight;
      if (tentative < distances[to]) {
        distances[to] = tentative;
        previous[to] = current;
        open.add(to);
      }
    }
  }

  const path = buildPath(previous, start, goal);
  return {
    algo,
    start,
    goal,
    visitedOrder,
    path,
    cost: path.length ? distances[goal] : null,
    distances,
    previous,
  };
}

/** Synthetic teaching graph. Edge weights are metres; coordinates are layout only. */
export const SAMPLE_GRAPH: GraphData = {
  nodes: [
    { id: "A", label: "A", x: 80, y: 210 },
    { id: "B", label: "B", x: 220, y: 90 },
    { id: "C", label: "C", x: 260, y: 310 },
    { id: "D", label: "D", x: 440, y: 200 },
    { id: "E", label: "E", x: 410, y: 380 },
    { id: "F", label: "F", x: 600, y: 90 },
    { id: "G", label: "G", x: 640, y: 300 },
    { id: "H", label: "H", x: 770, y: 180 },
  ],
  edges: [
    { from: "A", to: "B", weight: 4 },
    { from: "A", to: "C", weight: 2 },
    { from: "B", to: "D", weight: 5 },
    { from: "B", to: "F", weight: 9 },
    { from: "C", to: "D", weight: 7 },
    { from: "C", to: "E", weight: 6 },
    { from: "D", to: "E", weight: 2 },
    { from: "D", to: "F", weight: 4 },
    { from: "D", to: "G", weight: 6 },
    { from: "E", to: "G", weight: 3 },
    { from: "F", to: "G", weight: 2 },
    { from: "F", to: "H", weight: 5 },
    { from: "G", to: "H", weight: 3 },
  ],
};

/* ───────────────────────────── Page replacement ───────────────────────────── */

export type PageAlgo = "fifo" | "lru" | "optimal";

export interface PageStep {
  page: number;
  frames: (number | null)[];
  fault: boolean;
  evicted: number | null;
}

export interface PageResult {
  steps: PageStep[];
  faults: number;
  hits: number;
}

export function pageReplacement(frameCount: number, refs: number[], algo: PageAlgo): PageResult {
  const frames: (number | null)[] = Array.from({ length: Math.max(1, frameCount) }, () => null);
  const loadedAt: number[] = frames.map(() => -1);
  const lastUsed: number[] = frames.map(() => -1);
  const steps: PageStep[] = [];
  let faults = 0;

  refs.forEach((page, t) => {
    let slot = frames.indexOf(page);
    const fault = slot === -1;
    let evicted: number | null = null;

    if (fault) {
      faults++;
      if (frames.includes(null)) {
        slot = frames.indexOf(null);
      } else if (algo === "optimal") {
        let farthest = -1;
        let evictSlot = 0;
        for (let f = 0; f < frames.length; f++) {
          const nextUse = refs.indexOf(frames[f] as number, t + 1);
          const distance = nextUse === -1 ? Infinity : nextUse;
          if (distance > farthest) {
            farthest = distance;
            evictSlot = f;
          }
        }
        slot = evictSlot;
      } else if (algo === "lru") {
        slot = 0;
        for (let f = 1; f < frames.length; f++) if (lastUsed[f] < lastUsed[slot]) slot = f;
      } else {
        slot = 0;
        for (let f = 1; f < frames.length; f++) if (loadedAt[f] < loadedAt[slot]) slot = f;
      }
      evicted = frames[slot];
      frames[slot] = page;
      loadedAt[slot] = t;
    }

    lastUsed[slot] = t;
    steps.push({ page, frames: [...frames], fault, evicted });
  });

  return { steps, faults, hits: refs.length - faults };
}

export const CLASSIC_REFS = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1];
