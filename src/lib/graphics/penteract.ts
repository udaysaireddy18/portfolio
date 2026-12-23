/** Vertices of a 5-cube are the 32 sign patterns; edges join patterns that differ in one place. */
export const penteractEdges: [number, number][] = [];
for (let i = 0; i < 32; i++) for (let b = 0; b < 5; b++) { const j = i ^ (1 << b); if (j > i) penteractEdges.push([i, j]); }
const planes: [number, number, number][] = [[0, 3, 1], [1, 4, 0.7], [2, 3, 0.45], [0, 4, 0.33]];
export function projectPenteract(t: number, out: Float32Array, scale = 1.15) {
  const cs = planes.map(([, , w]) => [Math.cos(t * w), Math.sin(t * w)]);
  const v = [0, 0, 0, 0, 0];
  for (let i = 0; i < 32; i++) {
    for (let d = 0; d < 5; d++) v[d] = i & (1 << d) ? 1 : -1;
    planes.forEach(([a, b], p) => { const [c, s] = cs[p], x = v[a], y = v[b]; v[a] = x * c - y * s; v[b] = x * s + y * c; });
    // perspective from 5D to 4D, then 4D to 3D
    const k5 = 3.4 / (4.4 - v[4]), w = v[3] * k5, k4 = 3 / (4 - w), k = k5 * k4 * scale;
    out[i * 3] = v[0] * k; out[i * 3 + 1] = v[1] * k; out[i * 3 + 2] = v[2] * k;
  }
  return out;
}
