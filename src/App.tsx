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
  useScrollReveal();

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (window.innerWidth <= 900) return;
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      // let native horizontal trackpads work naturally; convert vertical wheel to horizontal
      e.preventDefault();
      el.scrollLeft += e.deltaY + e.deltaX;
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  useEffect(() => {
    // ensure hash navigation works in horizontal track
    const goHash = () => {
      const id = window.location.hash.replace("#", "");
      if (!id) return;
      const target = document.getElementById(id);
      const track = trackRef.current;
      if (!target || !track) return;
      const panel = target.closest(".panel") as HTMLElement | null;
      if (panel) track.scrollTo({ left: panel.offsetLeft - 20, behavior: "smooth" });
    };
    window.addEventListener("hashchange", goHash);
    setTimeout(goHash, 50);
    return () => window.removeEventListener("hashchange", goHash);
  }, []);

  return (
    <>
      {!introDone && <OpeningSequence onComplete={() => setIntroDone(true)} />}
      <a className="skip-link" href="#main">Skip to content</a>
      <Navbar />
      <div className="scroll-hint" aria-hidden="true"><span>Scroll</span><span className="scroll-hint__arrow">&rarr;</span><span>to explore</span></div>
      <main id="main" className="scroll-track" ref={trackRef}>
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