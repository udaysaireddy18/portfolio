export interface Param { id: string; name: string; min: number; max: number; step?: number; value: number; options?: string[]; toggle?: boolean }
export type Values = Record<string, number>;
export interface Pointer { x: number; y: number; down: boolean; over: boolean }
/** What a demonstration returns once it is running. Coordinates are canvas pixels. */
export interface Running {
  frame(dt: number, t: number, v: Values, p: Pointer): void;
  reset?(v: Values): void;
  press?(x: number, y: number, v: Values): void; drag?(x: number, y: number, dx: number, dy: number, v: Values): void; release?(): void;
  /** Returns true when the wheel was used. */
  wheel?(x: number, y: number, dy: number): boolean; key?(k: string, v: Values): boolean;
  /** Extra commands, run by the buttons listed in `actions`. */
  act?(name: string): void;
  info?(): string; dispose(): void;
}
export interface Demo { params: Param[]; hint: string; idea: string; formula?: string; presets?: { name: string; v: Values }[]; actions?: string[]; /** redraw only when something changes */ still?: boolean; maxDpr?: number; create(c: HTMLCanvasElement, v: Values): Running | Promise<Running> }
export const defaults = (d: Demo): Values => Object.fromEntries(d.params.map((p) => [p.id, p.value]));
export const ink = { bg: "#090a0f", fg: "#f5f5f7", mid: "#969ba5", cyan: "#8de8ff", indigo: "#6366f1" };
export const ctx2d = (c: HTMLCanvasElement) => { const g = c.getContext("2d"); if (!g) throw new Error("Canvas is not available."); return g; };
