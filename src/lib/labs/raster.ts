/** Tiny 3D rotation/projection helpers for the wireframe rasterizer demo. */

export interface V3 {
  x: number;
  y: number;
  z: number;
}

export interface P2 {
  x: number;
  y: number;
  depth: number;
}

export function rotateY(p: V3, angle: number): V3 {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return { x: p.x * c + p.z * s, y: p.y, z: -p.x * s + p.z * c };
}

export function rotateX(p: V3, angle: number): V3 {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return { x: p.x, y: p.y * c - p.z * s, z: p.y * s + p.z * c };
}

/** Perspective projection. Returns normalised screen coordinates roughly in [-1, 1]. */
export function project(p: V3, fovDeg: number, distance = 4.2): P2 {
  const f = 1 / Math.tan((fovDeg * Math.PI) / 360);
  const denom = p.z + distance;
  const scale = f / Math.max(0.2, denom);
  return { x: p.x * scale * 0.5, y: -p.y * scale * 0.5, depth: denom };
}

export const CUBE_VERTICES: V3[] = [
  { x: -1, y: -1, z: -1 },
  { x: 1, y: -1, z: -1 },
  { x: 1, y: 1, z: -1 },
  { x: -1, y: 1, z: -1 },
  { x: -1, y: -1, z: 1 },
  { x: 1, y: -1, z: 1 },
  { x: 1, y: 1, z: 1 },
  { x: -1, y: 1, z: 1 },
];

export const CUBE_EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 0],
  [4, 5], [5, 6], [6, 7], [7, 4],
  [0, 4], [1, 5], [2, 6], [3, 7],
];

export const CUBE_FACES: number[][] = [
  [0, 1, 2, 3],
  [4, 5, 6, 7],
  [0, 1, 5, 4],
  [2, 3, 7, 6],
  [1, 2, 6, 5],
  [0, 3, 7, 4],
];

export interface ProjectedCube {
  points: P2[];
  /** Faces sorted far → near with a normal-based shade in [0, 1]. */
  faces: { indices: number[]; shade: number }[];
  edges: [P2, P2][];
}

export function buildCube(angleX: number, angleY: number, fovDeg: number): ProjectedCube {
  const rotated = CUBE_VERTICES.map((v) => rotateX(rotateY(v, angleY), angleX));
  const points = rotated.map((p) => project(p, fovDeg));
  const faces = CUBE_FACES.map((indices) => {
    const a = rotated[indices[0]];
    const b = rotated[indices[1]];
    const c = rotated[indices[2]];
    const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z;
    const vx = c.x - a.x, vy = c.y - a.y, vz = c.z - a.z;
    const nx = uy * vz - uz * vy;
    const ny = uz * vx - ux * vz;
    const nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1;
    // Light direction roughly from the camera's upper-left.
    const light = [0.35, 0.55, -0.75];
    const shade = Math.abs((nx * light[0] + ny * light[1] + nz * light[2]) / l);
    const depth = indices.reduce((sum, i) => sum + points[i].depth, 0) / indices.length;
    return { indices, shade, depth };
  })
    .sort((a, b) => b.depth - a.depth)
    .map(({ indices, shade }) => ({ indices, shade }));
  const edges = CUBE_EDGES.map(([a, b]) => [points[a], points[b]] as [P2, P2]);
  return { points, faces, edges };
}
