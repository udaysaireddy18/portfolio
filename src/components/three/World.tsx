"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { core, emitCore } from "@/stores/core";
import { useUI, type Quality } from "@/stores/ui";
import { useMedia, useReduced } from "@/hooks";
import { clamp, damp, lerp, smooth } from "@/lib/utils";
import { LightField } from "./LightField";
import { Avatar } from "./Avatar";
import { avatarUrl } from "@/config/avatar";
import { Ring } from "./Ring";
import { Particles } from "./Particles";
import { Glass, Pathways } from "./HomeForm";
import { lower } from "./WorldMount";

const Penteract = lazy(() => import("./forms/Penteract"));
const Network = lazy(() => import("./forms/Network"));
const CameraModel = lazy(() => import("./forms/CameraModel"));
const Neural = lazy(() => import("./forms/Neural"));
const Effects = lazy(() => import("./Effects"));

export const tiers: Record<Exclude<Quality, "lite">, { dpr: number; particles: number; ring: [number, number]; glass: boolean; fx: boolean }> = {
  ultra: { dpr: 2, particles: 30000, ring: [520, 72], glass: true, fx: true },
  high: { dpr: 1.5, particles: 17000, ring: [400, 56], glass: true, fx: true },
  medium: { dpr: 1.25, particles: 9000, ring: [280, 40], glass: false, fx: false },
  low: { dpr: 1, particles: 3200, ring: [156, 24], glass: false, fx: false },
};

/** A dark studio with a few large softboxes. Chrome is only as good as what it reflects. */
function Studio({ light, compact }: { light: boolean; compact: boolean }) {
  const { gl, scene } = useThree();
  useEffect(() => {
    const s = new THREE.Scene();
    // A soft horizon: silver needs a gradient to reflect, not just highlights.
    const dome = new THREE.Mesh(new THREE.SphereGeometry(30, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { uL: { value: light ? 1 : 0 } },
      vertexShader: "varying vec3 vP; void main(){ vP=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
      fragmentShader: "uniform float uL; varying vec3 vP; void main(){ float y=vP.y; vec3 lo=mix(vec3(0.012,0.013,0.018),vec3(0.30,0.31,0.34),uL), mid=mix(vec3(0.34,0.36,0.42),vec3(1.1),uL), hi=mix(vec3(0.03,0.032,0.045),vec3(0.62,0.64,0.7),uL); float h=exp(-pow((y-0.12)/0.2,2.0)); float side=0.55+0.45*sin(atan(vP.z,vP.x)*2.0+0.6); vec3 c=mix(lo,hi,smoothstep(-0.2,0.6,y))+mid*h*side; gl_FragColor=vec4(c,1.0); }" }));
    s.add(dome);
    // Time-aware key light: warmer near sunrise and sunset, cooler at night.
    const h = new Date().getHours() + new Date().getMinutes() / 60, golden = Math.max(Math.exp(-((h - 6.5) ** 2) / 2), Math.exp(-((h - 18) ** 2) / 2));
    const night = h < 5.5 || h > 19.5 ? 1 : 0;
    const key = new THREE.Color("#ffffff").lerp(new THREE.Color("#ffc58f"), golden * 0.7).lerp(new THREE.Color("#c9dcff"), night * 0.4);
    const box = (w: number, hh: number, x: number, y: number, z: number, c: THREE.ColorRepresentation, k: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
    };
    box(9, 3.4, 0, 7, 3, key, 5.5); box(2.6, 9, -7, 1, 3, "#dfe8ff", 2.6); box(0.7, 8, 7, 0, 1, "#ffffff", 7);
    if (!light) {
      box(1.2, 9, -5, -1, -3, "#24ceff", 5);
      box(1.5, 7, 4, 0, 5, "#8760ff", 3.8);
      box(6, .6, 0, -5, -2, "#ff84eb", 2.3);
    }
    box(5, 0.5, 2, -6, 3, "#8de8ff", 1.6); box(1, 5, 5, 2, -6, "#6366f1", 2.4); box(3, 1, -3, 3, 7, "#ffffff", 1.6);
    const p = new THREE.PMREMGenerator(gl), rt = p.fromScene(s, 0.012, .1, 100, { size: compact ? 128 : 256 });
    scene.environment = rt.texture;
    s.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } });
    p.dispose();
    return () => { scene.environment = null; rt.dispose(); };
  }, [gl, scene, light, compact]);
  return null;
}

