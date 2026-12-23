"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Sun } from "lucide-react";
import { RAY_PALETTES, traceRows, type RayPalette } from "@/lib/labs/raytracer";

const W = 300;
const H = 188;
const ROWS_PER_FRAME = 12;
const PALETTES: RayPalette[] = ["studio", "ember", "ocean"];

export default function RayTracerLab() {
  const [palette, setPalette] = useState<RayPalette>("studio");
  const [lightAngle, setLightAngle] = useState(38);
  const [bounces, setBounces] = useState(1);
  const [runId, setRunId] = useState(0);
  const [progress, setProgress] = useState(100);
  const [elapsed, setElapsed] = useState<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const out = new Uint8ClampedArray(W * H * 4);
    const image = new ImageData(out, W, H);
    let y = 0;
    let raf = 0;
    let cancelled = false;
    const start = performance.now();
    setProgress(0);
    setElapsed(null);

    const step = () => {
      if (cancelled) return;
      const until = Math.min(H, y + ROWS_PER_FRAME);
      traceRows(out, W, H, y, until, { palette, lightAngle, bounces });
      y = until;
      ctx.putImageData(image, 0, 0);
      setProgress(Math.round((y / H) * 100));
      if (y < H) {
        raf = window.requestAnimationFrame(step);
      } else {
        setElapsed(Math.round(performance.now() - start));
      }
    };
    raf = window.requestAnimationFrame(step);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
    };
  }, [palette, lightAngle, bounces, runId]);

  return (
    <div className="lab-card">
      <div className="lab-card-head">
        <div>
          <p className="mono-label">Computer graphics · ray tracing</p>
          <h4>Every pixel is a ray cast into a tiny 3D scene</h4>
        </div>
        <span className="tag">
          <Sun size={12} aria-hidden="true" /> CPU · progressive
        </span>
      </div>

      <div className="ray-layout">
        <div className="ray-stage">
          <canvas ref={canvasRef} width={W} height={H} className="ray-canvas" role="img" aria-label={`Ray traced scene with a matte checker sphere, a reflective chrome sphere and a smaller accent sphere on a checkerboard floor. Palette ${palette}, light angle ${lightAngle} degrees, ${bounces} reflection bounce(s).`} />
          {progress < 100 && (
            <div className="ray-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} aria-label="Render progress">
              <span style={{ width: `${progress}%` }} />
            </div>
          )}
          <div className="ray-stage-foot mono-label">
            <span>{W} × {H} rays · {bounces === 0 ? "no reflections" : `${bounces} reflection bounce${bounces > 1 ? "s" : ""}`}</span>
            <span aria-live="polite">{elapsed === null ? (progress < 100 ? `rendering ${progress}%` : "done") : `rendered in ${elapsed} ms`}</span>
          </div>
        </div>

        <div className="ray-controls">
          <div>
            <span className="mono-label">Palette</span>
            <div className="ds-tabs ray-palettes" role="group" aria-label="Scene palette">
              {PALETTES.map((p) => (
                <button key={p} type="button" className={`chip-btn ${palette === p ? "is-active" : ""}`} aria-pressed={palette === p} onClick={() => setPalette(p)}>
                  {p}
                </button>
              ))}
            </div>
          </div>
          <label className="lab-slider-row">
            <span className="mono-label">Light direction · {lightAngle}°</span>
            <input type="range" min={0} max={360} step={5} value={lightAngle} onChange={(e) => setLightAngle(Number(e.target.value))} aria-label="Light angle in degrees" />
          </label>
          <label className="lab-slider-row">
            <span className="mono-label">Reflection bounces · {bounces}</span>
            <input type="range" min={0} max={2} step={1} value={bounces} onChange={(e) => setBounces(Number(e.target.value))} aria-label="Maximum reflection bounces" />
          </label>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setRunId((n) => n + 1)}>
            <Play size={13} aria-hidden="true" /> Render again
          </button>
          <p className="lab-explain">
            Each pixel builds a camera ray, intersects it against four spheres and a ground plane, then shoots a shadow ray
            toward the light. The chrome sphere reflects the ray and traces it again up to the bounce limit. Sphere colour
            swatches: {RAY_PALETTES[palette].a ? "accent, chrome, secondary, small mirror" : ""}.
          </p>
        </div>
      </div>
      <p className="lab-explain">
        <strong>Real vs simplified:</strong> ray–sphere and ray–plane intersection, Lambert diffuse shading, Blinn–Phong
        highlights, hard shadows and mirror reflections are computed honestly on the CPU. There is no global illumination,
        refraction, anti-aliasing or texture mapping in this demo.
      </p>
    </div>
  );
}
