"use client";
import Link from "next/link";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useState } from "react";
import { dimensions } from "@/config/dimensions";
import { useUI } from "@/stores/ui";
import { core } from "@/stores/core";
import { listenForAudioGestures, playCue, toggleSound } from "@/lib/audio";
import { useDimensionScroll } from "./useDimensionScroll";
import { cn } from "@/lib/utils";
import { useReduced } from "@/hooks";
import { Icon, Monogram } from "@/components/ui";
import type { NavItem } from "@/lib/nav";

const Menu = dynamic(() => import("./Menu"));
const Palette = dynamic(() => import("./Palette"));
const Assistant = dynamic(() => import("@/components/ai/AssistantDock"));
const World = dynamic(() => import("@/components/three/WorldMount"), { ssr: false });
const LiteArtwork = dynamic(() => import("@/components/three/LiteArtwork"), { ssr: false });
const DevDock = dynamic(() => import("@/components/portfolio/DevDock"), { ssr: false });

export function Shell({ items, portrait }: { items: NavItem[]; portrait: string | null }) {
  const path = usePathname();
  const ui = useUI();
  const reduced = useReduced();
  const [scrolled, setScrolled] = useState(false);
  useDimensionScroll(path, ui.ready && ui.mode === "immersive");

  useEffect(() => {
    const click = (e: MouseEvent) => {
      if (!(e.target instanceof Element)) return;
      const control = e.target.closest("a, button, summary");
      if (!control || control.closest("[data-sound-toggle], [role=switch]")) return;
      if (control.closest(".slide-controls")) return;
      if (control.closest(".credential, .ach-modal, .gallery-wall, .id-switch button:last-child") || control.matches('a[href="/perspective"]')) playCue("shutter");
      else if (control.matches("summary, a[download], a[href='/api/resume'], button[type=submit]")) playCue("glass");
      else playCue(control.matches("a") ? "travel" : "interface");
    };
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, []);

  const admin = path.startsWith("/admin");
  useEffect(() => { if (!admin) return listenForAudioGestures(); }, [admin]);

  useEffect(() => { void Promise.resolve(useUI.persist.rehydrate()).then(() => useUI.setState({ ready: true })); }, []);
  useEffect(() => {
    if (!ui.ready) return;
    const h = document.documentElement;
    h.dataset.mode = ui.mode; h.dataset.theme = ui.theme; h.dataset.motion = ui.motion ? "on" : "off";
  }, [ui.ready, ui.mode, ui.theme, ui.motion]);
  useEffect(() => {
    if (path !== "/" && !admin) useUI.setState({ lastPath: path });
    core.dim = 0; core.dragX = core.dragY = 0;
    useUI.setState({ menu: false, palette: false });
    if (!admin && navigator.doNotTrack !== "1") {
      const body = JSON.stringify({ path });
      navigator.sendBeacon?.("/api/analytics", new Blob([body], { type: "application/json" }));
    }
  }, [path, admin]);
  useEffect(() => {
    const f = () => setScrolled(scrollY > 40);
    f(); addEventListener("scroll", f, { passive: true });
    const k = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); useUI.setState((s) => ({ palette: !s.palette })); } };
    addEventListener("keydown", k);
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") void navigator.serviceWorker.register("/sw.js").catch(() => {});
    return () => { removeEventListener("scroll", f); removeEventListener("keydown", k); };
  }, []);

  // Discard the outgoing page's scroll target before measuring the incoming scene.
  useLayoutEffect(() => {
    if (!dimensions.some(d => d.href === path) || location.hash) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    const frame = requestAnimationFrame(() => {
      if (!location.hash) window.scrollTo({ top: 0, behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [path]);

  // Smooth scrolling belongs to the immersive presentation only.
  const smooth = ui.ready && ui.mode === "immersive" && !reduced && !admin;
  useLayoutEffect(() => {
    if (!smooth || matchMedia("(pointer: coarse)").matches) return;
    let stop = () => {};
    let dead = false;
    void import("lenis").then(({ default: Lenis }) => {
      if (dead) return;
      const l = new Lenis({ lerp: 0.11, autoRaf: true, anchors: true });
      stop = () => l.destroy();
    });
    return () => { dead = true; stop(); };
  }, [smooth, path]);

  if (admin) return null;
  const use3D = ui.ready && ui.quality !== "lite" && (ui.mode === "immersive" || ui.mode === "gallery");
  return (
    <>
      <a href="#main" className="fixed left-3 top-3 z-[80] -translate-y-24 bg-fg px-4 py-3 text-bg focus:translate-y-0">Skip to content</a>
      {use3D && <World portrait={portrait} />}
      {ui.ready && ui.mode === "immersive" && ui.quality === "lite" && path !== "/identity" && (path === "/" || dimensions.some(d => d.href === path)) && <LiteArtwork identity={null} home={path === "/"} achievements={path === "/achievements"} />}
      <header className={cn("fixed inset-x-0 top-0 z-40 transition-colors duration-500", scrolled && "border-b border-line bg-bg")}>
        <div className="wrap flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex min-h-11 items-center gap-3 font-display text-[0.9375rem] font-medium text-fg" aria-label="Uday Sai Reddy, home">
            <Monogram /><span className="hidden sm:inline">Uday Sai Reddy</span>
          </Link>
          <nav aria-label="Dimensions" className="hide-gallery hidden min-[1100px]:block">
            <ul className="flex gap-1">
              {dimensions.map((d) => {
                const on = path.startsWith(d.href);
                return <li key={d.id}><Link href={d.href} aria-current={on ? "page" : undefined} className={cn("flex min-h-11 items-center px-3 font-display text-[0.9375rem] transition-colors", on ? "text-fg underline decoration-accent underline-offset-8" : "text-mute hover:text-fg")}>{d.name}</Link></li>;
              })}
            </ul>
          </nav>
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => ui.set({ ai: true })} className="min-h-11 px-3 font-display text-[0.9375rem] text-fg">Ask <span className="hidden sm:inline">Uday </span>AI</button>
            <button type="button" data-sound-toggle aria-label="Sound effects" aria-pressed={ui.sound}
              title="Sound effects" onClick={toggleSound}
              className="relative grid size-11 place-items-center text-mute aria-pressed:text-accent">
              <Icon name="sound" />
              {!ui.sound && <span aria-hidden className="absolute h-px w-5 -rotate-45 bg-current" />}
            </button>
            <button type="button" aria-label="Search (Ctrl K)" title="Search (Ctrl K)" onClick={() => ui.set({ palette: true })} className="grid size-11 place-items-center text-fg"><Icon name="search" /></button>
            <button type="button" aria-label="Menu and settings" aria-haspopup="dialog" onClick={() => ui.set({ menu: true })} className="grid size-11 place-items-center text-fg"><Icon name="menu" size={22} /></button>
          </div>
        </div>
      </header>
      {ui.menu && <Menu />}
      {ui.palette && <Palette items={items} />}
      {ui.ai && <Assistant />}
      {ui.ready && ui.mode === "developer" && path !== "/terminal" && <DevDock items={items} />}
      <div className="grain" aria-hidden />
    </>
  );
}
