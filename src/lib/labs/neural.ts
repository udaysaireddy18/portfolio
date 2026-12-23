/**
 * A tiny hand-written neural network (2 → hidden tanh → 1 sigmoid) trained with
 * full-batch gradient descent on BCE loss. It exists so the AI Lab can show
 * real forward/backward passes in the browser — no ML library is loaded.
 */

export type DatasetKind = "xor" | "circles" | "spiral" | "linear";

export interface Point {
  x: number;
  y: number;
  label: 0 | 1;
}

/** Small deterministic PRNG (mulberry32) so experiments are reproducible. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeDataset(kind: DatasetKind, count = 160, noise = 0.06, seed = 42): Point[] {
  const rand = mulberry32(seed);
  const points: Point[] = [];
  const flip = (label: 0 | 1): 0 | 1 => (rand() < noise ? ((1 - label) as 0 | 1) : label);

  if (kind === "xor") {
    const perQuadrant = Math.max(1, Math.floor(count / 4));
    const quadrants: [number, number, 0 | 1][] = [
      [-1, -1, 0],
      [1, -1, 1],
      [-1, 1, 1],
      [1, 1, 0],
    ];
    for (const [sx, sy, label] of quadrants) {
      for (let i = 0; i < perQuadrant; i++) {
        const x = sx * (0.14 + rand() * 0.82) + (rand() - 0.5) * noise;
        const y = sy * (0.14 + rand() * 0.82) + (rand() - 0.5) * noise;
        points.push({ x: clamp(x), y: clamp(y), label: flip(label) });
      }
    }
  } else if (kind === "circles") {
    const half = Math.floor(count / 2);
    for (let i = 0; i < half; i++) {
      const angle = rand() * Math.PI * 2;
      const radius = 0.12 + rand() * 0.24 + (rand() - 0.5) * noise;
      points.push({ x: clamp(Math.cos(angle) * radius), y: clamp(Math.sin(angle) * radius), label: flip(1) });
    }
    for (let i = 0; i < half; i++) {
      const angle = rand() * Math.PI * 2;
      const radius = 0.74 + rand() * 0.24 + (rand() - 0.5) * noise;
      points.push({ x: clamp(Math.cos(angle) * radius), y: clamp(Math.sin(angle) * radius), label: flip(0) });
    }
  } else if (kind === "spiral") {
    const perArm = Math.floor(count / 2);
    for (let arm = 0; arm < 2; arm++) {
      for (let i = 0; i < perArm; i++) {
        const t = (i / perArm) * 1.0 + 0.04;
        const radius = 0.08 + t * 0.95;
        const angle = t * 3.6 * Math.PI + arm * Math.PI;
        points.push({
          x: clamp(Math.cos(angle) * radius + (rand() - 0.5) * noise),
          y: clamp(Math.sin(angle) * radius + (rand() - 0.5) * noise),
          label: arm === 0 ? 1 : 0,
        });
      }
    }
  } else {
    for (let i = 0; i < count; i++) {
      const x = rand() * 2 - 1;
      const y = rand() * 2 - 1;
      const label = x * 0.8 + y * 0.6 > 0.06 ? 1 : 0;
      points.push({ x, y, label: flip(label as 0 | 1) });
    }
  }
  return points;
}

function clamp(v: number): number {
  return Math.max(-1, Math.min(1, v));
}

const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));

export interface Network {
  hidden: number;
  w1: number[][]; // [hidden][2]
  b1: number[];
  w2: number[]; // [hidden]
  b2: number;
}

export function createNetwork(hidden = 6, seed = 7): Network {
  const rand = mulberry32(seed + hidden * 101);
  const limit1 = Math.sqrt(6 / (2 + hidden));
  const limit2 = Math.sqrt(6 / (hidden + 1));
  return {
    hidden,
    w1: Array.from({ length: hidden }, () => [(rand() * 2 - 1) * limit1, (rand() * 2 - 1) * limit1]),
    b1: Array.from({ length: hidden }, () => (rand() * 2 - 1) * 0.5),
    w2: Array.from({ length: hidden }, () => (rand() * 2 - 1) * limit2),
    b2: 0,
  };
}

export function forward(net: Network, x: number, y: number): { hidden: number[]; z: number; output: number } {
  const hidden: number[] = new Array(net.hidden);
  let sum = net.b2;
  for (let j = 0; j < net.hidden; j++) {
    const h = Math.tanh(net.w1[j][0] * x + net.w1[j][1] * y + net.b1[j]);
    hidden[j] = h;
    sum += h * net.w2[j];
  }
  return { hidden, z: sum, output: sigmoid(sum) };
}

export function predict(net: Network, x: number, y: number): 0 | 1 {
  return forward(net, x, y).output >= 0.5 ? 1 : 0;
}

export function evaluate(net: Network, data: Point[]): { loss: number; accuracy: number } {
  if (data.length === 0) return { loss: 0, accuracy: 0 };
  let loss = 0;
  let correct = 0;
  for (const p of data) {
    const { output } = forward(net, p.x, p.y);
    const clipped = Math.min(1 - 1e-9, Math.max(1e-9, output));
    loss += -(p.label * Math.log(clipped) + (1 - p.label) * Math.log(1 - clipped));
    if ((output >= 0.5 ? 1 : 0) === p.label) correct++;
  }
  return { loss: loss / data.length, accuracy: correct / data.length };
}

/** One full-batch gradient descent step. Returns a new network (immutable). */
export function trainEpoch(net: Network, data: Point[], learningRate: number): { net: Network; loss: number } {
  const hidden = net.hidden;
  const gw1 = Array.from({ length: hidden }, () => [0, 0]);
  const gb1 = new Array<number>(hidden).fill(0);
  const gw2 = new Array<number>(hidden).fill(0);
  let gb2 = 0;
  let loss = 0;
  const n = data.length || 1;

  for (const p of data) {
    const { hidden: h, output } = forward(net, p.x, p.y);
    const clipped = Math.min(1 - 1e-9, Math.max(1e-9, output));
    loss += -(p.label * Math.log(clipped) + (1 - p.label) * Math.log(1 - clipped));
    const dz = output - p.label;
    gb2 += dz;
    for (let j = 0; j < hidden; j++) {
      gw2[j] += dz * h[j];
      const dh = dz * net.w2[j];
      const dpre = dh * (1 - h[j] * h[j]);
      gw1[j][0] += dpre * p.x;
      gw1[j][1] += dpre * p.y;
      gb1[j] += dpre;
    }
  }

  const next: Network = {
    hidden,
    w1: net.w1.map((row, j) => [row[0] - (learningRate * gw1[j][0]) / n, row[1] - (learningRate * gw1[j][1]) / n]),
    b1: net.b1.map((b, j) => b - (learningRate * gb1[j]) / n),
    w2: net.w2.map((w, j) => w - (learningRate * gw2[j]) / n),
    b2: net.b2 - (learningRate * gb2) / n,
  };
  return { net: next, loss: loss / n };
}

/** Train for a fixed number of epochs (used by tests and offline experiments). */
export function trainNetwork(
  data: Point[],
  options: { hidden?: number; epochs?: number; learningRate?: number; seed?: number } = {},
): { net: Network; history: number[]; accuracy: number } {
  const { hidden = 6, epochs = 800, learningRate = 0.5, seed = 7 } = options;
  let net = createNetwork(hidden, seed);
  const history: number[] = [];
  for (let epoch = 0; epoch < epochs; epoch++) {
    const result = trainEpoch(net, data, learningRate);
    net = result.net;
    history.push(result.loss);
  }
  return { net, history, accuracy: evaluate(net, data).accuracy };
}

/** Sample the decision surface on a [-1,1]² grid for canvas painting. */
export function decisionGrid(net: Network, resolution = 40): Float32Array {
  const grid = new Float32Array(resolution * resolution);
  for (let gy = 0; gy < resolution; gy++) {
    for (let gx = 0; gx < resolution; gx++) {
      const x = ((gx + 0.5) / resolution) * 2 - 1;
      const y = ((gy + 0.5) / resolution) * 2 - 1;
      grid[gy * resolution + gx] = forward(net, x, y).output;
    }
  }
  return grid;
}
