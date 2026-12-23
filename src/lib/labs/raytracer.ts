/**
 * A compact CPU ray tracer for the Graphics Lab. It traces real primary,
 * shadow and one-bounce reflection rays over a tiny fixed scene, and writes
 * rows into an RGBA buffer so the browser can render it progressively.
 */

export type Vec3 = [number, number, number];

export interface Sphere {
  center: Vec3;
  radius: number;
  color: Vec3;
  metallic: number; // 0 = matte, 1 = chrome
  checker?: boolean;
}

export type RayPalette = "studio" | "ember" | "ocean";

export interface RayOptions {
  palette: RayPalette;
  /** Light azimuth in degrees (0–360). */
  lightAngle: number;
  /** Maximum reflection bounces (0–2). */
  bounces: number;
}

export const RAY_PALETTES: Record<RayPalette, { a: Vec3; b: Vec3; c: Vec3; skyTop: Vec3; skyBottom: Vec3; floor: Vec3 }> = {
  studio: {
    a: [0.86, 0.2, 0.24],
    b: [0.92, 0.94, 0.98],
    c: [0.2, 0.42, 0.86],
    skyTop: [0.05, 0.07, 0.13],
    skyBottom: [0.22, 0.26, 0.36],
    floor: [0.5, 0.52, 0.58],
  },
  ember: {
    a: [0.95, 0.45, 0.16],
    b: [0.98, 0.9, 0.8],
    c: [0.55, 0.16, 0.34],
    skyTop: [0.1, 0.04, 0.08],
    skyBottom: [0.48, 0.24, 0.18],
    floor: [0.62, 0.5, 0.44],
  },
  ocean: {
    a: [0.1, 0.68, 0.72],
    b: [0.9, 0.95, 1],
    c: [0.2, 0.3, 0.82],
    skyTop: [0.02, 0.07, 0.14],
    skyBottom: [0.16, 0.38, 0.52],
    floor: [0.46, 0.56, 0.62],
  },
};

export function sceneFor(palette: RayPalette): Sphere[] {
  const p = RAY_PALETTES[palette];
  return [
    { center: [-1.65, 0.62, 0.2], radius: 0.62, color: p.a, metallic: 0, checker: true },
    { center: [0, 0.82, -0.1], radius: 0.82, color: p.b, metallic: 0.9 },
    { center: [1.72, 0.56, 0.35], radius: 0.56, color: p.c, metallic: 0.15 },
    { center: [0.95, 0.24, 1.4], radius: 0.24, color: p.a, metallic: 0.7 },
  ];
}

