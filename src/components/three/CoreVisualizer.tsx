"use client";

import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { useApp } from "@/components/providers/AppProviders";
import { dimensions } from "@/config/portfolio";
import type { DimensionId } from "@/types/content";
import { isWebGLAvailable, qualityConfig } from "@/lib/quality";
import { sampleShell, sampleUMonogram } from "@/lib/graphics/monogram";
import {
  coreFragmentShader,
  coreVertexShader,
  particleFragmentShader,
  particleVertexShader,
} from "@/shaders/core";

export type CoreVariant = "core" | DimensionId;

export interface CoreVisualizerProps {
  variant?: CoreVariant;
  showNodes?: boolean;
  showRings?: boolean;
  showParticles?: boolean;
  activeDimension?: DimensionId | null;
  onHoverDimension?: (id: DimensionId | null) => void;
  onSelectDimension?: (id: DimensionId) => void;
  className?: string;
  label?: string;
  interactive?: boolean;
}

const NODE_COLORS: Record<DimensionId, string> = {
  identity: "#d7dce5",
  engineering: "#8de8ff",
  innovation: "#818cf8",
  perspective: "#f5f5f7",
  intelligence: "#a78bfa",
};

const VARIANT_COLORS: Record<CoreVariant, { a: string; b: string; c: string; amp: number }> = {
  core: { a: "#12141b", b: "#c8ced9", c: "#6366f1", amp: 0.22 },
  identity: { a: "#1b1e26", b: "#e4e8f0", c: "#8de8ff", amp: 0.12 },
  engineering: { a: "#0e141b", b: "#8de8ff", c: "#6366f1", amp: 0.05 },
  innovation: { a: "#10101c", b: "#9aa4ff", c: "#8de8ff", amp: 0.18 },
  perspective: { a: "#0a0c11", b: "#d7dce5", c: "#6366f1", amp: 0.0 },
  intelligence: { a: "#0f1020", b: "#818cf8", c: "#8de8ff", amp: 0.1 },
};

function usePointGeometry(positions: Float32Array) {
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return g;
  }, [positions]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
}

function LineGeometry({ points, color, opacity = 0.35 }: { points: number[]; color: string; opacity?: number }) {
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(points), 3));
    return g;
  }, [points]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <lineSegments geometry={geometry}>
      <lineBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} blending={THREE.AdditiveBlending} />
    </lineSegments>
  );
}

/* ─────────────────────────── Chrome surface ─────────────────────────── */

function ChromeMaterial({ variant, ampOverride }: { variant: CoreVariant; ampOverride?: number }) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const palette = VARIANT_COLORS[variant];
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAmp: { value: ampOverride ?? palette.amp },
      uColorA: { value: new THREE.Color(palette.a) },
      uColorB: { value: new THREE.Color(palette.b) },
      uColorC: { value: new THREE.Color(palette.c) },
    }),
    [palette, ampOverride],
  );
  useFrame((_, delta) => {
    if (material.current) material.current.uniforms.uTime.value += Math.min(delta, 0.05);
  });
  return (
    <shaderMaterial
      ref={material}
      vertexShader={coreVertexShader}
      fragmentShader={coreFragmentShader}
      uniforms={uniforms}
      transparent
      depthWrite
    />
  );
}

/* ─────────────────────────── dimension forms ─────────────────────────── */

