/** Deterministic PRNG so the sculpture is identical on every render. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function uPoint(t: number, rand: () => number): [number, number] {
  // A geometric "U" monogram: left stem → bottom arc → right stem.
  const stem = 0.34;
  const arc = 0.42;
  const r = rand();
  const jitter = (rand() - 0.5) * 0.055;
  if (r < stem) {
    const k = rand();
    return [-0.62 + jitter + (t - 0.5) * 0.05, 1.12 - k * 1.38];
  }
  if (r < stem + arc) {
    const k = rand();
    const angle = Math.PI + k * Math.PI; // π → 2π (bottom half)
    return [Math.cos(angle) * 0.62 + jitter, -0.26 + Math.sin(angle) * 0.62 + jitter];
  }
  const k = rand();
  return [0.62 + jitter + (t - 0.5) * 0.05, -0.26 + k * 1.38];
}

/**
 * Sample points in the shape of the personal U monogram.
 * Returns xyz positions centered around the origin, ~1.1 units tall.
 */
export function sampleUMonogram(count: number, seed = 1807): Float32Array {
  const rand = mulberry32(seed);
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const [x, y] = uPoint(rand(), rand);
    const z = (rand() - 0.5) * 0.34;
    out[i * 3] = x;
    out[i * 3 + 1] = y - 0.5;
    out[i * 3 + 2] = z;
  }
  return out;
}

/** Random points in a spherical shell, plus the same set pushed outward. */
export function sampleShell(count: number, inner: number, outer: number, seed = 51): Float32Array {
  const rand = mulberry32(seed);
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const u = rand();
    const v = rand();
    const theta = u * Math.PI * 2;
    const phi = Math.acos(2 * v - 1);
    const radius = inner + rand() * (outer - inner);
    out[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    out[i * 3 + 1] = radius * Math.cos(phi) * 0.82;
    out[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
  }
  return out;
}

/** Positions on a torus-knot-like swirl used as the intro's liquid-metal target. */
export function sampleSwirl(count: number, seed = 99): Float32Array {
  const rand = mulberry32(seed);
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const t = (i / count) * Math.PI * 2;
    const p = 2;
    const q = 3;
    const r = 0.72 + 0.18 * Math.cos(q * t);
    const x = r * Math.cos(p * t);
    const y = r * Math.sin(p * t) * 0.82;
    const z = 0.42 * Math.sin(q * t);
    out[i * 3] = x + (rand() - 0.5) * 0.16;
    out[i * 3 + 1] = y + (rand() - 0.5) * 0.16;
    out[i * 3 + 2] = z + (rand() - 0.5) * 0.16;
  }
  return out;
}