const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s];
const mulV = (a: Vec3, b: Vec3): Vec3 => [a[0] * b[0], a[1] * b[1], a[2] * b[2]];
const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a: Vec3): number => Math.sqrt(dot(a, a));
const norm = (a: Vec3): Vec3 => {
  const l = len(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

export interface Ray {
  origin: Vec3;
  dir: Vec3;
}

interface Hit {
  t: number;
  normal: Vec3;
  point: Vec3;
  color: Vec3;
  metallic: number;
  checker: boolean;
}

const MAX_DIST = 60;

function intersectScene(ray: Ray, spheres: Sphere[]): Hit | null {
  let best: Hit | null = null;

  for (const s of spheres) {
    const oc = sub(ray.origin, s.center);
    const b = dot(oc, ray.dir);
    const c = dot(oc, oc) - s.radius * s.radius;
    const disc = b * b - c;
    if (disc < 0) continue;
    const sq = Math.sqrt(disc);
    const t = -b - sq;
    if (t < 0.001) continue;
    if (best && t > best.t) continue;
    const point = add(ray.origin, mul(ray.dir, t));
    let normal = mul(sub(point, s.center), 1 / s.radius);
    let color = s.color;
    if (s.checker) {
      // Latitude/longitude style checker pattern on the sphere itself.
      const theta = Math.acos(Math.max(-1, Math.min(1, normal[1])));
      const phi = Math.atan2(normal[2], normal[0]);
      const tile = Math.floor((theta / Math.PI) * 8) + Math.floor(((phi + Math.PI) / (Math.PI * 2)) * 12);
      if (tile % 2 === 0) color = mul(s.color, 0.45);
    }
    if (normal[0] * ray.dir[0] + normal[1] * ray.dir[1] + normal[2] * ray.dir[2] > 0) normal = mul(normal, -1);
    best = { t, normal, point, color, metallic: s.metallic, checker: Boolean(s.checker) };
  }

  // Ground plane y = 0.
  if (Math.abs(ray.dir[1]) > 1e-6) {
    const t = -ray.origin[1] / ray.dir[1];
    if (t > 0.001 && t < MAX_DIST && (!best || t < best.t)) {
      const point = add(ray.origin, mul(ray.dir, t));
      const checker = (Math.floor(point[0]) + Math.floor(point[2])) & 1;
      const dist = Math.sqrt(point[0] * point[0] + point[2] * point[2]);
      const fade = Math.max(0, Math.min(1, 1 - dist / 16));
      const base = checker ? 0.22 : 0.85;
      const floor = [base, base, base * 1.04] as Vec3;
      best = {
        t,
        normal: [0, 1, 0],
        point,
        color: mul(floor, 0.35 + fade * 0.65),
        metallic: 0,
        checker: false,
      };
    }
  }
  return best;
}

function skyColor(dir: Vec3, palette: RayPalette): Vec3 {
  const p = RAY_PALETTES[palette];
  const t = clamp01(dir[1] * 0.5 + 0.5);
  // Smoothstep for a calmer horizon.
  const s = t * t * (3 - 2 * t);
  return [
    p.skyBottom[0] + (p.skyTop[0] - p.skyBottom[0]) * s,
    p.skyBottom[1] + (p.skyTop[1] - p.skyBottom[1]) * s,
    p.skyBottom[2] + (p.skyTop[2] - p.skyBottom[2]) * s,
  ];
}

function shade(ray: Ray, spheres: Sphere[], opts: RayOptions, depth: number): Vec3 {
  const hit = intersectScene(ray, spheres);
  if (!hit) return skyColor(ray.dir, opts.palette);

  const lightDir = norm([
    Math.cos((opts.lightAngle * Math.PI) / 180) * 0.75,
    1.15,
    Math.sin((opts.lightAngle * Math.PI) / 180) * 0.75,
  ] as Vec3);
  const viewDir = mul(ray.dir, -1);
  const bounce = sub(ray.dir, mul(hit.normal, 2 * dot(ray.dir, hit.normal)));

  // Ambient + hemisphere tint.
  let color: Vec3 = mul(mulV(hit.color, [0.34, 0.36, 0.44] as Vec3), 1);

  // Shadow test.
  const shadowRay: Ray = { origin: add(hit.point, mul(hit.normal, 0.002)), dir: lightDir };
  const blocked = depth === 0 ? intersectScene(shadowRay, spheres) : null;
  if (!blocked) {
    const diffuse = Math.max(0, dot(hit.normal, lightDir));
    const half = norm(add(lightDir, viewDir));
    const spec = Math.pow(Math.max(0, dot(hit.normal, half)), hit.metallic > 0.5 ? 90 : 36);
    const specStrength = hit.metallic > 0.5 ? 0.5 : 0.35;
    const lightColor: Vec3 = [1.0, 0.94, 0.84];
    color = add(color, mul(mulV(hit.color, lightColor), diffuse * 0.95));
    color = add(color, mul(lightColor, spec * specStrength));
  } else if (depth === 0) {
    // Still give a little rim light so shadowed shapes stay readable.
    color = add(color, mul(hit.color, 0.06));
  }

  if (hit.metallic > 0.2 && depth < opts.bounces) {
    const reflected = shade({ origin: add(hit.point, mul(hit.normal, 0.003)), dir: bounce }, spheres, opts, depth + 1);
    color = [
      color[0] * (1 - hit.metallic) + reflected[0] * hit.metallic * 0.92,
      color[1] * (1 - hit.metallic) + reflected[1] * hit.metallic * 0.92,
      color[2] * (1 - hit.metallic) + reflected[2] * hit.metallic * 0.92,
    ];
  }

  // Distance fog toward the sky colour.
  const fog = clamp01((hit.t - 9) / 22);
  if (fog > 0) {
    const sky = skyColor(ray.dir, opts.palette);
    color = [
      color[0] + (sky[0] - color[0]) * fog,
      color[1] + (sky[1] - color[1]) * fog,
      color[2] + (sky[2] - color[2]) * fog,
    ];
  }
  return color;
}

const CAMERA = { origin: [0, 1.35, 5.4] as Vec3, lookAt: [0, 0.78, 0] as Vec3, fov: 46 };

function cameraBasis() {
  const forward = norm(sub(CAMERA.lookAt, CAMERA.origin));
  const right = norm([-forward[2], 0, forward[0]] as Vec3);
  const up: Vec3 = [
    right[1] * forward[2] - right[2] * forward[1],
    right[2] * forward[0] - right[0] * forward[2],
    right[0] * forward[1] - right[1] * forward[0],
  ];
  const tanHalf = Math.tan((CAMERA.fov * Math.PI) / 360);
  return { right, up: norm(up), forward, tanHalf };
}

/** Writes RGBA pixels for rows [y0, y1) into `out` (length = width * height * 4). */
export function traceRows(
  out: Uint8ClampedArray,
  width: number,
  height: number,
  y0: number,
  y1: number,
  opts: RayOptions,
): void {
  const spheres = sceneFor(opts.palette);
  const { right, up, forward, tanHalf } = cameraBasis();
  const aspect = width / height;
  for (let y = y0; y < y1; y++) {
    for (let x = 0; x < width; x++) {
      const u = ((x + 0.5) / width) * 2 - 1;
      const v = 1 - ((y + 0.5) / height) * 2;
      const dir = norm(
        add(add(forward, mul(right, u * aspect * tanHalf)), mul(up, v * tanHalf)),
      );
      const c = shade({ origin: CAMERA.origin, dir }, spheres, opts, 0);
      const idx = (y * width + x) * 4;
      // Gamma-ish tone curve for nicer highlights.
      out[idx] = Math.round(Math.pow(clamp01(c[0]), 0.4545) * 255);
      out[idx + 1] = Math.round(Math.pow(clamp01(c[1]), 0.4545) * 255);
      out[idx + 2] = Math.round(Math.pow(clamp01(c[2]), 0.4545) * 255);
      out[idx + 3] = 255;
    }
  }
}

export function renderRaytracer(width: number, height: number, opts: RayOptions): Uint8ClampedArray {
  const out = new Uint8ClampedArray(width * height * 4);
  traceRows(out, width, height, 0, height, opts);
  return out;
}