function IdentityCloud({ qualityFactor }: { qualityFactor: number }) {
  const count = Math.max(500, Math.floor(1900 * qualityFactor));
  const positions = useMemo(() => sampleUMonogram(count), [count]);
  const geometry = usePointGeometry(positions);
  const material = useRef<THREE.ShaderMaterial>(null);
  const seeds = useMemo(() => {
    const arr = new Float32Array(count);
    for (let i = 0; i < count; i++) arr[i] = ((i * 37) % 97) / 97;
    return arr;
  }, [count]);
  useEffect(() => {
    geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
  }, [geometry, seeds]);
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uColor: { value: new THREE.Color("#b9c2d0") } }),
    [],
  );
  useFrame((_, delta) => {
    if (material.current) material.current.uniforms.uTime.value += Math.min(delta, 0.05);
  });
  return (
    <points geometry={geometry} scale={1.25}>
      <shaderMaterial
        ref={material}
        vertexShader={particleVertexShader}
        fragmentShader={particleFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function EngineeringForm({ qualityFactor }: { qualityFactor: number }) {
  const outer = qualityFactor > 0.6 ? 1 : 0;
  return (
    <group>
      <mesh rotation={[0.3, 0.2, 0]}>
        <icosahedronGeometry args={[1.42, outer]} />
        <meshBasicMaterial color="#8de8ff" wireframe transparent opacity={0.5} />
      </mesh>
      <mesh rotation={[0.8, 0.5, 0.2]}>
        <octahedronGeometry args={[1.12, 0]} />
        <meshBasicMaterial color="#6366f1" wireframe transparent opacity={0.75} />
      </mesh>
      <mesh rotation={[0.2, 0.9, 0.4]}>
        <dodecahedronGeometry args={[1.72, 0]} />
        <meshBasicMaterial color="#d7dce5" wireframe transparent opacity={0.2} />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[0.48, 1]} />
        <ChromeMaterial variant="engineering" ampOverride={0.04} />
      </mesh>
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 1.42, Math.sin(a * 2) * 0.3, Math.sin(a) * 1.42]}>
            <boxGeometry args={[0.08, 0.08, 0.08]} />
            <meshBasicMaterial color="#8de8ff" />
          </mesh>
        );
      })}
    </group>
  );
}

function InnovationForm({ qualityFactor }: { qualityFactor: number }) {
  const nodes: number[] = [];
  const lines: number[] = [];
  const rand = (i: number, m: number) => ((Math.sin(i * 127.1 + m * 311.7) * 43758.5453) % 1 + 1) % 1;
  const n = qualityFactor > 0.6 ? 16 : 10;
  for (let i = 0; i < n; i++) {
    const theta = rand(i, 1) * Math.PI * 2;
    const phi = Math.acos(2 * rand(i, 2) - 1);
    const r = 1.45 + rand(i, 3) * 0.75;
    const x = r * Math.sin(phi) * Math.cos(theta);
    const y = r * Math.cos(phi) * 0.8;
    const z = r * Math.sin(phi) * Math.sin(theta);
    nodes.push(x, y, z);
    lines.push(0, 0, 0, x, y, z);
    if (i > 0) {
      const j = i - 1;
      lines.push(x, y, z, nodes[j * 3], nodes[j * 3 + 1], nodes[j * 3 + 2]);
    }
  }
  lines.push(nodes[(n - 1) * 3], nodes[(n - 1) * 3 + 1], nodes[(n - 1) * 3 + 2], nodes[0], nodes[1], nodes[2]);
  return (
    <group>
      <mesh rotation={[0.25, 0.2, 0]}>
        <torusKnotGeometry args={[0.92, 0.26, 150, 20]} />
        <ChromeMaterial variant="innovation" />
      </mesh>
      <LineGeometry points={lines} color="#8de8ff" opacity={0.26} />
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[new Float32Array(nodes), 3]} />
        </bufferGeometry>
        <pointsMaterial color="#c7d2fe" size={0.085} sizeAttenuation transparent opacity={0.95} depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
    </group>
  );
}

