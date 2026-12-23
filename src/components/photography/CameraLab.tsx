"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Aperture, Camera, Clock3, Gauge, RotateCcw, Sun, SlidersHorizontal, Timer } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { isWebGLAvailable } from "@/lib/quality";

const CameraScene = dynamic(() => import("./CameraScene"), {
  ssr: false,
  loading: () => (
    <div className="camera-model-loading">
      <span className="core-loading-orb" aria-hidden="true" />
      <span className="mono-label">Loading camera model…</span>
    </div>
  ),
});

const ISO_STOPS = [100, 200, 400, 800, 1600, 3200, 6400, 12800];
const SHUTTER_STOPS = [
  { label: "1/2000", t: 1 / 2000 },
  { label: "1/1000", t: 1 / 1000 },
  { label: "1/500", t: 1 / 500 },
  { label: "1/250", t: 1 / 250 },
  { label: "1/125", t: 1 / 125 },
  { label: "1/60", t: 1 / 60 },
  { label: "1/30", t: 1 / 30 },
  { label: "1/15", t: 1 / 15 },
  { label: "1/8", t: 1 / 8 },
  { label: "1/4", t: 1 / 4 },
  { label: "1/2", t: 1 / 2 },
];
const APERTURES = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16, 22];
const FOCALS = [24, 35, 50, 85, 135, 200];

const SCENES = [
  {
    id: "overcast",
    label: "Bright overcast · EV 13",
    ev: 13,
    sky: ["#4f5f77", "#aebccd"],
    sun: "#f5f5f7",
    sunPos: [0.72, 0.24],
    hills: ["#2e3a4a", "#1e2733", "#131a23"],
    ground: ["#20262f", "#10141a"],
    accent: "#8de8ff",
    stars: 0,
  },
  {
    id: "golden",
    label: "Golden hour · EV 11",
    ev: 11,
    sky: ["#2b1f45", "#d8734f", "#f6bd7c"],
    sun: "#ffe0ad",
    sunPos: [0.66, 0.52],
    hills: ["#4a2a45", "#2a1935", "#170f22"],
    ground: ["#2a1920", "#120a10"],
    accent: "#ffcf9e",
    stars: 0,
  },
  {
    id: "indoor",
    label: "Indoor room · EV 8",
    ev: 8,
    sky: ["#16161f", "#34313f"],
    sun: "#ffe6b0",
    sunPos: [0.3, 0.32],
    hills: ["#252331", "#1a1823", "#111018"],
    ground: ["#1f1c28", "#0e0c14"],
    accent: "#f0b35a",
    stars: 0,
  },
  {
    id: "night",
    label: "Night street · EV 5",
    ev: 5,
    sky: ["#04070f", "#0f1c36"],
    sun: "#d7e6ff",
    sunPos: [0.74, 0.22],
    hills: ["#0d1526", "#080d18", "#04070d"],
    ground: ["#0b0f18", "#04060a"],
    accent: "#8de8ff",
    stars: 70,
  },
] as const;

const PRESETS = [
  { name: "Portrait", scene: 1, focal: 85, aperture: 2, shutter: 2, iso: 0 },
  { name: "Landscape", scene: 0, focal: 24, aperture: 6, shutter: 5, iso: 0 },
  { name: "Action", scene: 1, focal: 135, aperture: 3, shutter: 3, iso: 1 },
  { name: "Street", scene: 0, focal: 35, aperture: 5, shutter: 4, iso: 0 },
  { name: "Night", scene: 3, focal: 50, aperture: 0, shutter: 6, iso: 1 },
];

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface RenderOpts {
  sceneIndex: number;
  focal: number;
  aperture: number;
  iso: number;
  shutterLabel: string;
  stops: number;
  blur: number;
}

