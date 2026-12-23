"use client";

import { useCallback, useMemo, useState } from "react";
import { Pause, Play, RotateCcw, Search, Shuffle, SkipBack, SkipForward } from "lucide-react";
import { binarySearchSteps, sortSteps, type SortAlgo } from "@/lib/labs/algorithms";
import { useStepPlayer } from "@/components/labs/useStepPlayer";

const SORT_OPTIONS: { id: SortAlgo; label: string; complexity: string; idea: string }[] = [
  { id: "bubble", label: "Bubble sort", complexity: "O(n²) average", idea: "Repeatedly swap adjacent out-of-order pairs; the largest value bubbles to the end each pass." },
  { id: "insertion", label: "Insertion sort", complexity: "O(n²) average · O(n) best", idea: "Grow a sorted prefix by shifting larger values right and inserting the next item." },
  { id: "selection", label: "Selection sort", complexity: "O(n²) always", idea: "Scan for the smallest remaining item and swap it into the next sorted position." },
  { id: "merge", label: "Merge sort", complexity: "O(n log n)", idea: "Split down to single items, then merge sorted halves — stable and predictable." },
  { id: "quick", label: "Quick sort", complexity: "O(n log n) average · O(n²) worst", idea: "Partition around a pivot (Lomuto scheme here) and recurse on both sides." },
];

const DEFAULT_ARRAY = [42, 17, 88, 25, 63, 9, 51, 34];
const SEARCH_ARRAY = [3, 7, 11, 15, 19, 23, 27, 31, 35, 39, 43, 47, 51, 55, 59];
const SEARCH_TARGETS = [23, 39, 59, 24, 50];

function freshArray(): number[] {
  const set = new Set<number>();
  while (set.size < 8) set.add(5 + Math.floor(Math.random() * 94));
  return [...set];
}

