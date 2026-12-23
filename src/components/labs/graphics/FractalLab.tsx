"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { RotateCcw, ZoomIn } from "lucide-react";
import { renderFractalRows, type FractalPalette, type FractalView } from "@/lib/labs/fractal";

const W = 320;
const H = 240;
const ROWS_PER_FRAME = 16;
const PALETTES: FractalPalette[] = ["plasma", "ember", "mono"];
const JULIA = { cx: -0.7269, cy: 0.1889 };

interface ViewState {
  centerX: number;
  centerY: number;
  halfHeight: number;
}

const MANDELBROT_HOME: ViewState = { centerX: -0.6, centerY: 0, halfHeight: 1.25 };
const JULIA_HOME: ViewState = { centerX: 0, centerY: 0, halfHeight: 1.35 };

export default function FractalLab() {
  const [julia, setJulia] = useState(false);
  const [view, setView] = useState<ViewState>(MANDELBROT_HOME);
  const [maxIter, setMaxIter] = useState(120);
  const [palette, setPalette] = useState<FractalPalette>("plasma");
  const [progress, setProgress] = useState(100);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const out = new Uint8ClampedArray(W * H * 4);
    const image = new ImageData(out, W, H);
    const fullView: FractalView = { ...view, maxIter, palette, julia: julia ? JULIA : null };
    let y = 0;
    let raf = 0;
    let cancelled = false;
    setProgress(0);

    const step = () => {
      if (cancelled) return;
      const until = Math.min(H, y + ROWS_PER_FRAME);
      renderFractalRows(out, W, H, fullView, y, until);
      y = until;
      ctx.putImageData(image, 0, 0);
      setProgress(Math.round((y / H) * 100));
      if (y < H) raf = window.requestAnimationFrame(step);
    };
    raf = window.requestAnimationFrame(step);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
    };
  }, [view, maxIter, palette, julia]);

  const zoomAt = (event: MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const u = (event.clientX - rect.left) / rect.width;
    const v = (event.clientY - rect.top) / rect.height;
    const aspect = W / H;
    const cx = view.centerX + (u - 0.5) * 2 * view.halfHeight * aspect;
    const cy = view.centerY + (v - 0.5) * 2 * view.halfHeight;
    setView({ centerX: cx, centerY: cy, halfHeight: view.halfHeight * 0.55 });
  };

  const toggleJulia = () => {
    setJulia((j) => {
      const next = !j;
      setView(next ? JULIA_HOME : MANDELBROT_HOME);
      return next;
    });
  };

  return (
    <div className="lab-card">
      <div className="lab-card-head">
        <div>
          <p className="mono-label">Computer graphics · fractals</p>
          <h4>Escape-time rendering of the Mandelbrot &amp; Julia sets</h4>
        </div>
        <span className="tag">
          <ZoomIn size={12} aria-hidden="true" /> Click the image to zoom
        </span>
      </div>

      <div className="fractal-layout">
        <div className="fractal-stage">
          <canvas
            ref={canvasRef}
            width={W}
            height={H}
            className="fractal-canvas"
            onClick={zoomAt}
            role="img"
            aria-label={`${julia ? "Julia" : "Mandelbrot"} set fractal, ${maxIter} maximum iterations, zoom factor ${(1.25 / view.halfHeight).toFixed(1)}. Click to zoom in at that point.`}
          />
          {progress < 100 && (
            <div className="ray-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} aria-label="Fractal render progress">
              <span style={{ width: `${progress}%` }} />
            </div>
          )}
          <div className="ray-stage-foot mono-label">
            <span>centre ({view.centerX.toFixed(4)}, {view.centerY.toFixed(4)})</span>
            <span>window ±{view.halfHeight.toFixed(4)}</span>
          </div>
        </div>

        <div className="ray-controls">
          <div className="ds-tabs" role="group" aria-label="Fractal type">
            <button type="button" className={`chip-btn ${!julia ? "is-active" : ""}`} aria-pressed={!julia} onClick={toggleJulia}>
              Mandelbrot
            </button>
            <button type="button" className={`chip-btn ${julia ? "is-active" : ""}`} aria-pressed={julia} onClick={toggleJulia}>
              Julia
            </button>
          </div>
          <label className="lab-slider-row">
            <span className="mono-label">Max iterations · {maxIter}</span>
            <input type="range" min={40} max={320} step={20} value={maxIter} onChange={(e) => setMaxIter(Number(e.target.value))} aria-label="Maximum iterations" />
          </label>
          <div>
            <span className="mono-label">Palette</span>
            <div className="ds-tabs ray-palettes" role="group" aria-label="Fractal palette">
              {PALETTES.map((p) => (
                <button key={p} type="button" className={`chip-btn ${palette === p ? "is-active" : ""}`} aria-pressed={palette === p} onClick={() => setPalette(p)}>
                  {p}
                </button>
              ))}
            </div>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setView(julia ? JULIA_HOME : MANDELBROT_HOME)}>
            <RotateCcw size={13} aria-hidden="true" /> Reset view
          </button>
          <p className="lab-explain">
            For every pixel, the renderer iterates z ← z² + c starting from z = 0. Points that stay bounded for {maxIter}{" "}
            iterations are inside the set (dark); the rest are coloured by how quickly they escaped. Click any pixel to zoom 1.8×
            around it. In Julia mode c is fixed at {JULIA.cx} + {JULIA.cy}i and each pixel is the starting value of z.
          </p>
        </div>
      </div>
      <p className="lab-explain">
        <strong>Where you have seen this:</strong> escape-time loops are a tiny fragment-shader workload. A GPU runs this for
        every pixel in parallel; here JavaScript walks the pixels in chunks so the page stays responsive.
      </p>
    </div>
  );
}
