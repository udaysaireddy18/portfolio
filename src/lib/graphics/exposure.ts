export interface Shot { aperture: number; shutter: number; iso: number; wb: number; focus: number; focal: number }
export const apertures = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16, 22];
/** Shutter times in seconds, slowest first. */
export const shutters = [1, 1 / 2, 1 / 4, 1 / 8, 1 / 15, 1 / 30, 1 / 60, 1 / 125, 1 / 250, 1 / 500, 1 / 1000, 1 / 2000];
export const isos = [100, 200, 400, 800, 1600, 3200, 6400, 12800];
export const shutterName = (t: number) => (t >= 1 ? `${t} s` : `1/${Math.round(1 / t)}`);
/** Light level of the simulated evening street, at ISO 100. */
export const SCENE_EV = 6;
/** Stops brighter (+) or darker (−) than a balanced exposure. */
export const stops = (s: Pick<Shot, "aperture" | "shutter" | "iso">, scene = SCENE_EV) => scene - (Math.log2(s.aperture ** 2 / s.shutter) - Math.log2(s.iso / 100));
const COC = 0.03; // mm, usual full-frame allowance
/** Near and far limits of acceptable sharpness, in metres. */
export function depthOfField(s: Pick<Shot, "aperture" | "focus" | "focal">) { const f = s.focal, d = s.focus * 1000, H = (f * f) / (s.aperture * COC) + f; const near = (d * (H - f)) / (H + d - 2 * f), far = d >= H ? Infinity : (d * (H - f)) / (H - d); return { near: near / 1000, far: far / 1000, hyperfocal: H / 1000 }; }
/** Blur disc for something at `at` metres, as a fraction of the 36 mm frame width. */
export function blur(s: Pick<Shot, "aperture" | "focus" | "focal">, at: number) { const f = s.focal, d = s.focus * 1000, x = at * 1000; return ((f * f) / s.aperture) * (Math.abs(x - d) / (x * (d - f))) / 36; }
export function advice(s: Shot): string[] {
  const e = stops(s), o: string[] = [], dof = depthOfField(s);
  o.push(Math.abs(e) < 0.5 ? "The exposure is balanced." : e > 0 ? `About ${e.toFixed(1)} stops too bright. Use a faster shutter, a smaller aperture or a lower ISO.` : `About ${(-e).toFixed(1)} stops too dark. Use a slower shutter, a wider aperture or a higher ISO.`);
  if (s.shutter > 1 / s.focal) o.push(`Slower than 1/${s.focal}, so handheld shake is likely. Use a tripod or stabilisation.`);
  if (s.shutter >= 1 / 15) o.push("Moving lights draw trails."); if (s.iso >= 3200) o.push("Noise is visible in the shadows.");
  if (s.focus < dof.near || dof.far < 3 || dof.near > 3) o.push("The subject, three metres away, is out of focus."); if (Math.abs(s.wb - 4300) > 1500) o.push(s.wb < 4300 ? "The white balance is set for warmer light than this, so the picture turns blue." : "The white balance is set for cooler light than this, so the picture turns orange.");
  return o;
}
