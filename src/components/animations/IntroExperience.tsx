"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useApp } from "@/components/providers/AppProviders";
import { sampleShell, sampleSwirl, sampleUMonogram } from "@/lib/graphics/monogram";

const SEEN_KEY = "fifth-dim:intro-seen";
const TOTAL = 3.9; // seconds of cinematic sequence

const introVertex = /* glsl */ `
  uniform float uTime;
  uniform float uForm;
  uniform float uOpacity;
  uniform float uWarp;
  uniform vec2 uPointer;
  attribute vec3 aMonogram;
  attribute vec3 aSwirl;
  attribute float aSeed;

  varying float vSeed;
  varying float vFade;

  void main() {
    float toU = smoothstep(0.0, 1.0, clamp(uForm, 0.0, 1.0));
    float toSwirl = smoothstep(1.0, 2.0, clamp(uForm, 1.0, 2.0));
    vec3 p = mix(position, aMonogram, toU);
    p = mix(p, aSwirl, toSwirl);

    float swirlAngle = toSwirl * 2.4 + uTime * 0.18;
    float cs = cos(swirlAngle);
    float sn = sin(swirlAngle);
    p.xz = mat2(cs, -sn, sn, cs) * p.xz;

    p.x += sin(uTime * 0.9 + aSeed * 18.0) * 0.025;
    p.y += cos(uTime * 0.7 + aSeed * 23.0) * 0.025;
    p.xy += uPointer * (0.07 + aSeed * 0.12);
    p *= 1.0 + uWarp * (1.8 + aSeed * 2.4);
    p.z -= uWarp * (1.5 + aSeed * 2.0);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = (1.2 + aSeed * 3.2 + toU * 1.4) * (9.0 / max(0.6, -mv.z));
    vSeed = aSeed;
    vFade = uOpacity;
    gl_Position = projectionMatrix * mv;
  }
`;

const introFragment = /* glsl */ `
  uniform float uForm;
  varying float vSeed;
  varying float vFade;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float alpha = smoothstep(0.5, 0.0, d);
    vec3 silver = vec3(0.86, 0.9, 0.95);
    vec3 indigo = vec3(0.39, 0.4, 0.95);
    vec3 cyan = vec3(0.55, 0.91, 1.0);
    vec3 col = mix(silver, indigo, smoothstep(0.55, 1.0, vSeed) * 0.55);
    col = mix(col, cyan, smoothstep(1.0, 2.0, uForm) * 0.45);
    gl_FragColor = vec4(col, alpha * vFade * (0.55 + vSeed * 0.45));
  }
`;