function drawBackdrop(ctx: CanvasRenderingContext2D, w: number, h: number, o: RenderOpts) {
  const s = SCENES[o.sceneIndex];
  const horizon = h * 0.7;
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  s.sky.forEach((c, i) => sky.addColorStop(i / (s.sky.length - 1), c));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, horizon);

  if (s.stars) {
    const rand = mulberry32(42 + s.stars);
    for (let i = 0; i < s.stars; i++) {
      ctx.globalAlpha = 0.25 + rand() * 0.6;
      ctx.fillStyle = "#e6f0ff";
      ctx.fillRect(rand() * w, rand() * horizon * 0.8, 1.6, 1.6);
    }
    ctx.globalAlpha = 1;
  }

  // sun / moon
  const sx = w * s.sunPos[0];
  const sy = h * s.sunPos[1];
  const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, w * 0.34);
  glow.addColorStop(0, s.sun);
  glow.addColorStop(0.12, s.sun);
  glow.addColorStop(0.28, `${s.sun}66`);
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, horizon + 40);
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.arc(sx, sy, h * 0.058, 0, Math.PI * 2);
  ctx.fillStyle = s.sun;
  ctx.fill();

  // layered hills
  s.hills.forEach((color, layer) => {
    const base = horizon - 40 + layer * 44;
    const amp = 80 - layer * 16;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 12) {
      const y =
        base -
        Math.sin(x * 0.0042 + layer * 1.7 + o.sceneIndex) * amp -
        Math.sin(x * 0.011 + layer * 0.9) * amp * 0.34;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  });

  // city / horizon lights for night and golden hour
  if (s.id === "night" || s.id === "golden") {
    const rand = mulberry32(7 + o.sceneIndex);
    for (let i = 0; i < 26; i++) {
      const bw = 18 + rand() * 34;
      const bh = 30 + rand() * 110;
      const bx = rand() * w;
      const by = horizon + 26 - bh;
      ctx.fillStyle = s.id === "night" ? "#060a13" : "#1c1226";
      ctx.fillRect(bx, by, bw, bh);
      if (s.id === "night") {
        for (let k = 0; k < 4; k++) {
          ctx.fillStyle = k % 2 ? "#ffd88a" : "#8de8ff";
          ctx.globalAlpha = 0.5 + rand() * 0.4;
          ctx.fillRect(bx + 5 + rand() * (bw - 12), by + 6 + rand() * (bh - 14), 3, 4);
        }
        ctx.globalAlpha = 1;
      }
    }
  }

  // ground
  const gr = ctx.createLinearGradient(0, horizon, 0, h);
  gr.addColorStop(0, s.ground[0]);
  gr.addColorStop(1, s.ground[1]);
  ctx.fillStyle = gr;
  ctx.fillRect(0, horizon + 30, w, h - horizon);
  ctx.strokeStyle = `${s.accent}44`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, horizon + 34);
  ctx.lineTo(w, horizon + 34);
  ctx.stroke();
}

