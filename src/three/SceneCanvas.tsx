import type { ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useDeviceProfile, type DeviceProfile } from "../hooks/useDeviceProfile";
import { useInView } from "../hooks/useInView";
import "./scene-canvas.css";

interface SceneCanvasProps {
  children: ReactNode;
  profile?: DeviceProfile;
  accent?: string;
  label?: string;
  className?: string;
  camera?: { position?: [number, number, number]; fov?: number };
  /** Lets the camera answer pointer movement inside the canvas. */
  pointer?: boolean;
}

function PointerRig({ strength = 0.4 }: { strength?: number }) {
  useFrame(({ camera, pointer }, delta) => {
    camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.x * strength, 3, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, pointer.y * strength * 0.62, 3, delta);
    camera.lookAt(0, 0, 0);
  });
  return null;
}

function StaticSceneFallback({
  accent,
  label,
  className,
}: {
  accent: string;
  label: string;
  className: string;
}) {
  return (
    <div className={`static-scene ${className}`.trim()} style={{ ["--scene-accent" as string]: accent }}>
      <span className="static-scene__core" />
      <span className="static-scene__ring static-scene__ring--one" />
      <span className="static-scene__ring static-scene__ring--two" />
      <span className="static-scene__ring static-scene__ring--three" />
      <span className="static-scene__dot static-scene__dot--one" />
      <span className="static-scene__dot static-scene__dot--two" />
      <p className="static-scene__label mono">{label} · static render</p>
    </div>
  );
}

/** Shared WebGL shell with adaptive DPR, viewport pausing and a static fallback. */
export function SceneCanvas({
  children,
  profile: suppliedProfile,
  accent = "#9b6cff",
  label = "3D SCENE",
  className = "",
  camera,
  pointer = false,
}: SceneCanvasProps) {
  const detectedProfile = useDeviceProfile();
  const profile = suppliedProfile ?? detectedProfile;
  const { ref: containerRef, inView } = useInView<HTMLDivElement>("180px");
  const target = camera?.position ?? [0, 0, 7];

  if (!profile.enable3D) {
    return <StaticSceneFallback accent={accent} label={label} className={className} />;
  }

  return (
    <div className={`scene-canvas ${className}`.trim()} ref={containerRef}>
      <Canvas
        frameloop={inView ? "always" : "never"}
        dpr={profile.dpr}
        camera={{
          position: target,
          fov: camera?.fov ?? 42,
          near: 0.1,
          far: 100,
        }}
        gl={{
          antialias: profile.tier !== "low",
          alpha: true,
          powerPreference: "high-performance",
          stencil: false,
        }}
      >
        <fog attach="fog" args={["#080a14", 9, 22]} />
        <ambientLight intensity={0.65} />
        <directionalLight position={[4, 6, 5]} intensity={1.6} color="#d8c2ff" />
        <pointLight position={[-4, -2, 4]} intensity={26} distance={16} color={accent} />
        <pointLight position={[4, 2, -2]} intensity={18} distance={14} color="#8ef4ff" />
        {pointer ? <PointerRig strength={0.38} /> : null}
        {children}
      </Canvas>
      <span className="scene-canvas__vignette" aria-hidden="true" />
    </div>
  );
}
