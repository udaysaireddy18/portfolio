"use client";

import { useMemo, useState } from "react";
import { Network, Shuffle } from "lucide-react";
import { DEFAULT_KEYS, RING_NODES, buildRing, movedKeys, ringHashToPercent } from "@/lib/labs/distributed";

const NODE_COLORS = ["#6366f1", "#8de8ff", "#f0b35a", "#a78bfa", "#34d399", "#f472b6"];

export default function DistributedLab() {
  const [nodeCount, setNodeCount] = useState(4);
  const [virtualNodes, setVirtualNodes] = useState(8);

  const nodes = RING_NODES.slice(0, nodeCount);
  const current = useMemo(() => buildRing(nodes, virtualNodes), [nodes, virtualNodes]);
  const previous = useMemo(
    () => (nodeCount > 2 ? buildRing(RING_NODES.slice(0, nodeCount - 1), virtualNodes) : null),
    [nodeCount, virtualNodes],
  );
  const joined = previous ? movedKeys(previous, current) : [];
  const joinedNames = new Set(joined.map((m) => m.key));

  const colorOf = (node: string) => NODE_COLORS[RING_NODES.indexOf(node) % NODE_COLORS.length];

  return (
    <div className="lab-card">
      <div className="lab-card-head">
        <div>
          <p className="mono-label">Distributed systems · consistent hashing</p>
          <h4>Adding a node without reshuffling everything</h4>
        </div>
        <span className="tag">
          <Network size={12} aria-hidden="true" /> {DEFAULT_KEYS.length} sample keys
        </span>
      </div>

      <div className="hash-layout">
        <div className="hash-ring-wrap">
          <svg className="hash-ring" viewBox="0 0 360 360" role="img" aria-label={`Consistent hashing ring with ${virtualNodes * nodeCount} virtual nodes across ${nodeCount} physical nodes`}>
            <circle cx="180" cy="180" r="140" className="hash-ring-track" />
            <circle cx="180" cy="180" r="104" className="hash-ring-inner" />
            {current.ring.map((entry, i) => {
              const angle = (ringHashToPercent(entry.hash) / 100) * Math.PI * 2 - Math.PI / 2;
              const x = 180 + Math.cos(angle) * 140;
              const y = 180 + Math.sin(angle) * 140;
              return <circle key={`${entry.node}-${entry.virtual}-${i}`} cx={x} cy={y} r={3.2} fill={colorOf(entry.node)} className="hash-vnode" />;
            })}
            {nodes.map((node, i) => {
              const angle = (i / nodes.length) * Math.PI * 2 - Math.PI / 2;
              const x = 180 + Math.cos(angle) * 104;
              const y = 180 + Math.sin(angle) * 104;
              return (
                <g key={node} className="hash-label">
                  <rect x={x - 27} y={y - 12} width="54" height="24" rx="12" fill={colorOf(node)} />
                  <text x={x} y={y + 4} textAnchor="middle">{node}</text>
                </g>
              );
            })}
            <text x="180" y="172" textAnchor="middle" className="hash-center-title">{nodeCount} nodes</text>
            <text x="180" y="192" textAnchor="middle" className="hash-center-sub">{virtualNodes * nodeCount} virtual points</text>
          </svg>
          <p className="lab-explain hash-ring-note">
            Each physical node owns several virtual points (small dots). A key belongs to the first point clockwise from its
            hash. Removing or adding one node only moves the arcs that node owned.
          </p>
        </div>

        <div className="hash-controls">
          <label className="lab-slider-row">
            <span className="mono-label">Physical nodes · {nodeCount} (adds node-{nodeCount} to the previous ring)</span>
            <input type="range" min={2} max={6} step={1} value={nodeCount} onChange={(e) => setNodeCount(Number(e.target.value))} aria-label="Number of physical nodes" />
          </label>
          <label className="lab-slider-row">
            <span className="mono-label">Virtual nodes per machine · {virtualNodes}</span>
            <input type="range" min={1} max={16} step={1} value={virtualNodes} onChange={(e) => setVirtualNodes(Number(e.target.value))} aria-label="Virtual nodes per machine" />
          </label>

          <div className="hash-stats">
            <div className="os-metric">
              <span className="mono-label">Keys moved on join</span>
              <strong>{joined.length} / {DEFAULT_KEYS.length}</strong>
            </div>
            <div className="os-metric">
              <span className="mono-label">Moved to</span>
              <strong>{joined.length ? `node-${nodeCount}` : "—"}</strong>
            </div>
          </div>

          <div className="hash-counts" aria-label="Keys owned per node">
            {nodes.map((node) => (
              <div className="hash-count-row" key={node}>
                <span className="hash-swatch" style={{ background: colorOf(node) }} aria-hidden="true" />
                <span className="mono-label">{node}</span>
                <div className="hash-count-bar">
                  <span style={{ width: `${(current.counts[node] / DEFAULT_KEYS.length) * 100}%`, background: colorOf(node) }} />
                </div>
                <strong>{current.counts[node]}</strong>
              </div>
            ))}
          </div>

          <div className="hash-keys" aria-label="Key assignments">
            {DEFAULT_KEYS.map((key) => (
              <span
                key={key}
                className={`hash-key ${joinedNames.has(key) ? "is-moved" : ""}`}
                style={{ borderColor: colorOf(current.assignment[key]) }}
                title={`${key} → ${current.assignment[key]}${joinedNames.has(key) ? ` (moved from ${previous?.assignment[key]})` : ""}`}
              >
                <i style={{ background: colorOf(current.assignment[key]) }} aria-hidden="true" />
                {key.replace("key-", "")}
              </span>
            ))}
          </div>

          <p className="lab-explain">
            <Shuffle size={13} aria-hidden="true" /> Increasing virtual nodes smooths the distribution: with few virtual points
            one machine can accidentally own a huge slice of the ring. Hover a key to see its owner (and where it moved from).
            Changing the node count compares against the ring with one fewer node, so “keys moved” always shows the real remapping cost of that join.
          </p>
        </div>
      </div>
    </div>
  );
}
