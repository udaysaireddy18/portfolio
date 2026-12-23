import { describe, expect, it } from "vitest";
import {
  createNetwork,
  decisionGrid,
  evaluate,
  forward,
  makeDataset,
  predict,
  trainEpoch,
  trainNetwork,
} from "@/lib/labs/neural";
import { fitLinearRegression, kMeans, knnClassify, type LabeledPoint } from "@/lib/labs/classical";
import { toyAttention, tokenizeSentence } from "@/lib/labs/attention";

describe("tiny neural network", () => {
  it("learns XOR with a hidden layer (a linear model cannot)", () => {
    const data = makeDataset("xor", 160, 0.02, 42);
    const { net, history, accuracy } = trainNetwork(data, { hidden: 6, epochs: 1400, learningRate: 0.6, seed: 7 });
    expect(accuracy).toBeGreaterThan(0.93);
    expect(history[history.length - 1]).toBeLessThan(history[0]);
    expect(predict(net, -0.6, -0.6)).toBe(0);
    expect(predict(net, 0.6, 0.6)).toBe(0);
    expect(predict(net, 0.6, -0.6)).toBe(1);
    expect(predict(net, -0.6, 0.6)).toBe(1);
  });

  it("learns concentric circles and a linear boundary", () => {
    const circles = makeDataset("circles", 160, 0.03, 9);
    const circleFit = trainNetwork(circles, { hidden: 6, epochs: 900, learningRate: 0.6, seed: 3 });
    expect(circleFit.accuracy).toBeGreaterThan(0.9);

    const linear = makeDataset("linear", 160, 0.02, 5);
    const linearFit = trainNetwork(linear, { hidden: 4, epochs: 500, learningRate: 0.6, seed: 4 });
    expect(linearFit.accuracy).toBeGreaterThan(0.93);
  });

  it("is deterministic for a given seed and keeps outputs in (0,1)", () => {
    const data = makeDataset("xor", 80, 0.02, 1);
    const a = trainNetwork(data, { hidden: 4, epochs: 30, learningRate: 0.5, seed: 12 });
    const b = trainNetwork(data, { hidden: 4, epochs: 30, learningRate: 0.5, seed: 12 });
    expect(a.net).toEqual(b.net);
    const out = forward(a.net, 0.2, -0.4).output;
    expect(out).toBeGreaterThan(0);
    expect(out).toBeLessThan(1);
  });

  it("never mutates the previous network during an epoch", () => {
    const net = createNetwork(4, 2);
    const snapshot = JSON.parse(JSON.stringify(net));
    const data = makeDataset("xor", 40, 0, 2);
    const { net: next, loss } = trainEpoch(net, data, 0.3);
    expect(net).toEqual(snapshot);
    expect(next).not.toEqual(snapshot);
    expect(Number.isFinite(loss)).toBe(true);
    expect(evaluate(next, data).accuracy).toBeGreaterThanOrEqual(0);
  });

  it("produces a decision grid of the requested size in [0,1]", () => {
    const net = createNetwork(3, 5);
    const grid = decisionGrid(net, 12);
    expect(grid).toHaveLength(144);
    expect(Math.min(...grid)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...grid)).toBeLessThanOrEqual(1);
  });

  it("builds reproducible datasets with both classes", () => {
    for (const kind of ["xor", "circles", "spiral", "linear"] as const) {
      const data = makeDataset(kind, 80, 0.02, 4);
      expect(data.length).toBe(80);
      expect(new Set(data.map((p) => p.label)).size).toBe(2);
      expect(data.every((p) => p.x >= -1 && p.x <= 1 && p.y >= -1 && p.y <= 1)).toBe(true);
    }
  });
});

describe("classical ML", () => {
  it("fits y = 2x + 1 with gradient descent", () => {
    const points = Array.from({ length: 41 }, (_, i) => {
      const x = -1 + i * 0.05;
      return { x, y: 2 * x + 1 };
    });
    const fit = fitLinearRegression(points, 0.08, 600);
    expect(fit.slope).toBeCloseTo(2, 1);
    expect(fit.intercept).toBeCloseTo(1, 1);
    expect(fit.r2).toBeGreaterThan(0.99);
    expect(fit.history[fit.history.length - 1]).toBeLessThan(fit.history[0]);
  });

  it("k-means separates two well-separated clusters", () => {
    const points: { x: number; y: number }[] = [];
    for (let i = 0; i < 20; i++) {
      points.push({ x: -4 + (i % 5) * 0.1, y: -4 + Math.floor(i / 5) * 0.1 });
      points.push({ x: 4 + (i % 5) * 0.1, y: 4 + Math.floor(i / 5) * 0.1 });
    }
    const result = kMeans(points, 2, 30, 3);
    expect(result.centroids).toHaveLength(2);
    expect(result.iterations).toBeLessThanOrEqual(30);
    const nearNegative = result.centroids.find((c) => c.x < 0);
    const nearPositive = result.centroids.find((c) => c.x > 0);
    expect(nearNegative && nearNegative.x).toBeCloseTo(-3.8, 0);
    expect(nearPositive && nearPositive.x).toBeCloseTo(4.2, 0);
    const negativeIndices = points.map((p, i) => (p.x < 0 ? i : -1)).filter((i) => i >= 0);
    expect(new Set(negativeIndices.map((i) => result.assignments[i])).size).toBe(1);
  });

  it("k-nearest neighbours votes with the majority of close points", () => {
    const train: LabeledPoint[] = [
      { x: 0, y: 0, label: 0 },
      { x: 0.2, y: 0.1, label: 0 },
      { x: 5, y: 5, label: 1 },
      { x: 5.2, y: 5.1, label: 1 },
      { x: 5.1, y: 4.9, label: 1 },
    ];
    const result = knnClassify(train, { x: 0.1, y: 0.05 }, 3);
    expect(result.label).toBe(0);
    expect(result.neighbors).toHaveLength(3);
    expect(result.neighbors[0].index).toBe(0);
    expect(result.neighbors[1].index).toBe(1);
  });
});

describe("attention illustration", () => {
  it("produces a row-stochastic weight matrix", () => {
    const { tokens, weights } = toyAttention("Who built ShareX for students?");
    expect(tokens).toEqual(["who", "built", "sharex", "for", "students"]);
    expect(weights).toHaveLength(tokens.length);
    for (const row of weights) {
      expect(row).toHaveLength(tokens.length);
      expect(row.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 8);
      expect(row.every((w) => w >= 0 && w <= 1)).toBe(true);
    }
  });

  it("is deterministic and handles empty strings", () => {
    expect(toyAttention("hello world")).toEqual(toyAttention("hello world"));
    expect(toyAttention("")).toEqual({ tokens: [], weights: [] });
    expect(tokenizeSentence("  Hello,   World!!  ")).toEqual(["hello", "world"]);
  });
});