function PerspectiveForm({ transmission }: { transmission: boolean }) {
  const lensMaterial = transmission ? (
    <meshPhysicalMaterial
      color="#0c1018"
      roughness={0.06}
      metalness={0.1}
      transmission={0.72}
      thickness={1.4}
      ior={1.48}
      transparent
      opacity={0.95}
      clearcoat={1}
    />
  ) : (
    <meshStandardMaterial color="#0b1220" roughness={0.08} metalness={0.65} emissive="#1e1b4b" emissiveIntensity={0.6} />
  );
  return (
    <group>
      {[
        [1.62, 0.055, 0],
        [1.32, 0.03, 0.14],
        [1.04, 0.022, -0.1],
        [0.78, 0.016, 0.08],
      ].map(([radius, tube, z], i) => (
        <mesh key={i} position={[0, 0, z]}>
          <torusGeometry args={[radius, tube, 14, 120]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? "#d7dce5" : "#3a3f4d"}
            metalness={1}
            roughness={i === 0 ? 0.16 : 0.28}
          />
        </mesh>
      ))}
      <mesh>
        <sphereGeometry args={[0.68, 48, 32]} />
        {lensMaterial}
      </mesh>
      <mesh position={[0, 0, 0.34]}>
        <ringGeometry args={[0.32, 0.46, 6]} />
        <meshBasicMaterial color="#8de8ff" transparent opacity={0.55} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0, 0.38]}>
        <ringGeometry args={[0.14, 0.22, 32]} />
        <meshBasicMaterial color="#6366f1" transparent opacity={0.85} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function IntelligenceForm({ qualityFactor }: { qualityFactor: number }) {
  const layers = qualityFactor > 0.6 ? [4, 6, 6, 3] : [3, 4, 4, 2];
  const nodes: { x: number; y: number; z: number; layer: number }[] = [];
  layers.forEach((count, li) => {
    const x = -1.25 + (li / (layers.length - 1)) * 2.5;
    for (let ni = 0; ni < count; ni++) {
      const y = (ni - (count - 1) / 2) * (layers.length > 3 ? 0.46 : 0.56);
      nodes.push({ x, y, z: (ni % 2 === 0 ? 1 : -1) * 0.28, layer: li });
    }
  });
  const lines: number[] = [];
  for (let li = 0; li < layers.length - 1; li++) {
    const a = nodes.filter((n) => n.layer === li);
    const b = nodes.filter((n) => n.layer === li + 1);
    a.forEach((na) => b.forEach((nb) => lines.push(na.x, na.y, na.z, nb.x, nb.y, nb.z)));
  }
  const pointsRef = useRef<THREE.Points>(null);
  useFrame(({ clock }) => {
    if (pointsRef.current) {
      const m = pointsRef.current.material as THREE.PointsMaterial;
      m.size = 0.13 + Math.sin(clock.elapsedTime * 2.2) * 0.025;
    }
  });
  const positions = useMemo(() => {
    const arr = new Float32Array(nodes.length * 3);
    nodes.forEach((n, i) => {
      arr[i * 3] = n.x;
      arr[i * 3 + 1] = n.y;
      arr[i * 3 + 2] = n.z;
    });
    return arr;
  }, [nodes]);
  return (
    <group>
      <LineGeometry points={lines} color="#6366f1" opacity={0.18} />
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#a5b4fc"
          size={0.13}
          sizeAttenuation
          transparent
          opacity={0.95}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
      <mesh>
        <icosahedronGeometry args={[0.34, 1]} />
        <ChromeMaterial variant="intelligence" ampOverride={0.08} />
      </mesh>
    </group>
  );
}

function CoreForm({ variant, qualityFactor, transmission }: { variant: CoreVariant; qualityFactor: number; transmission: boolean }) {
  const detail = qualityFactor > 0.6 ? 4 : qualityFactor > 0.4 ? 3 : 2;
  switch (variant) {
    case "identity":
      return <IdentityCloud qualityFactor={qualityFactor} />;
    case "engineering":
      return <EngineeringForm qualityFactor={qualityFactor} />;
    case "innovation":
      return <InnovationForm qualityFactor={qualityFactor} />;
    case "perspective":
      return <PerspectiveForm transmission={transmission} />;
    case "intelligence":
      return <IntelligenceForm qualityFactor={qualityFactor} />;
    default:
      return (
        <group>
          <mesh>
            <icosahedronGeometry args={[1.12, detail]} />
            <ChromeMaterial variant="core" ampOverride={0.24} />
          </mesh>
          <mesh scale={1.12}>
            <icosahedronGeometry args={[1.12, 1]} />
            <meshBasicMaterial color="#8de8ff" wireframe transparent opacity={0.12} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.46, 32, 24]} />
            <meshBasicMaterial color="#6366f1" transparent opacity={0.65} />
          </mesh>
        </group>
      );
  }
}

