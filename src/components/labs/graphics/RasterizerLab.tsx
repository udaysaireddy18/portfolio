"use client";

import { useEffect, useRef, useState } from "react";
import { Box, Pause, Play } from "lucide-react";
import { buildCube } from "@/lib/labs/raster";

const W = 480;
const H = 360;
type Mode = "wireframe" | "shaded" | "points";

export default function RasterizerLab() {
  const [fov, setFov] = useState(60);
  const [speed, setSpeed] = useState(0.7);
  const [running, setRunning] = useState(true);
  const [mode, setMode] = useState<Mode>("shaded");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const angleRef = useRef(0.7);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let raf = 0;
    let last = performance.now();
    let cancelled = false;

    const draw = () => {
      const cube = buildCube(angleRef.current * 0.62, angleRef.current, fov);
      ctx.clearRect(0, 0, W, H);
      // Backdrop grid glow.
      const bg = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, W * 0.62);
      bg.addColorStop(0, "rgba(99, 102, 241, 0.16)");
      bg.addColorStop(1, "rgba(5, 5, 5, 0)");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      const sx = (x: number) => W / 2 + x * W * 0.62;
      const sy = (y: number) => H / 2 + y * W * 0.62;

      if (mode === "shaded") {
        for (const face of cube.faces) {
          ctx.beginPath();
          face.indices.forEach((idx, i) => {
            const p = cube.points[idx];
            if (i === 0) ctx.moveTo(sx(p.x), sy(p.y));
            else ctx.lineTo(sx(p.x), sy(p.y));
          });
          ctx.closePath();
          const shade = 0.16 + face.shade * 0.68;
          const r = Math.round(24 + 116 * shade);
          const g = Math.round(28 + 124 * shade);
          const b = Math.round(40 + 210 * shade);
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.9)`;
          ctx.fill();
          ctx.strokeStyle = "rgba(245, 245, 247, 0.35)";
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      if (mode === "wireframe" || mode === "points") {
        if (mode === "wireframe") {
          ctx.strokeStyle = "#8de8ff";
          ctx.lineWidth = 1.8;
          for (const [a, b] of cube.edges) {
            ctx.beginPath();
            ctx.moveTo(sx(a.x), sy(a.y));
            ctx.lineTo(sx(b.x), sy(b.y));
            ctx.stroke();
          }
        }
        for (const p of cube.points) {
          ctx.beginPath();
          ctx.arc(sx(p.x), sy(p.y), mode === "points" ? 4.5 : 3.2, 0, Math.PI * 2);
          ctx.fillStyle = mode === "points" ? "#f0b35a" : "#f5f5f7";
          ctx.fill();
        }
      }
    };

    draw();
    if (!running) return;

    const loop = (now: number) => {
      if (cancelled) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      angleRef.current += dt * speed;
      draw();
      raf = window.requestAnimationFrame(loop);
    };
    raf = window.requestAnimationFrame(loop);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
    };
  }, [fov, speed, running, mode]);

  return (
    <div className="lab-card">
      <div className="lab-card-head">
        <div>
          <p className="mono-label">Computer graphics · the rasterization pipeline</p>
          <h4>A rotating cube: model → view → projection → pixels</h4>
        </div>
        <span className="tag">
          <Box size={12} aria-hidden="true" /> 8 vertices · 12 edges · 6 faces
        </span>
      </div>

      <div className="raster-layout">
        <div className="raster-stage">
          <canvas
            ref={canvasRef}
            width={W}
            height={H}
            className="raster-canvas"
            role="img"
            aria-label={`Rotating 3D cube rendered in ${mode} mode. Field of view ${fov} degrees.`}
          />
          <div className="ray-stage-foot mono-label">
            <span>viewBox {W} × {H}</span>
            <span>perspective projection · fov {fov}°</span>
          </div>
        </div>

        <div className="ray-controls">
          <div className="ds-tabs" role="group" aria-label="Render mode">
            {(["shaded", "wireframe", "points"] as Mode[]).map((m) => (
              <button key={m} type="button" className={`chip-btn ${mode === m ? "is-active" : ""}`} aria-pressed={mode === m} onClick={() => setMode(m)}>
                {m}
              </button>
            ))}
          </div>
          <label className="lab-slider-row">
            <span className="mono-label">Field of view · {fov}°</span>
            <input type="range" min={25} max={110} step={5} value={fov} onChange={(e) => setFov(Number(e.target.value))} aria-label="Field of view in degrees" />
          </label>
          <label className="lab-slider-row">
            <span className="mono-label">Rotation speed · {speed.toFixed(1)} rad/s</span>
            <input type="range" min={0} max={2.4} step={0.1} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} aria-label="Rotation speed" />
          </label>
          <button type="button" className="btn btn-accent btn-sm" onClick={() => setRunning((r) => !r)}>
            {running ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
            {running ? "Pause rotation" : "Resume rotation"}
          </button>
          <p className="lab-explain">
            Each frame rotates the 8 vertices, projects them with a perspective divide, sorts the 6 faces back-to-front
            (painter&apos;s algorithm) and fills them with a brightness taken from each face normal. Wireframe and point modes
            skip the fill so you can see the vertices and edges underneath.
          </p>
        </div>
      </div>
      <p className="lab-explain">
        <strong>Why painter&apos;s algorithm?</strong> Sorting whole faces back-to-front is the simplest way to hide surfaces and
        works for a convex cube. Real GPUs instead interpolate depth per pixel and keep a z-buffer, which also handles
        intersecting geometry. Changing the field of view exaggerates perspective: small FOV flattens, wide FOV stretches.
      </p>
    </div>
  );
}
