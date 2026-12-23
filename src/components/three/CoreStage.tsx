"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode } from "react";
import type { CoreVisualizerProps } from "./CoreVisualizer";

const CoreVisualizer = dynamic(() => import("./CoreVisualizer"), {
  ssr: false,
  loading: () => (
    <div className="core-stage core-loading" role="status" aria-live="polite">
      <div className="core-loading-orb" />
      <span className="mono-label">Assembling THE CORE…</span>
    </div>
  ),
});

function StaticCore() {
  return (
    <div className="core-fallback" role="img" aria-label="THE CORE — static fallback illustration">
      <div className="core-fallback-ring ring-a" />
      <div className="core-fallback-ring ring-b" />
      <div className="core-fallback-orb">
        <span className="core-fallback-u">U</span>
      </div>
      <div className="core-fallback-glow" />
      <span className="core-fallback-caption">Static rendering · 3D unavailable</span>
    </div>
  );
}

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error) {
    if (process.env.NODE_ENV !== "production") console.warn("THE CORE scene fell back to static rendering:", error.message);
  }
  render() {
    if (this.state.failed) {
      return (
        <div className="core-stage">
          <StaticCore />
        </div>
      );
    }
    return this.props.children;
  }
}

export default function CoreStage(props: CoreVisualizerProps) {
  return (
    <SceneBoundary>
      <CoreVisualizer {...props} />
    </SceneBoundary>
  );
}