interface Pose { x: number; y: number; s: number; rx: number; ry: number; rz: number; fade: number }
/** Where the core sits, for each page and scroll position. */
function pose(aspect: number): Pose {
  const wide = clamp((aspect - 0.75) / 0.7), px = core.px, py = core.py;
  const mk = (x: number, y: number, s: number, rx = 0, ry = 0, rz = 0, fade = 1): Pose => ({ x, y, s, rx, ry, rz, fade });
  const mix = (a: Pose, b: Pose, t: number): Pose => { const o = {} as Pose; for (const k in a) o[k as keyof Pose] = lerp(a[k as keyof Pose], b[k as keyof Pose], t); return o; };
  let p: Pose;
  if (core.form === "home") {
    const hero = mk(lerp(0, 1.75, wide), lerp(0.65, 0.5, wide), lerp(0.58, 0.98, wide), -0.25, -0.5, 0.15);
    const nav = mk(lerp(0, 1.5, wide), lerp(0.85, 0, wide), lerp(0.5, 0.92, wide), -0.95, 0.12, -Math.PI - core.focus * ((Math.PI * 2) / 5) + 0.62);
    const work = mk(lerp(0, 3.6, wide), lerp(1.4, 0.6, wide), lerp(0.8, 1.25, wide), -0.5, 0.9, -7, 0.22);
    const end = mk(lerp(0, 2.35, wide), lerp(1.55, 0.05, wide), lerp(0.42, 0.88, wide), 0, 0, -Math.PI * 4, 1);
    const s = core.stage;
    p = s < 1 ? mix(hero, nav, smooth(0, 1, s)) : s < 2 ? mix(nav, work, smooth(1, 2, s)) : mix(work, end, smooth(2, 3, s));
  } else {
    p = mk(lerp(0, 2.05, wide), lerp(1.2, 0, wide), lerp(0.55, 0.95, wide), 0, 0, 0);
    if (core.form === "identity") { p.ry = -.22 * wide; }
    if (core.form === "achievements") { p.rx = 0.25; p.ry = -0.35; p.x = lerp(0, 2.75, wide); p.s *= lerp(1, 0.9, wide); }
    if (core.form === "perspective") { p.ry = -0.5; p.rx = 0.16; p.s *= lerp(1, 1.12, wide); }
    if (core.form === "intelligence") { p.ry = -0.3; }
  }
  if (core.preview && core.routeForm === "home") {
    const compact = aspect < 1.05;
    p.x = compact ? 0 : aspect * 1.35;
    p.y = compact ? 1.22 : .18;
    p.s *= compact ? Math.min(.88, aspect * 1.75) : .87;
  }
  const free = core.form === "identity" ? .42 : core.form === "home" && core.stage > 2.6 ? 0.25 : 1;
  p.ry += px * 0.28 * free + core.tiltX * 0.5; p.rx += -py * 0.18 * free + core.tiltY * 0.4;
  p.fade *= 1 - core.dim;
  return p;
}

const SKIP = 6.2;
function Rig({ children, reduced }: { children: React.ReactNode; reduced: boolean }) {
  const g = useRef<THREE.Group>(null!), spin = useRef<THREE.Group>(null!);
  const vel = useRef({ x: 0, y: 0, rx: 0, ry: 0 });
  const first = useRef(true);
  useFrame(({ camera, size, scene }, dt) => {
    const d = Math.min(dt, 0.05), k = reduced ? 40 : 3.2;
    core.pulse = reduced ? 0 : Math.max(0,core.pulse-d*.78);
    // Intro timeline
    if (core.intro >= 0 && !core.introDone) {
      core.intro += d;
      if (core.intro >= SKIP) { core.introDone = true; core.intro = SKIP; emitCore(); }
    }
    const t = core.introDone ? SKIP : Math.max(0, core.intro);
    const p = pose(size.width / size.height), G = g.current;
    const running = !core.introDone && core.routeForm === "home";
    const settle = running ? smooth(4.9, 6.1, t) : 1;
    const to = { x: p.x * settle, y: p.y * settle, s: running ? lerp(size.width < size.height ? 0.5 : 0.9, p.s, settle) : p.s, rx: p.rx * settle, ry: p.ry * settle, rz: p.rz * settle };
    const kk = first.current || running ? 1000 : k;
    G.position.x = damp(G.position.x, to.x, kk, d); G.position.y = damp(G.position.y, to.y, kk, d);
    G.scale.setScalar(damp(G.scale.x, to.s, kk, d));
    G.rotation.x = damp(G.rotation.x, to.rx, kk, d); G.rotation.y = damp(G.rotation.y, to.ry, kk, d); G.rotation.z = damp(G.rotation.z, to.rz, kk, d);
    first.current = false;
    // Drag adds momentum; it eases home once released.
    const v = vel.current; v.x += core.dragX * 0.0009; v.y += core.dragY * 0.0009; core.dragX = core.dragY = 0;
    const frames = d*60;
    v.ry += v.x*frames; v.rx += v.y*frames;
    if (reduced) v.x = v.y = v.rx = v.ry = 0;
    v.x *= .94**frames; v.y *= .94**frames;
    v.rx *= .985**frames; v.ry *= .985**frames;
    if (core.form === "identity") {
      spin.current.rotation.set(.16*Math.tanh(v.rx),.28*Math.tanh(v.ry),0);
    } else spin.current.rotation.set(v.rx, v.ry, 0);
    // Camera: through the centre of the ring, then out to the resting position.
    let z = 9, x = 0;
    if (running) { z = t < 4.55 ? lerp(8.4, 9, smooth(0, 3, t)) : 9; const dive = smooth(3.7, 4.9, t); if (t < 4.9) z = lerp(z, -0.4, dive * dive); else z = lerp(17, 9, 1 - (1 - smooth(4.9, 6.2, t)) ** 2); }
    if (core.lensZoom > 0) { z = lerp(9, 2.4, smooth(0, 1, core.lensZoom)); x = lerp(0, G.position.x, smooth(0, 1, core.lensZoom)); }
    camera.position.set(x, core.lensZoom > 0 ? lerp(0, G.position.y, core.lensZoom) : 0, z);
    camera.rotation.set(0, 0, 0);
    scene.environmentRotation.set(core.py * 0.12, core.px * 0.35 + (reduced ? 0 : performance.now() * 0.00003), 0);
    (scene.userData as { fade: number }).fade = damp((scene.userData as { fade?: number }).fade ?? 1, p.fade, 6, d);
  });
  return <group ref={g}><group ref={spin}>{children}</group></group>;
}

