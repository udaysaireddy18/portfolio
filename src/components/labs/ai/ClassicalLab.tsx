"use client";

import { useMemo, useRef, useState, type MouseEvent } from "react";
import { BarChart3, Crosshair, RefreshCw } from "lucide-react";
import { fitLinearRegression, kMeans, knnClassify, type LabeledPoint, type Point2D } from "@/lib/labs/classical";
import { makeDataset, mulberry32 } from "@/lib/labs/neural";

type Tab = "regression" | "kmeans" | "knn";
const TABS: { id: Tab; label: string }[] = [
  { id: "regression", label: "Linear regression" },
  { id: "kmeans", label: "k-means" },
  { id: "knn", label: "k-nearest neighbours" },
];

const W = 420;
const H = 320;
const CLUSTER_COLORS = ["#6366f1", "#8de8ff", "#f0b35a", "#a78bfa", "#34d399"];

function toX(x: number) {
  return ((x + 1) / 2) * W;
}
function toY(y: number) {
  return ((1 - y) / 2) * H;
}

export default function ClassicalLab() {
  const [tab, setTab] = useState<Tab>("regression");
  return (
    <div className="lab-card">
      <div className="lab-card-head">
        <div>
          <p className="mono-label">AI lab · classical machine learning</p>
          <h4>Three small algorithms you can poke at</h4>
        </div>
        <div className="ds-tabs" role="group" aria-label="Classical ML demo">
          {TABS.map((t) => (
            <button key={t.id} type="button" className={`chip-btn ${tab === t.id ? "is-active" : ""}`} aria-pressed={tab === t.id} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
      </div>
      {tab === "regression" && <RegressionDemo />}
      {tab === "kmeans" && <KMeansDemo />}
      {tab === "knn" && <KNNDemo />}
    </div>
  );
}

function RegressionDemo() {
  const [noise, setNoise] = useState(0.35);
  const [seed, setSeed] = useState(3);
  const [rate, setRate] = useState(0.12);

  // Points live in a normalised [-1,1] box: y = 0.55x + 0.1 + noise.
  const points = useMemo<Point2D[]>(() => {
    const rand = mulberry32(seed * 977 + 5);
    return Array.from({ length: 36 }, () => {
      const x = rand() * 1.7 - 0.85;
      const y = x * 0.55 + 0.08 + (rand() - 0.5) * 2 * noise;
      return { x, y: Math.max(-0.95, Math.min(0.95, y)) };
    });
  }, [noise, seed]);
  const fit = useMemo(() => fitLinearRegression(points, rate, 260), [points, rate]);

  // Fit uses normalised data; slope here is per normalised x-unit.
  const x0 = -0.95;
  const x1 = 0.95;
  const y0 = fit.slope * x0 + fit.intercept;
  const y1 = fit.slope * x1 + fit.intercept;

  return (
    <div className="ml-layout">
      <div className="ml-canvas-wrap">
        <svg className="ml-canvas" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Scatter plot with ${points.length} points and fitted line y = ${fit.slope.toFixed(2)}x + ${fit.intercept.toFixed(2)}, R squared ${fit.r2.toFixed(3)}`}>
          <rect x="0" y="0" width={W} height={H} className="ml-bg" />
          <line x1="0" y1={H / 2} x2={W} y2={H / 2} className="ml-axis" />
          <line x1={W / 2} y1="0" x2={W / 2} y2={H} className="ml-axis" />
          <line x1={toX(x0)} y1={toY(y0)} x2={toX(x1)} y2={toY(y1)} className="ml-fit-line" />
          {points.map((p, i) => (
            <g key={i}>
              <line x1={toX(p.x)} y1={toY(p.y)} x2={toX(p.x)} y2={toY(fit.slope * p.x + fit.intercept)} className="ml-residual" />
              <circle cx={toX(p.x)} cy={toY(p.y)} r="4.4" className="ml-point-indigo" />
            </g>
          ))}
        </svg>
      </div>
      <div className="ml-panel">
        <label className="lab-slider-row">
          <span className="mono-label">Noise · ±{noise.toFixed(2)}</span>
          <input type="range" min={0} max={0.8} step={0.05} value={noise} onChange={(e) => setNoise(Number(e.target.value))} aria-label="Noise" />
        </label>
        <label className="lab-slider-row">
          <span className="mono-label">Learning rate · {rate.toFixed(2)}</span>
          <input type="range" min={0.02} max={0.3} step={0.01} value={rate} onChange={(e) => setRate(Number(e.target.value))} aria-label="Learning rate" />
        </label>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSeed((s) => s + 1)}>
          <RefreshCw size={13} aria-hidden="true" /> Resample points
        </button>
        <div className="nn-metrics">
          <div className="os-metric"><span className="mono-label">Slope</span><strong>{fit.slope.toFixed(2)}</strong></div>
          <div className="os-metric"><span className="mono-label">Intercept</span><strong>{fit.intercept.toFixed(2)}</strong></div>
          <div className="os-metric"><span className="mono-label">R²</span><strong>{fit.r2.toFixed(3)}</strong></div>
        </div>
        <p className="lab-explain">
          <strong>What happens:</strong> batch gradient descent starts from a flat line (slope 0) and nudges slope and intercept
          downhill on mean squared error for 260 epochs. The vertical sticks are residuals — the errors the squared loss sums.
          Lower noise makes R² rise toward 1.
        </p>
      </div>
    </div>
  );
}

function KMeansDemo() {
  const [k, setK] = useState(3);
  const [seed, setSeed] = useState(4);

  const points = useMemo<Point2D[]>(() => {
    const rand = mulberry32(seed * 131 + 9);
    const centers = [
      [-0.5, -0.4],
      [0.45, 0.35],
      [0.4, -0.45],
      [-0.45, 0.45],
      [0.0, 0.0],
    ];
    const out: Point2D[] = [];
    for (let c = 0; c < centers.length; c++) {
      for (let i = 0; i < 16; i++) {
        const angle = rand() * Math.PI * 2;
        const radius = Math.sqrt(rand()) * 0.26;
        const x = centers[c][0] + Math.cos(angle) * radius;
        const y = centers[c][1] + Math.sin(angle) * radius;
        out.push({ x: Math.max(-0.95, Math.min(0.95, x)), y: Math.max(-0.95, Math.min(0.95, y)) });
      }
    }
    return out;
  }, [seed]);

  const result = useMemo(() => kMeans(points, k, 40, seed * 7 + k), [points, k, seed]);

  return (
    <div className="ml-layout">
      <div className="ml-canvas-wrap">
        <svg className="ml-canvas" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`k-means with k=${k} over ${points.length} points, inertia ${result.inertia.toFixed(3)}`}>
          <rect x="0" y="0" width={W} height={H} className="ml-bg" />
          {points.map((p, i) => (
            <circle key={i} cx={toX(p.x)} cy={toY(p.y)} r="4.2" fill={CLUSTER_COLORS[result.assignments[i] % CLUSTER_COLORS.length]} opacity="0.82" />
          ))}
          {result.centroids.map((c, i) => (
            <g key={i} className="ml-centroid">
              <circle cx={toX(c.x)} cy={toY(c.y)} r="9" fill="none" stroke={CLUSTER_COLORS[i % CLUSTER_COLORS.length]} strokeWidth="2.4" />
              <line x1={toX(c.x) - 5} y1={toY(c.y)} x2={toX(c.x) + 5} y2={toY(c.y)} stroke={CLUSTER_COLORS[i % CLUSTER_COLORS.length]} strokeWidth="2" />
              <line x1={toX(c.x)} y1={toY(c.y) - 5} x2={toX(c.x)} y2={toY(c.y) + 5} stroke={CLUSTER_COLORS[i % CLUSTER_COLORS.length]} strokeWidth="2" />
            </g>
          ))}
        </svg>
      </div>
      <div className="ml-panel">
        <label className="lab-slider-row">
          <span className="mono-label">Clusters (k) · {k}</span>
          <input type="range" min={2} max={5} step={1} value={k} onChange={(e) => setK(Number(e.target.value))} aria-label="Number of clusters" />
        </label>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSeed((s) => s + 1)}>
          <RefreshCw size={13} aria-hidden="true" /> New sample &amp; seeding
        </button>
        <div className="nn-metrics">
          <div className="os-metric"><span className="mono-label">Points</span><strong>{points.length}</strong></div>
          <div className="os-metric"><span className="mono-label">Iterations</span><strong>{result.iterations}</strong></div>
          <div className="os-metric"><span className="mono-label">Inertia</span><strong>{result.inertia.toFixed(2)}</strong></div>
        </div>
        <p className="lab-explain">
          <strong>How it works:</strong> k-means++ picks spread-out starting centroids, then alternates two steps — assign each
          point to its nearest centroid, move every centroid to the mean of its points — until nothing changes. Inertia is the
          total squared distance to the assigned centroid: lower is tighter. Too many clusters lowers inertia but over-splits
          the real blobs (there are five here).
        </p>
      </div>
    </div>
  );
}

function KNNDemo() {
  const [k, setK] = useState(5);
  const [query, setQuery] = useState<Point2D>({ x: 0.05, y: -0.05 });
  const svgRef = useRef<SVGSVGElement>(null);

  const train = useMemo<LabeledPoint[]>(() => {
    const base = makeDataset("circles", 90, 0.03, 21);
    // Remap dataset space (centred circles) into the [-1,1] box.
    return base.map((p) => ({
      x: Math.max(-0.95, Math.min(0.95, p.x * 0.92 + (p.label === 1 ? -0.14 : 0))),
      y: Math.max(-0.95, Math.min(0.95, p.y * 0.92 - (p.label === 1 ? 0.04 : 0))),
      label: p.label,
    }));
  }, []);

  const result = useMemo(() => knnClassify(train, query, k), [train, query, k]);

  const placeQuery = (event: MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const px = ((event.clientX - rect.left) / rect.width) * W;
    const py = ((event.clientY - rect.top) / rect.height) * H;
    setQuery({ x: Math.max(-1, Math.min(1, (px / W) * 2 - 1)), y: Math.max(-1, Math.min(1, 1 - (py / H) * 2)) });
  };

  return (
    <div className="ml-layout">
      <div className="ml-canvas-wrap">
        <svg
          ref={svgRef}
          className="ml-canvas ml-canvas-click"
          viewBox={`0 0 ${W} ${H}`}
          onClick={placeQuery}
          role="img"
          aria-label={`k-nearest neighbours with k=${k}. Query at (${query.x.toFixed(2)}, ${query.y.toFixed(2)}) is predicted class ${result.label}. Click to move the query.`}
        >
          <rect x="0" y="0" width={W} height={H} className="ml-bg" />
          {train.map((p, i) => (
            <circle key={i} cx={toX(p.x)} cy={toY(p.y)} r="4" className={p.label === 1 ? "ml-point-light" : "ml-point-dark"} />
          ))}
          {result.neighbors.map((n) => (
            <line key={n.index} x1={toX(query.x)} y1={toY(query.y)} x2={toX(train[n.index].x)} y2={toY(train[n.index].y)} className="ml-neighbor-line" />
          ))}
          {result.neighbors.map((n) => (
            <circle key={`ring-${n.index}`} cx={toX(train[n.index].x)} cy={toY(train[n.index].y)} r="8" className="ml-neighbor-ring" />
          ))}
          <g className="ml-query">
            <circle cx={toX(query.x)} cy={toY(query.y)} r="10" />
            <circle cx={toX(query.x)} cy={toY(query.y)} r="3.2" />
          </g>
        </svg>
      </div>
      <div className="ml-panel">
        <label className="lab-slider-row">
          <span className="mono-label">Neighbours (k) · {k}</span>
          <input type="range" min={1} max={11} step={2} value={k} onChange={(e) => setK(Number(e.target.value))} aria-label="Number of neighbours" />
        </label>
        <div className={`lab-result ${result.label === 1 ? "is-good" : "is-warn"}`} role="status">
          <Crosshair size={15} aria-hidden="true" />
          <p>
            <strong>Prediction: class {result.label}</strong> — the majority of the {result.neighbors.length} closest training
            points vote {result.label === 1 ? "white" : "dark"}.
          </p>
        </div>
        <ol className="knn-neighbors">
          {result.neighbors.map((n, i) => (
            <li key={n.index}>
              <span className="mono-label">#{i + 1}</span> point {n.index} · distance {n.distance.toFixed(3)} · class {n.label}
            </li>
          ))}
        </ol>
        <div className="nn-buttons">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setQuery({ x: 0.05 + (Math.random() - 0.5) * 1.2, y: (Math.random() - 0.5) * 1.2 })}>
            <BarChart3 size={13} aria-hidden="true" /> Random query
          </button>
        </div>
        <p className="lab-explain">
          <strong>Try it:</strong> click anywhere on the plot to move the query. KNN has no training phase — it stores the
          examples and votes among the k nearest by Euclidean distance. Small k reacts to local noise; large k smooths the
          boundary. Colours: white = class 1, dark = class 0.
        </p>
      </div>
    </div>
  );
}