function ParticleMonogram({
  onComplete,
  onSceneReady,
  playing,
  quality,
}: {
  onComplete: () => void;
  onSceneReady: () => void;
  playing: boolean;
  quality: "ultra" | "high" | "medium" | "low" | "lite";
}) {
  const count = quality === "high" || quality === "ultra" ? 3200 : 2000;
  const geometry = useMemo(() => {
    const scatter = sampleShell(count, 1.4, 4.6, 31);
    const monogram = sampleUMonogram(count, 1807);
    const swirl = sampleSwirl(count, 99);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) seeds[i] = ((i * 73) % 211) / 211;
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(scatter, 3));
    g.setAttribute("aMonogram", new THREE.BufferAttribute(monogram, 3));
    g.setAttribute("aSwirl", new THREE.BufferAttribute(swirl, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    return g;
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uForm: { value: 0 },
      uOpacity: { value: 0 },
      uWarp: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
    }),
    [],
  );

  const points = useRef<THREE.Points>(null);
  const elapsed = useRef(0);
  const finished = useRef(false);
  const started = useRef(false);
  const playingRef = useRef(playing);
  playingRef.current = playing;

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((state, delta) => {
    const d = Math.min(delta, 0.05);
    if (!started.current) {
      started.current = true;
      onSceneReady();
    }
    uniforms.uTime.value += d;
    uniforms.uPointer.value.lerp(
      new THREE.Vector2(state.pointer.x * 0.5, state.pointer.y * 0.35),
      Math.min(1, d * 2.2),
    );
    if (!playingRef.current) {
      // Idle pre-roll: a dim particle field breathing while fonts/assets finish.
      uniforms.uOpacity.value = THREE.MathUtils.lerp(uniforms.uOpacity.value, 0.28, Math.min(1, d * 3));
      uniforms.uForm.value = 0;
      return;
    }
    elapsed.current += d;
    const t = elapsed.current;

    const fadeIn = 0.28 + 0.72 * Math.min(1, t / 0.7);
    const form = Math.min(2, Math.max(0, (t - 0.35) / 1.25));
    const holdSwirlEnd = 2.0 + 1.0; // swirl finishes around 2.6s
    const warp = THREE.MathUtils.smoothstep(t, 2.85, 3.55);
    const formValue = t < holdSwirlEnd ? form : 2;

    uniforms.uOpacity.value = fadeIn * (1 - warp);
    uniforms.uForm.value = formValue;
    uniforms.uWarp.value = warp;
    if (points.current) {
      points.current.rotation.z = Math.sin(t * 0.35) * 0.04;
      points.current.rotation.y = THREE.MathUtils.lerp(points.current.rotation.y, state.pointer.x * 0.16, 0.04);
    }
    if (t >= TOTAL && !finished.current) {
      finished.current = true;
      onComplete();
    }
  });

  return (
    <points ref={points} geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        vertexShader={introVertex}
        fragmentShader={introFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

const STAGES = [
  "A field of particles becomes visible",
  "Particles gather into a U monogram",
  "The monogram becomes liquid metal",
  "Moving through the core",
];

export default function IntroExperience({ replay = false }: { replay?: boolean }) {
  const { quality, hydrated, mode } = useApp();
  const [status, setStatus] = useState<"checking" | "active" | "done">("checking");
  const [runId, setRunId] = useState(0);
  const [stage, setStage] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [fontsReady, setFontsReady] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const finishing = useRef(false);

  const finish = useCallback(() => {
    if (finishing.current) return;
    finishing.current = true;
    try {
      window.localStorage.setItem(SEEN_KEY, "1");
    } catch {
      /* private mode — intro will simply replay next visit */
    }
    setStatus("done");
    document.documentElement.style.overflow = "";
  }, []);

  // mount check
  useEffect(() => {
    if (!hydrated) return;
    let seen = false;
    try {
      seen = window.localStorage.getItem(SEEN_KEY) === "1";
    } catch {
      seen = false;
    }
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia?.("(pointer: coarse)").matches;
    // Keep the opening short on phones: only show it on capable, pointer-driven sessions.
    if (seen || reduced || quality === "lite" || mode !== "immersive" || coarse) {
      setStatus("done");
      return;
    }
    setStatus("active");
  }, [hydrated, quality, mode]);

  useEffect(() => {
    const onReplay = (event: Event) => {
      const detail = (event as CustomEvent<{ replay?: boolean }>).detail;
      if (!detail?.replay) return;
      try {
        window.localStorage.removeItem(SEEN_KEY);
      } catch {
        /* ignore */
      }
      finishing.current = false;
      setStage(0);
      setPlaying(false);
      setCanvasReady(false);
      setSceneReady(false);
      setRunId((n) => n + 1);
      setStatus("active");
    };
    window.addEventListener("fifth-dim:replay-intro", onReplay);
    return () => window.removeEventListener("fifth-dim:replay-intro", onReplay);
  }, []);

  // Entry point for links like `/?replay=1` (from the command palette or terminal).
  // The mount check may already have run and marked the intro as seen; this
  // restarts the sequence explicitly when the URL asked for a replay.
  useEffect(() => {
    if (!replay) return;
    try {
      window.localStorage.removeItem(SEEN_KEY);
    } catch {
      /* ignore */
    }
    finishing.current = false;
    setStage(0);
    setPlaying(false);
    setCanvasReady(false);
    setSceneReady(false);
    setRunId((n) => n + 1);
    setStatus("active");
  }, [replay]);

  useEffect(() => {
    if (status !== "active") return;
    let mounted = true;
    setFontsReady(false);
    setCanvasReady(false);
    setSceneReady(false);
    setPlaying(false);
    setStage(0);
    document.documentElement.style.overflow = "hidden";
    document.fonts?.ready.then(() => mounted && setFontsReady(true));
    const fontTimer = window.setTimeout(() => mounted && setFontsReady(true), 1200);
    const safety = window.setTimeout(() => {
      if (mounted && !finishing.current) {
        // 3D could not become ready — never hold the portfolio hostage.
        finishing.current = true;
        setStatus("done");
        document.documentElement.style.overflow = "";
      }
    }, 5200);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish();
    };
    const onWheel = () => finish();
    let touchStartY = 0;
    const onTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (Math.abs((e.touches[0]?.clientY ?? 0) - touchStartY) > 18) finish();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    return () => {
      mounted = false;
      window.clearTimeout(fontTimer);
      window.clearTimeout(safety);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, [status, runId, finish]);

  const ready = fontsReady && canvasReady && sceneReady;
  useEffect(() => {
    if (status === "active" && ready) setPlaying(true);
  }, [status, ready]);

  // Stage captions are driven by the same clock as the scene.
  useEffect(() => {
    if (!playing || status !== "active") return;
    const start = performance.now();
    const id = window.setInterval(() => {
      const t = (performance.now() - start) / 1000;
      setStage(t < 0.9 ? 0 : t < 2.1 ? 1 : t < 3.0 ? 2 : 3);
    }, 180);
    return () => window.clearInterval(id);
  }, [playing, status]);

  if (status !== "active") return null;

  const progress = Math.round(((fontsReady ? 1 : 0) * 40 + (canvasReady ? 1 : 0) * 35 + (sceneReady ? 1 : 0) * 25));

  return (
    <div className="intro-overlay" role="dialog" aria-modal="true" aria-label="Opening sequence — THE FIFTH DIMENSION">
      <div className="intro-frame" aria-hidden="true">
        <span>THE FIFTH DIMENSION</span>
        <span>MEDAPATI UDAY SAI REDDY</span>
        <span>01 / 05</span>
      </div>

      <div className="intro-canvas" aria-hidden="true">
        {!playing && (
          <div className="intro-loader">
            <div className="intro-loader-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} aria-label="Preparing opening sequence">
              <span style={{ transform: `scaleX(${progress / 100})` }} />
            </div>
            <span className="mono-label">Preparing the dimension · {progress}%</span>
          </div>
        )}
        <Canvas
          key={runId}
          dpr={[1, 1.5]}
          camera={{ position: [0, 0.05, 5.6], fov: 42, near: 0.1, far: 40 }}
          gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0);
            setCanvasReady(true);
          }}
        >
          <ParticleMonogram onComplete={finish} onSceneReady={() => setSceneReady(true)} playing={playing} quality={quality} />
        </Canvas>
      </div>

      <div className="intro-copy">
        <p className="intro-kicker mono-label">An interactive digital universe</p>
        <h1 className="intro-title" data-playing={playing}>
          <span className="intro-serif">Medapati</span>
          <span>UDAY SAI REDDY</span>
        </h1>
        <p className="intro-role">Software Developer <i>/</i> Photographer</p>
      </div>

      <div className="intro-bottom">
        <p className="intro-stage" aria-live="polite">
          <span className="intro-stage-index">0{stage + 1}</span>
          {STAGES[stage]}
        </p>
        <button type="button" className="intro-skip" onClick={finish}>
          Skip Intro <span aria-hidden="true">→</span>
        </button>
      </div>
      <span className="intro-hint mono-label" aria-hidden="true">Esc or scroll to skip</span>
    </div>
  );
}
