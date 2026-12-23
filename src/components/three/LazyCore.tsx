"use client";

import { useEffect, useRef, useState } from "react";
import CoreStage from "@/components/three/CoreStage";
import type { CoreVisualizerProps } from "@/components/three/CoreVisualizer";

/** Only mounts the WebGL scene when it scrolls near the viewport. */
export default function LazyCore(props: CoreVisualizerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setShow(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShow(true);
          io.disconnect();
        }
      },
      { rootMargin: "240px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`lazy-core ${props.className ?? ""}`}>
      {show ? (
        <CoreStage {...props} />
      ) : (
        <div className="core-fallback" aria-hidden="true">
          <div className="core-fallback-ring ring-a" />
          <div className="core-fallback-ring ring-b" />
          <div className="core-fallback-orb">
            <span className="core-fallback-u">U</span>
          </div>
        </div>
      )}
    </div>
  );
}
