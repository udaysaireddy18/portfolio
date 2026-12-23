"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";

const forms = ["Trefoil", "Helix", "Bloom"];
const tau = 2 * Math.PI;
const { cos, sin } = Math;

export default function HeroCore() {
  const { quality, theme } = useApp();
  const canvas = useRef<HTMLCanvasElement>(null);
  const angle = useRef(0);
  const phase = useRef(0);
  const [form, setForm] = useState(0);
  const [playing, setPlaying] = useState<boolean | null>(null);
  const [reduced, setReduced] = useState(true);
  const animate = playing ?? (!reduced && quality !== "lite");

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const light = theme === "paper";
    const compact = quality === "low" || quality === "lite";
    const strands = compact ? 72 : 136;
    const steps = compact ? 180 : 320;
    let frame = 0, last = 0, visible = false;
    const draw = () => {
      const t = phase.current;
      const size = el.width;
      ctx.setTransform(size / 1000, 0, 0, size / 1000, size / 2, size / 2);
      ctx.clearRect(-500, -500, 1000, 1000);
      ctx.globalCompositeOperation = light ? "source-over" : "lighter";
      ctx.rotate(angle.current + t * 0.09 - 0.28);
      const ink = ctx.createLinearGradient(-330,-260,290,340);
      ink.addColorStop(0, light ? "#007ca9" : "#56ecff");
      ink.addColorStop(.38, "#537fff");
      ink.addColorStop(.68, "#9552ff");
      ink.addColorStop(1, light ? "#b82ab2" : "#ff87e8");
      ctx.strokeStyle = ink;
      ctx.fillStyle = ink;

      // Project a bundle of twisting filaments around a closed curve.
      const points = Array.from({length:steps}, (_,i) => {
        const u = tau * i / steps;
        const w = (form === 0 ? 3 : form === 1 ? 2 : 5) * u + .24 * sin(t);
        const a = form === 0 ? 2*u : u;
        const r = (form === 0 ? 225 : 273) + (form === 2 ? 64 : 88)*cos(w);
        const z = 130*sin(w);
        const twist = 4*u + .85*t;
        return { x:r*cos(a), y:r*sin(a)*.91 + z*.37, c:cos(a), s:sin(a),
          ct:cos(twist), st:sin(twist), width:88+23*sin(w+t*.66) };
      });
      for (let j=0; j<strands; j++) {
        const v = tau*j/strands;
        const cv = cos(v), sv = sin(v);
        ctx.beginPath();
        for (const p of points) {
          const radial = p.width*(p.ct*cv-p.st*sv);
          const depth = p.width*(p.st*cv+p.ct*sv);
          ctx.lineTo(p.x + p.c*radial, p.y + .91*p.s*radial + depth*.54);
        }
        ctx.closePath();
        ctx.globalAlpha = (j%11===0 ? .76 : .24+.1*sv) * (compact ? 1.4 : 1);
        ctx.lineWidth = j%11===0 ? 1.55 : 1;
        ctx.stroke();
      }
      for(let i=0; i<(compact ? 500 : 1400); i++) {
        const p = points[(i*37)%steps];
        const radius = 72 + 100*sin(i*47.7);
        const a = i*31.9 + t*.23;
        const dot = 1.2 + sin(i*2.8);
        ctx.globalAlpha = .55 + .4*sin(i+t);
        ctx.fillRect(p.x + radius*cos(a), p.y + radius*sin(a), dot, dot);
      }
    };
    const resize = new ResizeObserver(() => {
      el.width = el.height = Math.round(el.clientWidth * Math.min(devicePixelRatio, compact ? 1 : 2));
      draw();
    });
    resize.observe(el);
    const tick = (now:number) => {
      if (!visible || !animate) return;
      if (now-last >= (compact ? 48 : 30)) {
        phase.current += Math.min(60,now-last)/1000;
        last = now;
        draw();
      }
      frame = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible) frame = requestAnimationFrame(tick);
    });
    observer.observe(el);
    let start = 0;
    const down = (e:PointerEvent) => {
      el.setPointerCapture(e.pointerId);
      start = e.clientX;
    };
    const drag = (e:PointerEvent) => {
      if (!el.hasPointerCapture(e.pointerId)) return;
      angle.current += (e.clientX - start)*.012;
      start = e.clientX;
      draw();
    };
    el.addEventListener("pointerdown",down);
    el.addEventListener("pointermove",drag);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      el.removeEventListener("pointerdown",down);
      el.removeEventListener("pointermove",drag);
    };
  },[animate, form, quality, theme]);

  return (
    <figure className="sculpture">
      <canvas ref={canvas} aria-label="Generative light sculpture. Drag horizontally to rotate." />
      <figcaption>
        <button aria-label="Previous sculpture" onClick={()=>setForm((form+forms.length-1)%forms.length)}><ChevronLeft size={17}/></button>
        <span aria-live="polite">0{form+1} / {forms[form]}</span>
        <button aria-label="Next sculpture" onClick={()=>setForm((form+1)%forms.length)}><ChevronRight size={17}/></button>
        <button aria-label={animate ? "Pause animation" : "Play animation"} onClick={()=>setPlaying(!animate)}>
          {animate ? <Pause size={14}/> : <Play size={14}/>}
        </button>
      </figcaption>
    </figure>
  );
}
