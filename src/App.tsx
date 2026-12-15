import { useEffect, useRef, useState } from "react";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { Hero } from "./sections/Hero";
import { Marquee } from "./components/Marquee";
import { Projects } from "./sections/Projects";
import { About } from "./sections/About";
import { AILiteracy } from "./sections/AILiteracy";
import { Skills } from "./sections/Skills";
import { Achievements } from "./sections/Achievements";
import { SideProjects } from "./sections/SideProjects";
import { Contact } from "./sections/Contact";
import { OpeningSequence } from "./components/OpeningSequence";
import { useScrollReveal } from "./hooks/useScrollReveal";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/animations.css";
import "./styles/effects.css";
import "./styles/app.css";

export default function App() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [introDone, setIntroDone] = useState(false);
  const [progress, setProgress] = useState(0);
  useScrollReveal();

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    const canScrollY = (node: HTMLElement | null, deltaY: number) => {
      let cur: HTMLElement | null = node;
      while (cur && cur !== el) {
        const style = window.getComputedStyle(cur);
        const oy = style.overflowY;
        const scrollable = (oy === "auto" || oy === "scroll" || oy === "overlay") && cur.scrollHeight > cur.clientHeight + 2;
        if (scrollable) {
          if (deltaY < 0 && cur.scrollTop > 0) return true;
          if (deltaY > 0 && cur.scrollTop + cur.clientHeight < cur.scrollHeight - 1) return true;
        }
        cur = cur.parentElement;
      }
      return false;
    };

    const onWheel = (e: WheelEvent) => {
      if (window.innerWidth <= 900) return;
      if (e.ctrlKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("textarea, input, select, .pm__body")) return;

      // If user is scrolling vertically inside an inner scroll area (like modal body), don't hijack.
      if (Math.abs(e.deltaY) >= Math.abs(e.deltaX) && canScrollY(target, e.deltaY)) return;

      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (!delta) return;
      const max = el.scrollWidth - el.clientWidth;
      if (max <= 0) return;
      e.preventDefault();
      el.scrollLeft += delta;
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    let down = false;
    let dragging = false;
    let startX = 0;
    let startLeft = 0;
    let pid = 0;

    const onDown = (e: PointerEvent) => {
      if (window.innerWidth <= 900) return;
      if (e.button !== 0) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("a, button, input, textarea, select, label, .doodle__canvas, .pm, .scroll-ui")) return;
      down = true;
      dragging = false;
      pid = e.pointerId;
      startX = e.clientX;
      startLeft = el.scrollLeft;
    };
    const onMove = (e: PointerEvent) => {
      if (!down || e.pointerId !== pid) return;
      const dx = e.clientX - startX;
      if (!dragging) {
        if (Math.abs(dx) < 8) return;
        dragging = true;
        el.classList.add("is-dragging");
        try { el.setPointerCapture(pid); } catch { /* noop */ }
      }
      el.scrollLeft = startLeft - dx;
      e.preventDefault();
    };
    const onUp = (e: PointerEvent) => {
      if (pid && e.pointerId !== pid) return;
      down = false;
      dragging = false;
      el.classList.remove("is-dragging");
      try { if (el.hasPointerCapture(pid)) el.releasePointerCapture(pid); } catch { /* noop */ }
    };

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
    };
  }, []);

  useEffect(() => {
    const goHash = () => {
      const id = window.location.hash.replace("#", "");
      if (!id) return;
      const target = document.getElementById(id);
      const track = trackRef.current;
      if (!target || !track) return;
      const panel = target.closest(".panel") as HTMLElement | null;
      if (panel) track.scrollTo({ left: panel.offsetLeft, behavior: "smooth" });
    };
    window.addEventListener("hashchange", goHash);
    setTimeout(goHash, 50);
    return () => window.removeEventListener("hashchange", goHash);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const onScroll = () => {
      const max = el.scrollWidth - el.clientWidth;
      setProgress(max > 0 ? (el.scrollLeft / max) * 100 : 0);
    };
    onScroll();
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { el.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = trackRef.current;
      if (!el || window.innerWidth <= 900) return;
      if (e.key === "ArrowRight") { e.preventDefault(); el.scrollBy({ left: Math.round(window.innerWidth * 0.85), behavior: "smooth" }); }
      if (e.key === "ArrowLeft") { e.preventDefault(); el.scrollBy({ left: -Math.round(window.innerWidth * 0.85), behavior: "smooth" }); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const scrollByPage = (dir: number) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.round(window.innerWidth * 0.85), behavior: "smooth" });
  };

  return (
    <>
      {!introDone && <OpeningSequence onComplete={() => setIntroDone(true)} />}
      <a className="skip-link" href="#main">Skip to content</a>
      <Navbar />
      <div className="scroll-ui" aria-label="Scroll controls">
        <button type="button" className="scroll-ui__btn" onClick={() => scrollByPage(-1)} aria-label="Scroll left">&larr;</button>
        <div className="scroll-ui__track" aria-hidden="true"><div className="scroll-ui__bar" style={{ width: `${progress}%` }} /></div>
        <div className="scroll-ui__hint"><span>Scroll / drag</span><span className="scroll-hint__arrow">&rarr;</span></div>
        <button type="button" className="scroll-ui__btn" onClick={() => scrollByPage(1)} aria-label="Scroll right">&rarr;</button>
      </div>
      <main id="main" className={`scroll-track ${introDone ? "is-ready" : "is-intro"}`} data-ready={introDone ? "true" : "false"} ref={trackRef}>
        <div className="panel panel--hero"><Hero /></div>
        <div className="panel panel--full"><Marquee /><Projects /></div>
        <div className="panel panel--full"><AILiteracy /></div>
        <div className="panel panel--full"><About /></div>
        <div className="panel panel--full"><Skills /></div>
        <div className="panel panel--full"><Achievements /></div>
        <div className="panel panel--full"><SideProjects /></div>
        <div className="panel panel--contact"><Contact /><Footer /></div>
      </main>
    </>
  );
}