function drawSubject(ctx: CanvasRenderingContext2D, w: number, h: number, o: RenderOpts) {
  const s = SCENES[o.sceneIndex];
  const scale = Math.max(0.62, Math.min(2.15, o.focal / 50));
  const cx = w * 0.6;
  const groundY = h * 0.9;
  const height = 150 * scale;

  ctx.save();
  // rock / ledge
  ctx.fillStyle = "#0b0d12";
  ctx.beginPath();
  ctx.ellipse(cx, groundY + 4, 120 * scale, 20 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  // rim light
  ctx.shadowColor = s.accent;
  ctx.shadowBlur = 26;
  ctx.fillStyle = "#05060a";
  ctx.strokeStyle = `${s.accent}cc`;
  ctx.lineWidth = 2;

  // head
  ctx.beginPath();
  ctx.arc(cx - 6 * scale, groundY - height, 16 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // torso / coat
  ctx.beginPath();
  ctx.moveTo(cx - 34 * scale, groundY - height * 0.82);
  ctx.quadraticCurveTo(cx - 44 * scale, groundY - height * 0.42, cx - 26 * scale, groundY);
  ctx.lineTo(cx + 24 * scale, groundY);
  ctx.quadraticCurveTo(cx + 38 * scale, groundY - height * 0.45, cx + 22 * scale, groundY - height * 0.82);
  ctx.quadraticCurveTo(cx - 6 * scale, groundY - height * 0.92, cx - 34 * scale, groundY - height * 0.82);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // raised arm holding a camera hint
  ctx.beginPath();
  ctx.moveTo(cx - 28 * scale, groundY - height * 0.72);
  ctx.quadraticCurveTo(cx - 58 * scale, groundY - height * 0.78, cx - 50 * scale, groundY - height * 0.9);
  ctx.strokeStyle = s.accent;
  ctx.lineWidth = 6 * scale;
  ctx.lineCap = "round";
  ctx.stroke();
  ctx.restore();
}

function renderScene(canvas: HTMLCanvasElement, o: RenderOpts) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;

  // Background is rendered to an offscreen layer so aperture/focal length can blur it selectively.
  const bg = document.createElement("canvas");
  bg.width = w;
  bg.height = h;
  const bctx = bg.getContext("2d");
  if (!bctx) return;
  drawBackdrop(bctx, w, h, o);

  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.filter = `blur(${o.blur.toFixed(2)}px)`;
  // Slight overdraw hides soft edges introduced by the blur filter.
  ctx.drawImage(bg, -o.blur * 2, -o.blur * 2, w + o.blur * 4, h + o.blur * 4);
  ctx.restore();

  drawSubject(ctx, w, h, o);

  // Equivalent focal length affects field of view: crop-style zoom for longer lenses.
  const zoom = Math.max(0.72, Math.min(1.42, o.focal / 62));
  if (zoom > 1.01) {
    const copy = document.createElement("canvas");
    copy.width = w;
    copy.height = h;
    copy.getContext("2d")?.drawImage(canvas, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const cw = w / zoom;
    const ch = h / zoom;
    ctx.drawImage(copy, (w - cw) / 2, (h - ch) / 2, cw, ch, 0, 0, w, h);
  }

  // ISO luminance/shot noise — stronger in low light (very low ISO on a night scene is underexposed, amplified below).
  const rand = mulberry32(1337);
  const grainCount = Math.round((o.iso / 12800) * 22000 + 900);
  for (let i = 0; i < grainCount; i++) {
    const v = rand() > 0.5 ? 255 : 0;
    ctx.fillStyle = `rgba(${v},${v},${v},${(0.03 + rand() * 0.09 * (0.35 + o.iso / 12800)).toFixed(3)})`;
    ctx.fillRect(rand() * w, rand() * h, 1.4, 1.4);
  }

  // Exposure result.
  if (o.stops > 0) {
    const a = Math.min(0.88, 0.2 + o.stops * 0.17);
    ctx.fillStyle = `rgba(255,252,244,${a.toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
  } else if (o.stops < 0) {
    const a = Math.min(0.86, -o.stops * 0.18);
    ctx.fillStyle = `rgba(2,3,8,${a.toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
  }

  // Lens vignette.
  const vig = ctx.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, w * 0.72);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(0,0,0,0.38)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
}

function CssCameraFallback() {
  return (
    <div className="camera-fallback" role="img" aria-label="Static illustration of a camera (3D model unavailable in Lite mode or without WebGL)">
      <div className="camera-fallback-body">
        <div className="camera-fallback-hump" />
        <div className="camera-fallback-lens">
          <span />
        </div>
        <div className="camera-fallback-badge" />
      </div>
      <p className="mono-label">Static camera illustration · 3D disabled</p>
    </div>
  );
}

export default function CameraLab() {
  const { quality } = useApp();
  const [sceneIndex, setSceneIndex] = useState(0);
  const [focalIdx, setFocalIdx] = useState(2);
  const [apertureIdx, setApertureIdx] = useState(3);
  const [shutterIdx, setShutterIdx] = useState(4);
  const [isoIdx, setIsoIdx] = useState(0);
  const [pulse, setPulse] = useState(0);
  const [captured, setCaptured] = useState("");
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => setWebgl(isWebGLAvailable()), []);

  const focal = FOCALS[focalIdx];
  const aperture = APERTURES[apertureIdx];
  const iso = ISO_STOPS[isoIdx];
  const shutter = SHUTTER_STOPS[shutterIdx];
  const scene = SCENES[sceneIndex];

  const evSetting = Math.log2((aperture * aperture) / shutter.t);
  const stops = scene.ev + Math.log2(iso / 100) - evSetting;
  const roundedStops = Math.round(stops * 3) / 3;
  const absStops = Math.abs(roundedStops);
  const exposureLabel = absStops <= 0.34 ? "Balanced exposure" : roundedStops > 0 ? "Overexposed" : "Underexposed";
  const exposureTone = absStops <= 0.34 ? "is-good" : absStops <= 1.34 ? "is-warn" : "is-bad";
  const blur = Math.max(0, Math.min(14, Math.pow(focal / 50, 2) * (2.8 / aperture) * 2.4));
  const dofLabel = blur < 0.6 ? "Deep depth of field" : blur < 3 ? "Moderate background blur" : blur < 8 ? "Shallow depth of field" : "Very shallow focus (creamy bokeh)";
  const stopLabel = `${roundedStops > 0 ? "+" : ""}${roundedStops.toFixed(1)} EV`;
  const showModel = quality !== "lite" && webgl !== false;

  const renderOpts = useMemo<RenderOpts>(
    () => ({ sceneIndex, focal, aperture, iso, shutterLabel: shutter.label, stops, blur }),
    [sceneIndex, focal, aperture, iso, shutter.label, stops, blur],
  );

  useEffect(() => {
    if (canvasRef.current) renderScene(canvasRef.current, renderOpts);
  }, [renderOpts]);

  const applyPreset = useCallback((p: (typeof PRESETS)[number]) => {
    setSceneIndex(p.scene);
    setFocalIdx(FOCALS.indexOf(p.focal));
    setApertureIdx(APERTURES.indexOf(p.aperture));
    setShutterIdx(p.shutter);
    setIsoIdx(p.iso);
    setCaptured("");
  }, []);

  const reset = () => {
    applyPreset(PRESETS[3]);
  };

  const takePhoto = () => {
    setPulse((n) => n + 1);
    setCaptured(`${focal}mm · f/${aperture} · ${shutter.label}s · ISO ${iso} — ${stopLabel} (${exposureLabel.toLowerCase()})`);
  };

  return (
    <div className="camera-lab">
      <div className="camera-lab-head">
        <div>
          <p className="eyebrow">Interactive lab · Perspective</p>
          <h3 className="camera-lab-title">
            The <span className="serif-italic">exposure</span> simulator.
          </h3>
          <p className="camera-lab-sub">
            Adjust ISO, aperture, shutter speed, focal length and scene brightness. The preview responds with real
            exposure maths (EV), depth-of-field blur and ISO grain — rendered live in your browser.
          </p>
        </div>
        <div className="camera-presets" role="group" aria-label="Photography presets">
          {PRESETS.map((p) => (
            <button key={p.name} type="button" className="chip-btn" onClick={() => applyPreset(p)}>
              {p.name}
            </button>
          ))}
          <button type="button" className="chip-btn chip-btn-reset" onClick={reset}>
            <RotateCcw size={12} aria-hidden="true" /> Reset
          </button>
        </div>
      </div>

      <div className="camera-lab-grid">
        <div className="camera-model-panel">
          <div className="camera-model-stage">
            {showModel ? <CameraScene focal={focal} aperture={aperture} shutterPulse={pulse} /> : <CssCameraFallback />}
          </div>
          <div className="camera-model-meta">
            <span className="mono-label">3D camera · {focal}mm · f/{aperture}</span>
            <span className="mono-label">Lens extends with focal length</span>
          </div>
        </div>

        <div className="camera-preview-panel">
          <div className="camera-preview-frame">
            <canvas
              ref={canvasRef}
              width={960}
              height={600}
              className="camera-preview-canvas"
              role="img"
              aria-label={`Simulated photograph: ${scene.label}, ${focal}mm, f/${aperture}, ${shutter.label}s shutter, ISO ${iso}. ${exposureLabel} by ${stopLabel}. ${dofLabel}.`}
            />
            <div className="camera-preview-hud">
              <span>{focal}mm</span>
              <span>f/{aperture}</span>
              <span>{shutter.label}s</span>
              <span>ISO {iso}</span>
            </div>
            {captured && (
              <div className="camera-captured" role="status">
                <Camera size={13} aria-hidden="true" /> Captured: {captured}
              </div>
            )}
          </div>

          <div className="exposure-meter-wrap">
            <div className="exposure-meter-head">
              <span className={`status-pill ${exposureTone === "is-good" ? "is-completed" : exposureTone === "is-warn" ? "is-dev" : "is-concept"}`}>
                <Gauge size={12} aria-hidden="true" /> {exposureLabel} · {stopLabel}
              </span>
              <span className="mono-label">Scene EV {scene.ev} · Setting EV {evSetting.toFixed(1)}</span>
            </div>
            <div className="exposure-meter" role="img" aria-label={`Exposure meter: ${stopLabel}`}>
              <span className="exposure-meter-zero" />
              <span
                className="exposure-meter-needle"
                style={{ left: `${Math.max(2, Math.min(98, 50 + roundedStops * 11))}%` }}
              />
            </div>
            <div className="exposure-meter-scale mono-label" aria-hidden="true">
              <span>-4</span><span>-3</span><span>-2</span><span>-1</span><span>0</span><span>+1</span><span>+2</span><span>+3</span><span>+4</span>
            </div>
          </div>
        </div>
      </div>

      <div className="camera-controls">
        <label className="camera-control">
          <span><Sun size={14} aria-hidden="true" /> Scene light</span>
          <select className="select" value={sceneIndex} onChange={(e) => setSceneIndex(Number(e.target.value))}>
            {SCENES.map((s, i) => (
              <option key={s.id} value={i}>{s.label}</option>
            ))}
          </select>
          <small>How much light the scene gives off.</small>
        </label>

        <label className="camera-control">
          <span><Aperture size={14} aria-hidden="true" /> Aperture <b>f/{aperture}</b></span>
          <input type="range" min={0} max={APERTURES.length - 1} step={1} value={apertureIdx} onChange={(e) => setApertureIdx(Number(e.target.value))} aria-label="Aperture" />
          <small>Wide (f/1.4) blurs the background; narrow (f/22) keeps it sharp.</small>
        </label>

        <label className="camera-control">
          <span><Timer size={14} aria-hidden="true" /> Shutter speed <b>{shutter.label}s</b></span>
          <input type="range" min={0} max={SHUTTER_STOPS.length - 1} step={1} value={shutterIdx} onChange={(e) => setShutterIdx(Number(e.target.value))} aria-label="Shutter speed" />
          <small>Faster speeds freeze motion but let in less light.</small>
        </label>

        <label className="camera-control">
          <span><SlidersHorizontal size={14} aria-hidden="true" /> ISO <b>{iso}</b></span>
          <input type="range" min={0} max={ISO_STOPS.length - 1} step={1} value={isoIdx} onChange={(e) => setIsoIdx(Number(e.target.value))} aria-label="ISO sensitivity" />
          <small>Higher ISO brightens the image and adds visible grain.</small>
        </label>

        <label className="camera-control">
          <span><Camera size={14} aria-hidden="true" /> Focal length <b>{focal}mm</b></span>
          <input type="range" min={0} max={FOCALS.length - 1} step={1} value={focalIdx} onChange={(e) => setFocalIdx(Number(e.target.value))} aria-label="Focal length" />
          <small>Longer lenses magnify the subject and compress the scene.</small>
        </label>
      </div>

      <div className="camera-lab-foot">
        <p className="camera-dof-note">
          <Clock3 size={14} aria-hidden="true" /> <strong>Depth of field:</strong> {dofLabel} (estimated blur {blur.toFixed(1)}px).
          {absStops > 1.5 && roundedStops > 0 && " Highlights are clipping — lower ISO, stop down the aperture or shorten the shutter."}
          {absStops > 1.5 && roundedStops < 0 && " The image is dark — raise ISO, open the aperture or use a longer shutter."}
        </p>
        <button type="button" className="btn btn-primary btn-sm" onClick={takePhoto}>
          <Camera size={15} aria-hidden="true" /> Take photo
        </button>
      </div>

      <p className="exp-footnote">
        The preview is a procedural training scene, not a photograph. Exposure follows EV = log₂(N² / t); depth-of-field
        and grain are simplified visual models for learning, not optical simulations.
      </p>
    </div>
  );
}