export default function SortingLab() {
  const [algo, setAlgo] = useState<SortAlgo>("bubble");
  const [array, setArray] = useState<number[]>(DEFAULT_ARRAY);
  const [speed, setSpeed] = useState(320);
  const steps = useMemo(() => sortSteps(array, algo), [array, algo]);
  const player = useStepPlayer(steps.length, speed);
  const step = steps[player.index];
  const meta = SORT_OPTIONS.find((o) => o.id === algo) ?? SORT_OPTIONS[0];
  const maxValue = Math.max(...array, 1);

  const chooseAlgo = (next: SortAlgo) => {
    setAlgo(next);
    player.reset(false);
  };
  const shuffle = () => {
    setArray(freshArray());
    player.reset(false);
  };
  const applyArray = (next: number[]) => {
    setArray(next);
    player.reset(false);
  };

  return (
    <div className="lab-stack">
      <div className="lab-card">
        <div className="lab-card-head">
          <div>
            <p className="mono-label">Algorithms · sorting</p>
            <h4>Watch every comparison and swap</h4>
          </div>
          <div className="lab-inline-controls">
            <label className="lab-field">
              <span className="sr-only">Sorting algorithm</span>
              <select className="select lab-select" value={algo} onChange={(e) => chooseAlgo(e.target.value as SortAlgo)}>
                {SORT_OPTIONS.map((o) => (
                  <option key={o.id} value={o.id}>{o.label}</option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="sort-bars" role="img" aria-label={`${meta.label} on [${array.join(", ")}]. Step ${player.index + 1} of ${steps.length}: ${step.note}`}>
          {step.array.map((value, i) => {
            const cls = [
              "sort-bar",
              step.swapping.includes(i) ? "is-swapping" : "",
              step.comparing.includes(i) ? "is-comparing" : "",
              step.pivot === i ? "is-pivot" : "",
              step.sorted.includes(i) ? "is-sorted" : "",
            ].join(" ");
            return (
              <div className="sort-bar-col" key={`${i}-${step.array.length}`}>
                <span className="sort-bar-value mono-label">{value}</span>
                <div className="sort-bar-track">
                  <div className={cls} style={{ height: `${Math.max(6, (value / maxValue) * 100)}%` }} />
                </div>
                <span className="sort-bar-index mono-label">{i}</span>
              </div>
            );
          })}
        </div>

        <div className="sort-legend" aria-hidden="true">
          <span><i className="lg-compare" /> comparing</span>
          <span><i className="lg-swap" /> swapping</span>
          <span><i className="lg-pivot" /> pivot</span>
          <span><i className="lg-sorted" /> sorted</span>
        </div>

        <div className="lab-playback">
          <div className="lab-playback-buttons">
            <button type="button" className="icon-btn" onClick={player.prev} disabled={player.index === 0} aria-label="Previous step">
              <SkipBack size={16} aria-hidden="true" />
            </button>
            <button type="button" className="btn btn-accent btn-sm" onClick={player.toggle}>
              {player.playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              {player.playing ? "Pause" : player.index >= steps.length - 1 ? "Replay" : "Play"}
            </button>
            <button type="button" className="icon-btn" onClick={player.next} disabled={player.index >= steps.length - 1} aria-label="Next step">
              <SkipForward size={16} aria-hidden="true" />
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => player.reset(false)}>
              <RotateCcw size={14} aria-hidden="true" /> Reset
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={shuffle}>
              <Shuffle size={14} aria-hidden="true" /> New array
            </button>
          </div>
          <label className="lab-speed">
            <span className="mono-label">Step delay {speed} ms</span>
            <input type="range" min={60} max={900} step={20} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} aria-label="Step delay in milliseconds" />
          </label>
        </div>

        <div className="lab-readout" aria-live="polite">
          <span className="lab-step-badge mono-label">Step {player.index + 1} / {steps.length}</span>
          <p>{step.note}</p>
        </div>

        <div className="lab-meta-row">
          <span className="tag">{meta.complexity}</span>
          <span className="tag">stable: {algo === "merge" || algo === "insertion" || algo === "bubble" ? "yes" : "no (in this form)"}</span>
          <button
            type="button"
            className="tag tag-btn"
            onClick={() => applyArray([...array].sort((a, b) => a - b))}
            title="Load the sorted array to watch the best / already-sorted case"
          >
            Load sorted input
          </button>
          <button type="button" className="tag tag-btn" onClick={() => applyArray([...array].sort((a, b) => b - a))}>
            Load reversed input
          </button>
        </div>
        <p className="lab-explain"><strong>How it works:</strong> {meta.idea} Each frame above is a real snapshot from the same algorithm running in your browser.</p>
      </div>

      <BinarySearchLab />
    </div>
  );
}

function BinarySearchLab() {
  const [target, setTarget] = useState(23);
  const result = useMemo(() => binarySearchSteps(SEARCH_ARRAY, target), [target]);
  const player = useStepPlayer(result.steps.length, 520);
  const step = result.steps[player.index];

  const chooseTarget = (next: number) => {
    setTarget(next);
    player.reset(false);
  };

  return (
    <div className="lab-card">
      <div className="lab-card-head">
        <div>
          <p className="mono-label">Algorithms · binary search</p>
          <h4>Halve the search space every step</h4>
        </div>
        <div className="lab-inline-controls">
          <label className="lab-field">
            <span className="mono-label">Target</span>
            <select className="select lab-select" value={target} onChange={(e) => chooseTarget(Number(e.target.value))}>
              {SEARCH_TARGETS.map((t) => (
                <option key={t} value={t}>{t}{SEARCH_ARRAY.includes(t) ? "" : " (not present)"}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="search-array" role="img" aria-label={`Binary search for ${target}. Step ${player.index + 1} of ${result.steps.length}: ${step.note}`}>
        {SEARCH_ARRAY.map((value, i) => {
          const activeWindow = step.mid === -1 ? false : i >= step.low && i <= step.high;
          const cls = [
            "search-cell",
            i === step.mid ? "is-mid" : "",
            step.found && i === step.mid ? "is-found" : "",
            !activeWindow && step.mid !== -1 ? "is-out" : "",
            step.mid === -1 ? "is-out" : "",
          ].join(" ");
          return (
            <div className={cls} key={value}>
              <span className="mono-label">{i}</span>
              <strong>{value}</strong>
              <small className="mono-label">
                {i === step.mid ? (step.found ? "found" : "mid") : i === step.low ? "low" : i === step.high ? "high" : "\u00a0"}
              </small>
            </div>
          );
        })}
      </div>

      <div className="lab-playback">
        <div className="lab-playback-buttons">
          <button type="button" className="icon-btn" onClick={player.prev} disabled={player.index === 0} aria-label="Previous binary search step">
            <SkipBack size={16} aria-hidden="true" />
          </button>
          <button type="button" className="btn btn-accent btn-sm" onClick={player.toggle}>
            {player.playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
            {player.playing ? "Pause" : player.index >= result.steps.length - 1 ? "Replay" : "Run search"}
          </button>
          <button type="button" className="icon-btn" onClick={player.next} disabled={player.index >= result.steps.length - 1} aria-label="Next binary search step">
            <SkipForward size={16} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className={`lab-result ${result.found ? "is-good" : "is-warn"}`} role="status">
        <Search size={15} aria-hidden="true" />
        <p>
          <strong>{result.found ? `Found ${target} at index ${result.index}` : `${target} is not in the array`}</strong>{" "}
          — {step.note}. Window: low = {step.low}, high = {step.high}{step.mid >= 0 ? `, mid = ${step.mid}` : ""}.
        </p>
      </div>
      <p className="lab-explain">
        <strong>Why it is fast:</strong> a sorted array of 15 items needs at most ⌊log₂ 15⌋ + 1 = 4 comparisons. The blocked-out
        cells are already eliminated — binary search never looks at them again. Complexity: O(log n) time, O(1) space.
      </p>
    </div>
  );
}
