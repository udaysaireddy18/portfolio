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
  const [layout, setLayout] = useState<"horizontal" | "vertical">("horizontal");
  useScrollReveal();

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    const normalize = (e: WheelEvent) => {
      let dx = e.deltaX;
      let dy = e.deltaY;
      if (e.deltaMode === 1) { dx *= 16; dy *= 16; }
      if (e.deltaMode === 2) { dx *= window.innerWidth; dy *= window.innerHeight; }
      return { dx, dy };
    };

    const canScrollY = (node: HTMLElement | null, deltaY: number) => {
      let cur: HTMLElement | null = node;
      while (cur && cur !== document.body) {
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
      if (layout !== "horizontal" || window.innerWidth <= 900) return;
      if (e.ctrlKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("textarea, input, select, .pm__body")) return;
      const { dx, dy } = normalize(e);
      if (Math.abs(dy) >= Math.abs(dx) && canScrollY(target, dy)) return;
      const delta = Math.abs(dx) > Math.abs(dy) ? dx : dy;
      if (!delta) return;
      const max = el.scrollWidth - el.clientWidth;
      if (max <= 0) return;
      e.preventDefault();
      el.scrollLeft += delta;
    };

    window.addEventListener("wheel", onWheel, { passive: false, capture: true });
    return () => window.removeEventListener("wheel", onWheel, { capture: true } as EventListenerOptions);
  }, [layout]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    let down = false;
    let dragging = false;
    let startX = 0;
    let startLeft = 0;
    let pid = 0;

    const onDown = (e: PointerEvent) => {
      if (layout !== "horizontal" || window.innerWidth <= 900) return;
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
  }, [layout]);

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
      if (!el || layout !== "horizontal" || window.innerWidth <= 900) return;
      if (e.key === "ArrowRight") { e.preventDefault(); el.scrollBy({ left: Math.round(window.innerWidth * 0.85), behavior: "smooth" }); }
      if (e.key === "ArrowLeft") { e.preventDefault(); el.scrollBy({ left: -Math.round(window.innerWidth * 0.85), behavior: "smooth" }); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [layout]);

  useEffect(() => {
    const apply = () => {
      const desktop = window.innerWidth > 900;
      document.body.style.overflow = desktop && layout === "horizontal" ? "hidden" : "";
      document.documentElement.style.overflow = desktop && layout === "horizontal" ? "hidden" : "";
    };
    apply();
    window.addEventListener("resize", apply);
    return () => {
      window.removeEventListener("resize", apply);
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    };
  }, [layout]);

  const scrollByPage = (dir: number) => {
    const el = trackRef.current;
    if (!el) return;
    if (layout === "vertical" || window.innerWidth <= 900) {
      window.scrollBy({ top: dir * Math.round(window.innerHeight * 0.85), behavior: "smooth" });
      return;
    }
    el.scrollBy({ left: dir * Math.round(window.innerWidth * 0.85), behavior: "smooth" });
  };

  return (
    <>
      {!introDone && <OpeningSequence onComplete={() => setIntroDone(true)} />}
      <a className="skip-link" href="#main">Skip to content</a>
      <Navbar />
      <div className="scroll-ui" aria-label="Scroll controls">
        <button type="button" className={`scroll-ui__mode ${layout === "horizontal" ? "is-active" : ""}`} onClick={() => setLayout("horizontal")}>Side scroll</button>
        <button type="button" className={`scroll-ui__mode ${layout === "vertical" ? "is-active" : ""}`} onClick={() => setLayout("vertical")}>Normal scroll</button>
        {layout === "horizontal" && (
          <>
            <button type="button" className="scroll-ui__btn" onClick={() => scrollByPage(-1)} aria-label="Scroll left">&larr;</button>
            <div className="scroll-ui__track" aria-hidden="true"><div className="scroll-ui__bar" style={{ width: `${progress}%` }} /></div>
            <button type="button" className="scroll-ui__btn" onClick={() => scrollByPage(1)} aria-label="Scroll right">&rarr;</button>
          </>
        )}
        <div className="scroll-ui__hint"><span>{layout === "horizontal" ? "Wheel / drag / arrows" : "Scroll down"}</span>{layout === "horizontal" && <span className="scroll-hint__arrow">&rarr;</span>}</div>
      </div>
      <main id="main" className={`scroll-track ${introDone ? "is-ready" : "is-intro"} layout-${layout}`} data-ready={introDone ? "true" : "false"} data-layout={layout} ref={trackRef}>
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