/* ─────────────────────────── atmosphere ─────────────────────────── */

function ParticleField({ count, radius, seed = 7 }: { count: number; radius: number; seed?: number }) {
  const positions = useMemo(() => sampleShell(count, radius * 0.72, radius * 1.45, seed), [count, radius, seed]);
  const geometry = usePointGeometry(positions);
  const material = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uColor: { value: new THREE.Color("#b6c2d6") } }), []);
  useFrame((_, delta) => {
    if (material.current) material.current.uniforms.uTime.value += Math.min(delta, 0.05);
  });
  return (
    <points geometry={geometry}>
      <shaderMaterial
        ref={material}
        vertexShader={particleVertexShader}
        fragmentShader={particleFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function OrbitRings({ activeDimension }: { activeDimension?: DimensionId | null }) {
  const group = useRef<THREE.Group>(null);
  const groupB = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    const d = Math.min(delta, 0.05);
    if (group.current) group.current.rotation.z += d * 0.09;
    if (groupB.current) {
      groupB.current.rotation.z -= d * 0.06;
      groupB.current.rotation.x += d * 0.03;
    }
  });
  return (
    <>
      <group ref={group} rotation={[Math.PI / 2.35, 0.25, 0]}>
        <mesh>
          <torusGeometry args={[2.35, 0.006, 8, 180]} />
          <meshBasicMaterial color="#8de8ff" transparent opacity={0.38} />
        </mesh>
        <mesh position={[2.35, 0, 0]}>
          <sphereGeometry args={[0.035, 12, 12]} />
          <meshBasicMaterial color={activeDimension ? NODE_COLORS[activeDimension] : "#f5f5f7"} />
        </mesh>
      </group>
      <group ref={groupB} rotation={[Math.PI / 1.72, -0.35, 0.4]}>
        <mesh>
          <torusGeometry args={[2.78, 0.004, 8, 200]} />
          <meshBasicMaterial color="#f5f5f7" transparent opacity={0.16} />
        </mesh>
        <mesh position={[-2.78, 0, 0]}>
          <sphereGeometry args={[0.025, 10, 10]} />
          <meshBasicMaterial color="#969ba5" transparent opacity={0.75} />
        </mesh>
      </group>
    </>
  );
}

/* ─────────────────────────── orbiting dimension nodes ─────────────────────────── */

