/** Mandelbrot / Julia set row renderer for the Graphics Lab. Pure pixel maths. */

export type FractalPalette = "plasma" | "ember" | "mono";

export interface FractalView {
  centerX: number;
  centerY: number;
  /** Half-height of the view window in the complex plane. */
  halfHeight: number;
  maxIter: number;
  palette: FractalPalette;
  /** When set, renders a Julia set instead of the Mandelbrot set. */
  julia?: { cx: number; cy: number } | null;
}

export const FRACTAL_PALETTES: Record<FractalPalette, [number, number, number][]> = {
  plasma: [
    [5, 7, 18],
    [30, 38, 110],
    [99, 102, 241],
    [141, 232, 255],
    [245, 245, 247],
  ],
  ember: [
    [12, 5, 6],
    [92, 22, 30],
    [214, 92, 36],
    [255, 208, 122],
    [255, 248, 236],
  ],
  mono: [
    [6, 6, 8],
    [48, 50, 58],
    [120, 124, 134],
    [206, 210, 220],
    [245, 245, 247],
  ],
};

export function iteratePoint(
  x0: number,
  y0: number,
  maxIter: number,
  julia?: { cx: number; cy: number } | null,
): { iterations: number; escaped: boolean } {
  let x = julia ? x0 : 0;
  let y = julia ? y0 : 0;
  let i = 0;
  while (i < maxIter) {
    const x2 = x * x;
    const y2 = y * y;
    if (x2 + y2 > 4) return { iterations: i, escaped: true };
    const nextX = x2 - y2 + (julia ? julia.cx : x0);
    const nextY = 2 * x * y + (julia ? julia.cy : y0);
    x = nextX;
    y = nextY;
    i++;
  }
  return { iterations: maxIter, escaped: false };
}

export function paletteAt(palette: FractalPalette, t: number): [number, number, number] {
  const stops = FRACTAL_PALETTES[palette];
  const clamped = Math.max(0, Math.min(0.9999, t));
  const scaled = clamped * (stops.length - 1);
  const idx = Math.floor(scaled);
  const f = scaled - idx;
  const a = stops[idx];
  const b = stops[idx + 1];
  return [
    Math.round(a[0] + (b[0] - a[0]) * f),
    Math.round(a[1] + (b[1] - a[1]) * f),
    Math.round(a[2] + (b[2] - a[2]) * f),
  ];
}

/** Writes RGBA rows [y0, y1) into `out` (length = width * height * 4). */
export function renderFractalRows(
  out: Uint8ClampedArray,
  width: number,
  height: number,
  view: FractalView,
  y0: number,
  y1: number,
): void {
  const aspect = width / height;
  for (let y = y0; y < y1; y++) {
    const cy = view.centerY + ((y + 0.5) / height - 0.5) * 2 * view.halfHeight;
    for (let x = 0; x < width; x++) {
      const cx = view.centerX + ((x + 0.5) / width - 0.5) * 2 * view.halfHeight * aspect;
      const { iterations, escaped } = iteratePoint(cx, cy, view.maxIter, view.julia ?? null);
      const idx = (y * width + x) * 4;
      if (!escaped) {
        const [r, g, b] = FRACTAL_PALETTES[view.palette][0];
        out[idx] = r;
        out[idx + 1] = g;
        out[idx + 2] = b;
      } else {
        // Smooth logarithmic colouring so bands flow instead of stepping.
        const smooth = iterations + 1 - Math.log2(Math.log2(iterations + 2) + 1);
        const t = Math.pow(Math.max(0, smooth) / view.maxIter, 0.42);
        const [r, g, b] = paletteAt(view.palette, 1 - t);
        out[idx] = r;
        out[idx + 1] = g;
        out[idx + 2] = b;
      }
      out[idx + 3] = 255;
    }
  }
}

export function renderFractal(width: number, height: number, view: FractalView): Uint8ClampedArray {
  const out = new Uint8ClampedArray(width * height * 4);
  renderFractalRows(out, width, height, view, 0, height);
  return out;
}
