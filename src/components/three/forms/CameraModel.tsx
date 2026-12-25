"use client";
import { RoundedBox } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { core, emitCore } from "@/stores/core";
import { rng } from "@/lib/utils";
import { useForm } from "./useForm";

/** Fine grain for the leatherette, generated rather than downloaded. */
function grain() {
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!, r = rng(4);
  g.fillStyle = "#808080"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5200; i++) { const v = 90 + r() * 90; g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.arc(r() * 256, r() * 256, 0.8 + r() * 1.8, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2); return t;
}
export default function CameraModel() {
  const blades = useRef<THREE.Group>(null!), lens = useRef<THREE.Group>(null!), dial = useRef<THREE.Mesh>(null!);
  const m = useMemo(() => {
    const bump = grain();
    return {
      bump, leather: new THREE.MeshStandardMaterial({ color: "#15161a", roughness: 0.78, metalness: 0.1, bumpMap: bump, bumpScale: 2.2 }),
      black: new THREE.MeshStandardMaterial({ color: "#1b1d22", roughness: 0.38, metalness: 0.85 }), silver: new THREE.MeshStandardMaterial({ color: "#c4c9d2", roughness: 0.26, metalness: 1 }),
      blade: new THREE.MeshStandardMaterial({ color: "#2b2e35", roughness: 0.42, metalness: 0.9, side: THREE.DoubleSide }),
      glass: new THREE.MeshPhysicalMaterial({ color: "#0a0b12", roughness: 0.02, metalness: 0.1, transparent: true, opacity: 0.38, iridescence: 1, iridescenceIOR: 1.7, iridescenceThicknessMinimum: 180, iridescenceThicknessMaximum: 420, envMapIntensity: 2.2, clearcoat: 1 }),
      hole: new THREE.MeshBasicMaterial({ color: "#020203" }),
    };
  }, []);
  const blade = useMemo(() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.42, 0.12, 0.82, -0.08); s.lineTo(0.92, -0.62); s.quadraticCurveTo(0.4, -0.42, 0, 0); return new THREE.ShapeGeometry(s, 10); }, []);
  const knurl = useMemo(() => { const s = new THREE.Shape(), n = 72; for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, r = i % 2 ? 1 : 0.965; if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(r, 0); } return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); }, []);
  useEffect(() => () => { Object.values(m).forEach((x) => x.dispose()); blade.dispose(); knurl.dispose(); }, [m, blade, knurl]);
  const g = useForm("perspective", (k, _dt, t) => {
    const open = 0.34 + 0.16 * Math.sin(t * 0.5) + core.lensZoom * 0.6;
    blades.current.children.forEach((c, i) => { c.rotation.z = (i / 7) * Math.PI * 2; (c.children[0] as THREE.Mesh).rotation.z = -open * 0.9 + 0.5; });
    lens.current.position.z = 0.35 + 0.1 * k + core.px * 0.02; if (dial.current) dial.current.rotation.y = t * 0.1 + core.px;
  });
  const cyl = (r: number, r2: number, h: number, z: number, mat: THREE.Material, open = false) => <mesh position={[0, 0, z]} rotation={[Math.PI / 2, 0, 0]} material={mat}><cylinderGeometry args={[r, r2, h, 72, 1, open]} /></mesh>;
  return (
    <group ref={g} position={[0, -0.05, 0]} onClick={() => { if (core.routeForm === "perspective" && core.dim < 0.3) { core.lensZoom = 0.001; emitCore(); } }}
      onPointerOver={() => { if (core.routeForm === "perspective" && core.dim < 0.3) document.body.style.cursor = "pointer"; }} onPointerOut={() => { document.body.style.cursor = ""; }}>
      <RoundedBox args={[3.5, 1.75, 0.8]} radius={0.16} smoothness={5} material={m.leather} />
      <RoundedBox args={[3.52, 0.34, 0.82]} radius={0.1} smoothness={4} position={[0, 0.78, 0]} material={m.black} />
      <RoundedBox args={[3.52, 0.16, 0.82]} radius={0.06} smoothness={4} position={[0, -0.86, 0]} material={m.black} />
      <RoundedBox args={[0.62, 1.9, 1.12]} radius={0.24} smoothness={6} position={[-1.52, -0.05, 0.12]} material={m.leather} />
      <mesh position={[0.05, 1.12, -0.02]} material={m.black}><cylinderGeometry args={[0.36, 0.62, 0.42, 4, 1]} /></mesh>
      <mesh position={[0.05, 1.36, -0.02]} material={m.silver}><boxGeometry args={[0.36, 0.05, 0.4]} /></mesh>
      <mesh ref={dial} position={[1.12, 1.03, 0]} material={m.silver}><cylinderGeometry args={[0.25, 0.27, 0.17, 40]} /></mesh>
      <mesh position={[1.6, 0.99, 0.05]} material={m.black}><cylinderGeometry args={[0.13, 0.13, 0.12, 32]} /></mesh>
      <mesh position={[-1.5, 1.0, 0.2]} material={m.silver}><cylinderGeometry args={[0.13, 0.15, 0.1, 32]} /></mesh>
      <mesh position={[-0.98, 1.0, 0.02]} material={m.black}><cylinderGeometry args={[0.2, 0.2, 0.13, 32]} /></mesh>
      <group ref={lens}>
        {cyl(1.02, 1.06, 0.2, 0.08, m.silver)}
        {cyl(0.92, 0.96, 0.6, 0.4, m.black, true)}
        <mesh geometry={knurl} material={m.black} scale={[0.99, 0.99, 0.28]} position={[0, 0, 0.3]} />
        <mesh geometry={knurl} material={m.black} scale={[0.96, 0.96, 0.13]} position={[0, 0, 0.7]} />
        {cyl(0.93, 0.7, 0.3, 0.8, m.black, true)}
        <mesh position={[0, 0, 0.5]} material={m.hole}><circleGeometry args={[0.8, 48]} /></mesh>
        <group ref={blades} position={[0, 0, 0.56]}>{Array.from({ length: 7 }, (_, i) => <group key={i} position={[0, 0, i * 0.004]}><mesh geometry={blade} material={m.blade} position={[0, 0.74, 0]} /></group>)}</group>
        <mesh position={[0, 0, 0.36]} material={m.glass} scale={[1, 1, 0.42]}><sphereGeometry args={[0.92, 56, 28, 0, Math.PI * 2, 0, Math.PI * 0.5]} /></mesh>
        <mesh position={[0, 0, 0.72]} rotation={[Math.PI / 2, 0, 0]} material={m.glass}><sphereGeometry args={[0.86, 56, 20, 0, Math.PI * 2, 0, 0.95]} /></mesh>
      </group>
    </group>
  );
}
