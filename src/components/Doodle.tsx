import { useEffect, useRef, useState } from "react";
import "./doodle.css";

export function Doodle() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawing = useRef(false);
  const points = useRef<{x:number;y:number}[]>([]);
  const [msg, setMsg] = useState("Draw a circle to unlock a tiny hello.");

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const resize = () => {
      const r = c.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.floor(r.width * dpr);
      c.height = Math.floor(r.height * dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.clearRect(0,0,r.width,r.height);
      ctx.strokeStyle = "rgba(26,26,24,0.25)";
      ctx.lineWidth = 1;
      ctx.strokeRect(12,12,r.width-24,r.height-24);
      ctx.fillStyle = "rgba(26,26,24,0.35)";
      ctx.font = "14px Caveat, cursive";
      ctx.fillText("draw here", 24, 36);
    };
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  const pos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const down = (e: React.PointerEvent<HTMLCanvasElement>) => {
    drawing.current = true;
    points.current = [pos(e)];
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const c = canvasRef.current; const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const p = pos(e);
    const last = points.current[points.current.length - 1];
    points.current.push(p);
    ctx.strokeStyle = "#1a1a18";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  };
  const up = () => {
    if (!drawing.current) return;
    drawing.current = false;
    const pts = points.current;
    if (pts.length < 12) return;
    const xs = pts.map(p=>p.x), ys = pts.map(p=>p.y);
    const minX=Math.min(...xs), maxX=Math.max(...xs), minY=Math.min(...ys), maxY=Math.max(...ys);
    const w=maxX-minX, h=maxY-minY;
    const start = pts[0], end = pts[pts.length-1];
    const close = Math.hypot(start.x-end.x, start.y-end.y);
    const ratio = w / Math.max(h,1);
    if (w > 40 && h > 40 && ratio > 0.6 && ratio < 1.6 && close < Math.max(w,h) * 0.45) {
      setMsg("Nice circle! Thanks for visiting - Uday.");
    } else {
      setMsg("Close enough. Thanks for visiting - Uday.");
    }
  };

  return (
    <div className="doodle reveal">
      <div className="doodle__head">
        <p className="doodle__title">A tiny interactive corner</p>
        <p className="doodle__msg">{msg}</p>
      </div>
      <canvas ref={canvasRef} className="doodle__canvas" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up} />
    </div>
  );
}