function DimensionNode({
  id,
  position,
  color,
  active,
  onHover,
  onSelect,
}: {
  id: DimensionId;
  position: [number, number, number];
  color: string;
  active: boolean;
  onHover?: (id: DimensionId | null) => void;
  onSelect?: (id: DimensionId) => void;
}) {
  const mesh = useRef<THREE.Mesh>(null);
  const halo = useRef<THREE.Mesh>(null);
  useFrame(({ clock }, delta) => {
    const d = Math.min(delta, 0.05);
    const target = active ? 1.55 : 1;
    if (mesh.current) {
      mesh.current.scale.lerp(new THREE.Vector3(target, target, target), Math.min(1, d * 6));
      mesh.current.position.y = Math.sin(clock.elapsedTime * 0.9 + position[0] * 2) * 0.07;
    }
    if (halo.current) {
      const s = active ? 1.9 + Math.sin(clock.elapsedTime * 3) * 0.15 : 1.5;
      halo.current.scale.lerp(new THREE.Vector3(s, s, s), Math.min(1, d * 5));
      halo.current.position.y = mesh.current?.position.y ?? 0;
    }
  });
  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect?.(id);
  };
  return (
    <group position={[position[0], 0, position[2]]}>
      <mesh
        ref={mesh}
        position={[0, position[1], 0]}
        onClick={handleClick}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover?.(id);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          onHover?.(null);
          document.body.style.cursor = "";
        }}
      >
        <sphereGeometry args={[0.075, 20, 20]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      <mesh ref={halo} position={[0, position[1], 0]}>
        <sphereGeometry args={[0.11, 16, 16]} />
        <meshBasicMaterial color={color} transparent opacity={active ? 0.28 : 0.12} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh position={[0, position[1], 0]}>
        <sphereGeometry args={[0.24, 10, 10]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

/* ─────────────────────────── rig (drag + parallax) ─────────────────────────── */

function CoreRig(props: CoreVisualizerProps & { qualityFactor: number; transmission: boolean }) {
  const {
    variant = "core",
    showNodes = false,
    showRings = true,
    showParticles = true,
    activeDimension,
    onHoverDimension,
    onSelectDimension,
    interactive = true,
    qualityFactor,
    transmission,
  } = props;

  const rig = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const drag = useRef({ active: false, x: 0, y: 0, targetX: 0.12, targetY: 0.2, moved: false, startX: 0, startY: 0 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const d = drag.current;
      if (!d.active) return;
      const dx = e.clientX - d.x;
      const dy = e.clientY - d.y;
      d.x = e.clientX;
      d.y = e.clientY;
      d.targetY += dx * 0.006;
      d.targetX = Math.max(-0.85, Math.min(0.85, d.targetX + dy * 0.004));
      if (Math.hypot(e.clientX - d.startX, e.clientY - d.startY) > 5) d.moved = true;
    };
    const onUp = () => {
      drag.current.active = false;
      window.setTimeout(() => {
        drag.current.moved = false;
      }, 60);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, []);

  useFrame((state, delta) => {
    const d = Math.min(delta, 0.05);
    const dr = drag.current;
    if (!dr.active && interactive) dr.targetY += d * 0.11;
    if (rig.current) {
      const px = interactive ? state.pointer.x : 0;
      const py = interactive ? state.pointer.y : 0;
      rig.current.rotation.x = THREE.MathUtils.lerp(rig.current.rotation.x, dr.targetX + py * 0.12, 0.055);
      rig.current.rotation.y = THREE.MathUtils.lerp(rig.current.rotation.y, dr.targetY + px * 0.26, 0.055);
    }
    if (spin.current) {
      spin.current.rotation.y += d * (variant === "perspective" ? 0.12 : 0.18);
      spin.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.35) * 0.08;
    }
  });

  const onPointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (!interactive) return;
    const d = drag.current;
    d.active = true;
    d.x = e.clientX;
    d.y = e.clientY;
    d.startX = e.clientX;
    d.startY = e.clientY;
    d.moved = false;
  };

  const nodePositions: [number, number, number][] = [0, 1, 2, 3, 4].map((i) => {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    return [Math.cos(a) * 2.35, Math.sin(i * 2.3) * 0.32, Math.sin(a) * 2.35];
  });

  return (
    <group
      ref={rig}
      onPointerDown={onPointerDown}
      onDoubleClick={() => {
        drag.current.targetX = 0.12;
        drag.current.targetY = 0.2;
      }}
    >
      <group ref={spin}>
        <CoreForm variant={variant} qualityFactor={qualityFactor} transmission={transmission} />
      </group>
      {showRings && <OrbitRings activeDimension={activeDimension} />}
      {showNodes &&
        dimensions.map((dim, i) => (
          <DimensionNode
            key={dim.id}
            id={dim.id}
            position={nodePositions[i]}
            color={NODE_COLORS[dim.id]}
            active={activeDimension === dim.id}
            onHover={onHoverDimension}
            onSelect={onSelectDimension}
          />
        ))}
    </group>
  );
}

function SceneContents(props: CoreVisualizerProps) {
  const { quality } = useApp();
  const cfg = qualityConfig(quality);
  const factor = quality === "ultra" ? 1 : quality === "high" ? 0.75 : quality === "medium" ? 0.5 : 0.3;
  const variant = props.variant ?? "core";
  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 5, 6]} intensity={2.4} color="#f5f5f7" />
      <pointLight position={[-4, -2, 3]} intensity={28} color="#6366f1" distance={14} />
      <pointLight position={[4, 2, -3]} intensity={22} color="#8de8ff" distance={14} />
      <Environment resolution={quality === "ultra" ? 256 : quality === "medium" ? 64 : 128} frames={1}>
        <color attach="background" args={["#050505"]} />
        <Lightformer form="rect" intensity={5} color="#ffffff" position={[0, 5, -4]} scale={[10, 2, 1]} rotation={[Math.PI / 2, 0, 0]} />
        <Lightformer form="rect" intensity={3} color="#8de8ff" position={[-6, 1, 2]} scale={[2, 8, 1]} rotation={[0, Math.PI / 2, 0]} />
        <Lightformer form="rect" intensity={3.5} color="#6366f1" position={[6, -1, 1]} scale={[2, 8, 1]} rotation={[0, -Math.PI / 2, 0]} />
        <Lightformer form="ring" intensity={2.4} color="#d7dce5" position={[0, 0, 8]} scale={5} />
        <Lightformer form="rect" intensity={1.2} color="#ffffff" position={[0, -5, 2]} scale={[8, 2, 1]} rotation={[-Math.PI / 2, 0, 0]} />
      </Environment>
      <CoreRig {...props} variant={variant} qualityFactor={factor} transmission={cfg.transmission} />
      {props.showParticles !== false && (
        <ParticleField count={Math.floor(340 * factor) + 90} radius={2.9} seed={variant === "intelligence" ? 17 : 7} />
      )}
    </>
  );
}