/** Fades the finished frame with CSS so content above always has contrast. */
function Fader() {
  const last = useRef(1);
  useFrame(({ gl, scene }) => { const f = (scene.userData as { fade?: number }).fade ?? 1; if (Math.abs(f - last.current) > 0.004) { last.current = f; gl.domElement.style.opacity = String(f); } });
  return null;
}

/** Measures real frame times and suggests a lower tier when they are poor. */
function Governor({ limited }: { limited: boolean }) {
  const set = useThree((s) => s.setDpr), dpr = useThree((s) => s.viewport.dpr);
  const acc = useRef({ n: 0, t: 0, warm: 0 });
  useFrame((_, dt) => {
    const a = acc.current; if (a.warm < 40) { a.warm++; return; }
    if (dt > 0.4) return;
    a.n++; a.t += dt;
    if (a.t < 3) return;
    const ms = (a.t / a.n) * 1000; a.n = 0; a.t = 0;
    (window as unknown as { __coreMs?: number }).__coreMs = ms;
    if (limited) {
      // At a 30 fps cap a 33 ms frame is expected. Only fall back below ~19 fps.
      if (ms > 52 && !useUI.getState().qualityChosen) useUI.setState({ quality: "lite", suggestion: null });
      return;
    }
    if (ms > 24 && dpr > 1) set(Math.max(1, dpr - 0.25));
    else if (ms > 30) { const u = useUI.getState(); if (!u.qualityChosen && !u.suggestion && u.quality !== "lite") u.set({ suggestion: lower(u.quality) }); }
  });
  return null;
}

function Forms() {
  const [form, setForm] = useState(core.form), [seen, setSeen] = useState<string[]>([core.form]);
  useEffect(() => { const f = () => { setForm(core.form); setSeen((s) => (s.includes(core.form) ? s : [...s.slice(-1), core.form])); }; addEventListener("coreform", f); const id = setInterval(() => { if (core.form !== form) f(); }, 120); return () => { removeEventListener("coreform", f); clearInterval(id); }; }, [form]);
  // The previous form stays mounted long enough to fade out, then its GPU memory is released.
  useEffect(() => { const id = setTimeout(() => setSeen([form]), 1600); return () => clearTimeout(id); }, [form]);
  return (
    <Suspense fallback={null}>
      {seen.includes("achievements") && <Penteract />}
      {seen.includes("innovation") && <Network />}
      {seen.includes("perspective") && <CameraModel />}
      {seen.includes("intelligence") && <Neural />}
    </Suspense>
  );
}

