"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Sparkles } from "lucide-react";
import {
  createNetwork,
  decisionGrid,
  evaluate,
  makeDataset,
  trainEpoch,
  type DatasetKind,
  type Network,
} from "@/lib/labs/neural";

const DATASETS: { id: DatasetKind; label: string; note: string }[] = [
  { id: "xor", label: "XOR", note: "Two opposite corners share each label — no single straight line can separate them, so hidden units are required." },
  { id: "circles", label: "Concentric circles", note: "An inner blob surrounded by a ring. The network must bend its boundary around the centre." },
  { id: "spiral", label: "Two spirals", note: "Interleaved arms — the hardest of the set; a small network will not reach perfect accuracy." },
  { id: "linear", label: "Linearly separable", note: "A straight boundary is enough here; the extra capacity is not needed." },
];

const MAX_EPOCHS = 1600;
const BATCH = 8;
const SIZE = 440;

export default function NeuralLab() {
  const [datasetKind, setDatasetKind] = useState<DatasetKind>("xor");
  const [hidden, setHidden] = useState(6);
  const [learningRate, setLearningRate] = useState(0.6);
  const [running, setRunning] = useState(false);
  const [resetKey, setResetKey] = useState(1);

  const data = useMemo(() => makeDataset(datasetKind, 160, 0.04, 42), [datasetKind]);
  const initialNet = useMemo(() => createNetwork(hidden, 7 + resetKey * 13 + hidden), [hidden, resetKey]);
  const [net, setNet] = useState<Network>(initialNet);
  const [epoch, setEpoch] = useState(0);
  const [history, setHistory] = useState<number[]>([]);

  const netRef = useRef<Network>(initialNet);
  const dataRef = useRef(data);
  const lrRef = useRef(learningRate);
  const epochRef = useRef(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Keep refs in sync with the latest props/state for the training loop.
  useEffect(() => {
    dataRef.current = data;
  }, [data]);
  useEffect(() => {
    lrRef.current = learningRate;
  }, [learningRate]);

  const applyReset = useCallback((nextNet: Network, nextData = data) => {
    netRef.current = nextNet;
    dataRef.current = nextData;
    epochRef.current = 0;
    setNet(nextNet);
    setEpoch(0);
    setHistory([]);
    setRunning(false);
  }, [data]);

  const changeDataset = (next: DatasetKind) => {
    const nextData = makeDataset(next, 160, 0.04, 42);
    setDatasetKind(next);
    applyReset(createNetwork(hidden, 7 + hidden), nextData);
  };
  const changeHidden = (next: number) => {
    const value = Math.max(2, Math.min(10, Math.round(next)));
    setHidden(value);
    applyReset(createNetwork(value, 7 + value));
  };
  const resetAll = () => {
    setResetKey((k) => k + 1);
    applyReset(createNetwork(hidden, 7 + resetKey * 13 + hidden));
  };

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      let current = netRef.current;
      let lastLoss = 0;
      const steps = epochRef.current >= 600 ? 4 : BATCH;
      for (let k = 0; k < steps; k++) {
        const res = trainEpoch(current, dataRef.current, lrRef.current);
        current = res.net;
        lastLoss = res.loss;
        epochRef.current += 1;
      }
      netRef.current = current;
      setNet(current);
      setEpoch(epochRef.current);
      setHistory((prev) => [...prev, lastLoss].slice(-120));
      if (epochRef.current >= MAX_EPOCHS) setRunning(false);
    }, 45);
    return () => window.clearInterval(id);
  }, [running]);

  // Paint the live decision surface + data points.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const res = 44;
    const grid = decisionGrid(net, res);
    const cell = SIZE / res;
    for (let gy = 0; gy < res; gy++) {
      for (let gx = 0; gx < res; gx++) {
        const v = grid[gy * res + gx];
        const y = 1 - ((gy + 0.5) / res) * 2;
        const x = ((gx + 0.5) / res) * 2 - 1;
        const cls = v >= 0.5 ? 1 : 0;
        const strength = Math.abs(v - 0.5) * 2;
        ctx.fillStyle =
          cls === 1
            ? `rgba(99, 102, 241, ${0.12 + strength * 0.42})`
            : `rgba(141, 232, 255, ${0.08 + strength * 0.28})`;
        // Canvas y grows downward; grid gy=0 is y=-1 (bottom), so mirror.
        ctx.fillRect(gx * cell, SIZE - (gy + 1) * cell, cell + 0.6, cell + 0.6);
        void x;
        void y;
      }
    }
    // Axes
    ctx.strokeStyle = "rgba(245,245,247,0.16)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(SIZE / 2, 0);
    ctx.lineTo(SIZE / 2, SIZE);
    ctx.moveTo(0, SIZE / 2);
    ctx.lineTo(SIZE, SIZE / 2);
    ctx.stroke();
    // Points
    for (const p of data) {
      const px = ((p.x + 1) / 2) * SIZE;
      const py = ((1 - p.y) / 2) * SIZE;
      ctx.beginPath();
      ctx.arc(px, py, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = p.label === 1 ? "#f5f5f7" : "#0b0c10";
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = p.label === 1 ? "#6366f1" : "#8de8ff";
      ctx.stroke();
    }
  }, [net, data]);

  const metrics = useMemo(() => evaluate(net, data), [net, data]);
  const meta = DATASETS.find((d) => d.id === datasetKind) ?? DATASETS[0];
  const lossMax = Math.max(0.25, ...history);

  return (
    <div className="lab-card">
      <div className="lab-card-head">
        <div>
          <p className="mono-label">AI lab · neural network playground</p>
          <h4>Train a real network on XOR right here</h4>
        </div>
        <span className="tag">
          <Sparkles size={12} aria-hidden="true" /> 2 → {hidden} tanh → 1
        </span>
      </div>

      <div className="nn-layout">
        <div className="nn-canvas-wrap">
          <canvas
            ref={canvasRef}
            width={SIZE}
            height={SIZE}
            className="nn-canvas"
            role="img"
            aria-label={`Decision surface after ${epoch} epochs. Accuracy ${(metrics.accuracy * 100).toFixed(1)} percent. White points are class 1, dark points are class 0.`}
          />
          <div className="nn-canvas-legend mono-label" aria-hidden="true">
            <span><i className="nn-dot nn-dot-light" /> class 1</span>
            <span><i className="nn-dot nn-dot-dark" /> class 0</span>
            <span><i className="nn-swatch nn-swatch-indigo" /> predicts 1</span>
            <span><i className="nn-swatch nn-swatch-cyan" /> predicts 0</span>
          </div>
        </div>

        <div className="nn-panel">
          <label className="lab-field">
            <span className="mono-label">Dataset</span>
            <select className="select" value={datasetKind} onChange={(e) => changeDataset(e.target.value as DatasetKind)}>
              {DATASETS.map((d) => (
                <option key={d.id} value={d.id}>{d.label}</option>
              ))}
            </select>
          </label>
          <label className="lab-slider-row">
            <span className="mono-label">Hidden units · {hidden}</span>
            <input type="range" min={2} max={10} step={1} value={hidden} onChange={(e) => changeHidden(Number(e.target.value))} aria-label="Hidden units" />
          </label>
          <label className="lab-slider-row">
            <span className="mono-label">Learning rate · {learningRate.toFixed(2)}</span>
            <input type="range" min={0.1} max={1.2} step={0.05} value={learningRate} onChange={(e) => setLearningRate(Number(e.target.value))} aria-label="Learning rate" />
          </label>

          <div className="nn-buttons">
            <button type="button" className="btn btn-accent btn-sm" onClick={() => setRunning((r) => !r)} disabled={epoch >= MAX_EPOCHS && !running}>
              {running ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              {running ? "Pause training" : epoch === 0 ? "Train" : epoch >= MAX_EPOCHS ? "Finished" : "Continue"}
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={resetAll}>
              <RotateCcw size={14} aria-hidden="true" /> Reset weights
            </button>
          </div>

          <div className="nn-metrics">
            <div className="os-metric">
              <span className="mono-label">Epoch</span>
              <strong>{epoch} / {MAX_EPOCHS}</strong>
            </div>
            <div className="os-metric">
              <span className="mono-label">Accuracy</span>
              <strong>{(metrics.accuracy * 100).toFixed(1)}%</strong>
            </div>
            <div className="os-metric">
              <span className="mono-label">BCE loss</span>
              <strong>{metrics.loss.toFixed(3)}</strong>
            </div>
          </div>

          <div className="nn-chart" aria-label="Loss history">
            <span className="mono-label">Loss history (last {Math.max(history.length, 1)} updates)</span>
            <svg viewBox="0 0 240 56" preserveAspectRatio="none" role="img" aria-label="Line chart of cross-entropy loss over training">
              <line x1="0" y1="55" x2="240" y2="55" className="nn-chart-axis" />
              {history.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#8de8ff"
                  strokeWidth="1.8"
                  points={history
                    .map((v, i) => `${(i / (history.length - 1)) * 240},${55 - Math.max(2, Math.min(53, (v / lossMax) * 53))}`)
                    .join(" ")}
                />
              )}
            </svg>
          </div>

          <p className="lab-explain">{meta.note}</p>
          <p className="lab-explain">
            <strong>What is real:</strong> every update is full-batch gradient descent on binary cross-entropy with tanh hidden
            units and a sigmoid output. Nothing is pre-rendered — the canvas is drawn from the live weights.
          </p>
        </div>
      </div>
    </div>
  );
}