/* ─────────────────────────── CSS fallback ─────────────────────────── */

export function CoreFallback({ label = "THE CORE" }: { label?: string }) {
  return (
    <div className="core-fallback" role="img" aria-label={`${label} — static fallback illustration`}>
      <div className="core-fallback-ring ring-a" />
      <div className="core-fallback-ring ring-b" />
      <div className="core-fallback-orb">
        <span className="core-fallback-u">U</span>
      </div>
      <div className="core-fallback-glow" />
      <span className="core-fallback-caption">Static rendering · WebGL/Lite mode</span>
    </div>
  );
}

/* ─────────────────────────── exported canvas wrapper ─────────────────────────── */

export default function CoreVisualizer(props: CoreVisualizerProps) {
  const { variant = "core", className = "", label = "THE CORE — interactive sculpture" } = props;
  const { quality, hydrated } = useApp();
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [webgl, setWebgl] = useState<boolean | null>(null);

  useEffect(() => {
    setWebgl(isWebGLAvailable());
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  const cfg = qualityConfig(quality);
  const canRender = hydrated && webgl !== false && cfg.webgl && webgl !== null;

  return (
    <div
      ref={containerRef}
      className={`core-stage ${className}`}
      data-variant={variant}
      role="img"
      aria-label={label}
    >
      {canRender ? (
        <Canvas
          className="core-canvas"
          dpr={[1, cfg.dpr]}
          camera={{ position: [0, 0.15, 6.2], fov: 38, near: 0.1, far: 60 }}
          gl={{ antialias: cfg.antialias, alpha: true, powerPreference: "high-performance" }}
          frameloop={inView && tabVisible && hydrated ? "always" : "never"}
          style={{ touchAction: "pan-y" }}
          fallback={<CoreFallback label={label} />}
        >
          <SceneContents {...props} />
        </Canvas>
      ) : (
        <CoreFallback label={label} />
      )}
      <div className="core-vignette" aria-hidden="true" />
    </div>
  );
}

export function CoreLoading({ label = "THE CORE" }: { label?: string }) {
  return (
    <div className="core-stage core-loading" role="status" aria-live="polite">
      <div className="core-loading-orb" />
      <span className="mono-label">Assembling {label}…</span>
    </div>
  );
}

export type { ReactNode };