// Let the browser composite touch scrolling independently from the 3D scene.
function MobileFrames() {
  const invalidate = useThree(s => s.invalidate);
  useEffect(() => {
    let frame = 0, last = -Infinity;
    const draw = (now: number) => {
      if (now - last >= 32) {
        last = now;
        invalidate();
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [invalidate]);
  return null;
}

function Input() {
  useEffect(() => {
    const m = (e: PointerEvent) => { core.px = (e.clientX / innerWidth) * 2 - 1; core.py = -((e.clientY / innerHeight) * 2 - 1); };
    // Keep text selection, normal scrolling and navigation outside the sculpture.
    let drag: { id:number; x:number; y:number } | null = null;
    const down = (e:PointerEvent) => {
      const el = e.target;
      if (!(el instanceof Element) || !el.closest("#hero, .dim-hero") || el.closest("a, button, input, textarea, select, nav")) return;
      if (!core.introDone || core.dim>.2 || !e.isPrimary || e.button!==0) return;
      const x=e.clientX/innerWidth, y=e.clientY/innerHeight;
      const portrait=innerWidth/innerHeight<1;
      if (portrait ? y>.53 : x<.57) return;
      core.pulse=1;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY};
    };
    const move = (e:PointerEvent) => {
      m(e);
      if (!drag || e.pointerId!==drag.id) return;
      core.dragX += e.clientX-drag.x;
      core.dragY += e.pointerType==="touch" ? 0 : e.clientY-drag.y;
      drag.x=e.clientX; drag.y=e.clientY;
    };
    const stop = () => {drag=null;};
    const controller=new AbortController();
    const options={signal:controller.signal,passive:true};
    addEventListener("pointerdown",down,options);
    addEventListener("pointermove",move,options);
    addEventListener("pointerup",stop,options);
    addEventListener("pointercancel",stop,options);
    addEventListener("blur",stop,options);
    return () => controller.abort();
  }, []);
  const gyro = useUI((s) => s.gyro);
  useEffect(() => {
    if (!gyro) { core.tiltX = core.tiltY = 0; return; }
    const f = (e: DeviceOrientationEvent) => { core.tiltX = clamp((e.gamma ?? 0) / 45, -1, 1); core.tiltY = clamp(((e.beta ?? 45) - 45) / 45, -1, 1); };
    addEventListener("deviceorientation", f);
    return () => removeEventListener("deviceorientation", f);
  }, [gyro]);
  return null;
}

export default function World({ active, portrait, route }: { route: string; active: boolean; portrait: string | null }) {
  const quality = useUI((s) => s.quality), theme = useUI((s) => s.theme), overlay = useUI((s) => s.menu || s.palette);
  const reduced = useReduced();
  const [hidden, setHidden] = useState(false), [covered, setCovered] = useState(false), [lost, setLost] = useState(false);
  const mobile = useMedia("(pointer: coarse)");
  const limited = mobile && quality === "low";
  const tier = tiers[quality === "lite" ? "low" : quality];
  const light = theme === "pearl", bg = light ? "#f5f5f7" : "#050505";
  useEffect(() => {
    const v = () => setHidden(document.hidden);
    const contact = route === "/" ? document.getElementById("contact") : null;
    const s = () => setCovered(contact ? contact.getBoundingClientRect().top <= 2 : core.dim > 0.985);
    v(); s();
    document.addEventListener("visibilitychange", v); addEventListener("scroll", s, { passive: true });
    return () => { document.removeEventListener("visibilitychange", v); removeEventListener("scroll", s); };
  }, [active, route]);
  const running = active && !hidden && !covered && !lost && !overlay;
  const target = useMemo(() => (typeof document === "undefined" ? undefined : document.body), []);
  return (
    <Canvas
      key={quality === "ultra" || quality === "high" ? "fx" : "plain"} frameloop={!running ? "never" : limited ? "demand" : "always"} dpr={[1, tier.dpr]} eventSource={target} eventPrefix="client"
      camera={{ fov: 35, position: [0, 0, 9], near: 0.05, far: 60 }} gl={{ antialias: !tier.fx && !limited, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        core.progress = 1;
        if (core.intro < 0) core.intro = reduced || core.form !== "home" ? SKIP : 0;
        if (core.intro >= SKIP) core.introDone = true;
        emitCore();
        gl.domElement.addEventListener("webglcontextlost", (e) => { e.preventDefault(); setLost(true); });
        gl.domElement.addEventListener("webglcontextrestored", () => setLost(false));
      }}
    >
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg, 9, 22]} />
      {limited && running && <MobileFrames />}
      <Input /><Studio light={light} compact={limited} /><Governor limited={limited} /><Fader />
      <directionalLight position={[-3, 5, 4]} intensity={light ? 1.2 : 0.7} />
      <Rig reduced={reduced}>
        {!limited && <LightField reduced={reduced} light={light} detail={tier.ring[0]} />}
        <Ring segments={tier.ring} light={light} reduced={reduced} />
        <Glass on={tier.glass} light={light} />
        <Pathways light={light} />
        <Particles count={tier.particles} light={light} portrait={portrait} reduced={reduced} />
        {portrait === avatarUrl && <Suspense fallback={null}><Avatar /></Suspense>}
        <Forms />
      </Rig>
      {tier.fx && !light && <Suspense fallback={null}><Effects /></Suspense>}
    </Canvas>
  );
}
