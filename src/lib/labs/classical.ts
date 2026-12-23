/** Classical ML teaching demos: linear regression, k-means, k-nearest neighbours. */

import { mulberry32 } from "@/lib/labs/neural";

export interface Point2D {
  x: number;
  y: number;
}

export interface LinearFit {
  slope: number;
  intercept: number;
  history: number[];
  r2: number;
}

/** Batch gradient descent for y = slope·x + intercept, minimising MSE. */
export function fitLinearRegression(points: Point2D[], learningRate = 0.08, epochs = 320): LinearFit {
  if (points.length === 0) return { slope: 0, intercept: 0, history: [], r2: 0 };
  let slope = 0;
  let intercept = 0;
  const n = points.length;
  const history: number[] = [];
  for (let epoch = 0; epoch < epochs; epoch++) {
    let ds = 0;
    let di = 0;
    let loss = 0;
    for (const p of points) {
      const err = slope * p.x + intercept - p.y;
      ds += err * p.x;
      di += err;
      loss += err * err;
    }
    const mse = loss / n;
    history.push(mse);
    slope -= (learningRate * ds) / n;
    intercept -= (learningRate * di) / n;
  }
  const meanY = points.reduce((s, p) => s + p.y, 0) / n;
  let ssTot = 0;
  let ssRes = 0;
  for (const p of points) {
    ssTot += (p.y - meanY) ** 2;
    ssRes += (p.y - (slope * p.x + intercept)) ** 2;
  }
  return { slope, intercept, history, r2: ssTot === 0 ? 1 : 1 - ssRes / ssTot };
}

export interface KMeansResult {
  centroids: Point2D[];
  assignments: number[];
  iterations: number;
  inertia: number;
}

export function kMeans(points: Point2D[], k: number, maxIterations = 30, seed = 11): KMeansResult {
  const n = points.length;
  const clusters = Math.max(1, Math.min(k, n));
  if (n === 0) return { centroids: [], assignments: [], iterations: 0, inertia: 0 };
  const rand = mulberry32(seed);

  // k-means++ seeding: first centre random, each next centre sampled with D² weighting.
  const centroids: Point2D[] = [{ ...points[Math.floor(rand() * n)] }];
  while (centroids.length < clusters) {
    const dists = points.map((p) => Math.min(...centroids.map((c) => (p.x - c.x) ** 2 + (p.y - c.y) ** 2)));
    const total = dists.reduce((s, d) => s + d, 0);
    if (total === 0) {
      centroids.push({ ...points[Math.floor(rand() * n)] });
      continue;
    }
    let pick = rand() * total;
    let chosen = n - 1;
    for (let i = 0; i < n; i++) {
      pick -= dists[i];
      if (pick <= 0) {
        chosen = i;
        break;
      }
    }
    centroids.push({ ...points[chosen] });
  }

  let assignments = new Array<number>(n).fill(0);
  let iterations = 0;
  let inertia = 0;
  for (let iter = 0; iter < maxIterations; iter++) {
    iterations = iter + 1;
    let moved = false;
    const nextAssignments = points.map((p, i) => {
      let best = 0;
      let bestDist = Infinity;
      for (let c = 0; c < centroids.length; c++) {
        const d = (p.x - centroids[c].x) ** 2 + (p.y - centroids[c].y) ** 2;
        if (d < bestDist) {
          bestDist = d;
          best = c;
        }
      }
      if (best !== assignments[i]) moved = true;
      return best;
    });
    assignments = nextAssignments;

    const sums = centroids.map(() => ({ x: 0, y: 0, count: 0 }));
    points.forEach((p, i) => {
      const c = sums[assignments[i]];
      c.x += p.x;
      c.y += p.y;
      c.count++;
    });
    for (let c = 0; c < centroids.length; c++) {
      if (sums[c].count > 0) {
        centroids[c] = { x: sums[c].x / sums[c].count, y: sums[c].y / sums[c].count };
      }
    }
    if (!moved && iter > 0) break;
  }
  inertia = points.reduce((sum, p, i) => sum + (p.x - centroids[assignments[i]].x) ** 2 + (p.y - centroids[assignments[i]].y) ** 2, 0);
  return { centroids, assignments, iterations, inertia };
}

export interface LabeledPoint extends Point2D {
  label: 0 | 1;
}

export interface KNNResult {
  label: 0 | 1;
  neighbors: { index: number; distance: number; label: 0 | 1 }[];
}

export function knnClassify(train: LabeledPoint[], query: Point2D, k = 3): KNNResult {
  const neighbors = train
    .map((p, index) => ({ index, distance: Math.hypot(p.x - query.x, p.y - query.y), label: p.label }))
    .sort((a, b) => a.distance - b.distance || a.index - b.index)
    .slice(0, Math.max(1, Math.min(k, train.length)));
  let votes = 0;
  for (const n of neighbors) votes += n.label === 1 ? 1 : -1;
  return { label: votes >= 0 ? 1 : 0, neighbors };
}
