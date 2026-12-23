export interface LM { x: number; y: number; z: number }
const d = (a: LM, b: LM) => Math.hypot(a.x - b.x, a.y - b.y, (a.z - b.z) * 0.6);
/** A finger is up when its tip is clearly further from the wrist than its middle joint. */
export function fingers(h: LM[]) { const w = h[0], up = [[8, 6], [12, 10], [16, 14], [20, 18]].map(([t, m]) => d(h[t], w) > d(h[m], w) * 1.12), thumb = d(h[4], h[17]) > d(h[3], h[17]) * 1.12 && d(h[4], h[5]) > d(h[0], h[5]) * 0.42; return [thumb, ...up]; }
export type Gesture = "Open palm" | "Pinch" | "Point" | "Fist" | `${number} fingers`;
export function gesture(h: LM[]): { name: Gesture; count: number; pinch: number } { const f = fingers(h), count = f.filter(Boolean).length, size = d(h[0], h[9]) || 1, gap = d(h[4], h[8]) / size, pinch = Math.max(0, Math.min(1, 1 - (gap - 0.2) / 0.8)); if (gap < 0.28 && count >= 1) return { name: "Pinch", count: 0, pinch }; if (count === 5) return { name: "Open palm", count, pinch }; if (count === 0) return { name: "Fist", count, pinch }; if (count === 1 && f[1]) return { name: "Point", count, pinch }; return { name: `${count} fingers`, count, pinch }; }
