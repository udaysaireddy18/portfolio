import type { Form } from "@/stores/core";
import { rng } from "@/lib/utils";

/** Particle destinations for each form. Pure functions, so they can be tested. */
const R = 1.5;
export function uCentre(u: number): [number, number] {
  const w = 1.02, top = 1.5, cy = -0.5, h = top - cy, L = 2 * h + Math.PI * w, s = u * L;
  if (s < h) return [-w, top - s];
  if (s < h + Math.PI * w) { const a = Math.PI + (s - h) / w; return [Math.cos(a) * w, cy + Math.sin(a) * w]; }
  return [w, cy + (s - h - Math.PI * w)];
}
/** Head, neck and shoulders as horizontal contours. Stands in until a portrait is supplied. */
function figure(r: () => number, i: number, n: number, o: Float32Array, k: number) {
  const y = 1.45 - Math.floor((i / n) * 78) * (3.1 / 78), a = r() * Math.PI * 2;
  let rx: number, rz: number, z0 = 0;
  if (y > -0.35) { const t = (y - 0.62) / 0.86, s = Math.sqrt(Math.max(0, 1 - t * t)); const jaw = y < 0.4 ? 1 - (0.4 - y) * 0.32 : 1; rx = 0.62 * s * jaw + 0.02; rz = 0.76 * s * jaw + 0.02; }
  else if (y > -0.85) { rx = 0.3; rz = 0.32; z0 = -0.08; }
  else { const t = Math.min(1, (-0.85 - y) / 0.6); rx = 0.3 + 1.05 * Math.sqrt(t); rz = 0.32 + 0.22 * t; z0 = -0.08; }
  const f = Math.max(0, Math.sin(a)); // front of the face
  const g = (c: number, w: number) => Math.exp(-(((y - c) / w) ** 2));
  let z = Math.sin(a) * rz + z0;
  if (y > -0.35) {
    z += f ** 40 * (0.2 * g(0.42, 0.16) + 0.05 * g(0.1, 0.05) + 0.05 * g(-0.18, 0.09));
    const eye = Math.exp(-(((Math.abs(Math.cos(a)) - 0.36) / 0.14) ** 2));
    z -= f * eye * 0.1 * g(0.64, 0.09);
  }
  o[k] = Math.cos(a) * rx * 1.05; o[k + 1] = y * 0.95 - 0.05; o[k + 2] = z;
}
export function formTargets(form: Form | "u", n: number, portrait?: Float32Array | null): Float32Array {
  const o = new Float32Array(n * 3), r = rng(form.length * 97 + 11);
  for (let i = 0; i < n; i++) {
    const k = i * 3;
    if (i % 7 === 0 && form !== "u") { // shared atmospheric dust
      const d = 3 + r() * 5, a = r() * 6.283, z = (r() - 0.5) * 7;
      o[k] = Math.cos(a) * d; o[k + 1] = Math.sin(a) * d * 0.7; o[k + 2] = z; continue;
    }
    if (form === "u") {
      const c = uCentre(r()), a = r() * 6.283, q = Math.sqrt(r());
      o[k] = c[0] + Math.cos(a) * 0.34 * q; o[k + 1] = c[1] + Math.sin(a) * 0.2 * q; o[k + 2] = (r() - 0.5) * 0.42;
    } else if (form === "home") {
      const a = r() * 6.283, d = R + 0.75 + r() ** 2 * 2.4; o[k] = Math.cos(a) * d; o[k + 1] = Math.sin(a) * d; o[k + 2] = (r() - 0.5) * 0.16 * d;
    } else if (form === "identity") {
      if (portrait) { const p = (Math.floor(r() * (portrait.length / 3)) * 3); o[k] = portrait[p]; o[k + 1] = portrait[p + 1]; o[k + 2] = portrait[p + 2]; } else figure(r, i, n, o, k);
    } else if (form === "achievements") {
      const s = 0.42, m = 4, ax = Math.floor(r() * 3), v = [0, 1, 2].map(() => (Math.floor(r() * (2 * m + 1)) - m) * s); v[ax] = (r() - 0.5) * 2 * m * s; o[k] = v[0]; o[k + 1] = v[1]; o[k + 2] = v[2];
    } else if (form === "innovation") {
      const c = i % 23, y = 1 - (c / 22) * 2, q = Math.sqrt(1 - y * y), t = c * 2.39996, d = 0.1 + r() ** 3 * 0.8, a = r() * 6.283, b = Math.acos(2 * r() - 1);
      o[k] = Math.cos(t) * q * 1.9 + Math.sin(b) * Math.cos(a) * d; o[k + 1] = y * 1.7 + Math.cos(b) * d; o[k + 2] = Math.sin(t) * q * 1.9 + Math.sin(b) * Math.sin(a) * d;
    } else if (form === "perspective") { // light gathering into the lens
      const a = r() * 6.283, t = r() ** 0.7, d = 0.12 + t * t * 2.4; o[k] = Math.cos(a) * d; o[k + 1] = Math.sin(a) * d; o[k + 2] = 1.35 + t * 4.4;
    } else { // intelligence: a folded cortex-like shell
      const a = r() * 6.283, b = Math.acos(2 * r() - 1), f = 1 + 0.07 * Math.sin(9 * a + 4 * Math.sin(b * 6)) + 0.05 * Math.cos(11 * b), side = Math.cos(a) > 0 ? 0.06 : -0.06;
      o[k] = Math.sin(b) * Math.cos(a) * 1.95 * f + side; o[k + 1] = Math.cos(b) * 1.45 * f; o[k + 2] = Math.sin(b) * Math.sin(a) * 1.6 * f;
    }
  }
  return o;
}
/** Samples a photograph into depth-lifted points weighted by brightness. */
export async function samplePortrait(url: string, light: boolean): Promise<Float32Array | null> {
  try {
    const img = new Image(); img.src = url; await img.decode();
    const w = 220, h = Math.round((img.height / img.width) * w), c = document.createElement("canvas"); c.width = w; c.height = h;
    const g = c.getContext("2d", { willReadFrequently: true })!; g.drawImage(img, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h).data, out: number[] = [], r = rng(5), s = 3.4 / h;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4, l = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255, p = light ? 1 - l : l;
      if (r() < p * 0.9) out.push((x - w / 2) * s, (h / 2 - y) * s, l * 0.5 - 0.2);
    }
    return out.length > 900 ? new Float32Array(out) : null;
  } catch { return null; }
}
