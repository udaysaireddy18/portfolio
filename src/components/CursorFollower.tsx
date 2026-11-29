import { useEffect, useRef, useState } from "react";
import "./cursor.css";

/**
 * A quiet precision cursor: an instant dot and a spring-lagged ring that
 * grows and names the action when you cross an interactive surface.
 * Desktop, fine-pointer only; completely absent for touch and reduced motion.
 */
export function CursorFollower() {
  const dotRef = useRef<HTMLSpanElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setEnabled(fine.matches && !reduced.matches);
    sync();
    fine.addEventListener("change", sync);
    reduced.addEventListener("change", sync);
    return () => {
      fine.removeEventListener("change", sync);
      reduced.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let rx = x;
    let ry = y;
    let frame = 0;

    const onMove = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      if (dotRef.current) dotRef.current.style.translate = `${x}px ${y}px`;

      const target = (event.target as Element | null)?.closest<HTMLElement>(
        "a, button, [data-cursor], .tilt-card, .project-card, .cert__card, .contact__channel",
      );
      const ring = ringRef.current;
      const label = labelRef.current;
      if (ring) ring.classList.toggle("is-active", Boolean(target));
      if (label) {
        let text = target?.dataset.cursor ?? "";
        if (!text && target?.matches(".project-card, .project-card__inner")) text = "OPEN";
        else if (!text && target?.matches(".cert__card")) text = "VIEW";
        else if (!text && target?.matches(".contact__channel")) text = "REACH";
        else if (!text && target?.matches("a[href^='#']")) text = "GO";
        else if (!text && target?.matches("button")) text = "TAP";
        label.textContent = text;
        label.classList.toggle("is-visible", Boolean(text));
      }
    };

    const onLeave = () => {
      ringRef.current?.classList.remove("is-active");
      labelRef.current?.classList.remove("is-visible");
    };

    const tick = () => {
      rx += (x - rx) * 0.16;
      ry += (y - ry) * 0.16;
      if (ringRef.current) ringRef.current.style.translate = `${rx}px ${ry}px`;
      frame = window.requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    frame = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.cancelAnimationFrame(frame);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div className="cursor-layer" aria-hidden="true">
      <span className="cursor-ring" ref={ringRef}>
        <span className="cursor-label" ref={labelRef} />
      </span>
      <span className="cursor-dot" ref={dotRef} />
    </div>
  );
}
