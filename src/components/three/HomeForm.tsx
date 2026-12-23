"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { core, emitCore } from "@/stores/core";
import { damp, smooth } from "@/lib/utils";
import { useReduced } from "@/hooks";
import { tick } from "@/lib/audio";
import { dimensions } from "@/config/dimensions";

const homeK = () => (core.form === "home" ? (core.introDone ? 1 - smooth(2.2, 2.7, core.stage) : smooth(4.9, 5.6, core.intro)) : 0);

/** Optical glass at the centre. It bends the ring and particles behind it. */
export function Glass({ on, light }: { on: boolean; light: boolean }) {
  const reduced = useReduced();
  const m = useRef<THREE.Mesh>(null!), k = useRef(0);
  const mat = useMemo(() => on
    ? new THREE.MeshPhysicalMaterial({ transmission: 1, thickness: 1.1, ior: 1.48, roughness: 0, dispersion: 4, color: "#ffffff", envMapIntensity: 0.9, specularIntensity: 1 })
    : new THREE.MeshPhysicalMaterial({ transparent: true, opacity: 0.16, roughness: 0.02, metalness: 0, color: light ? "#33363f" : "#0b0d12", envMapIntensity: 5, clearcoat: 1, ior: 1.6 }), [on, light]);
  useEffect(() => () => mat.dispose(), [mat]);
  useFrame((s, dt) => {
    k.current = damp(k.current, homeK(), 5, Math.min(dt, 0.05));
    m.current.visible = k.current > 0.02; m.current.scale.setScalar(Math.max(0.001, k.current) * 0.62);
    if (reduced) return;
    m.current.rotation.y = s.clock.elapsedTime * 0.12; m.current.rotation.x = s.clock.elapsedTime * 0.07;
  });
  return <mesh ref={m} material={mat}><sphereGeometry args={[1, 64, 48]} /></mesh>;
}

const lineVert = `attribute float aT; varying float vT; void main(){ vT=aT; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`;
const lineFrag = `uniform float uTime,uK,uOff; uniform vec3 uC; varying float vT; void main(){ float p=fract(vT-uTime*0.07-uOff); float a=pow(p,14.0)+0.07; gl_FragColor=vec4(uC*(1.0+a*1.4),a*uK); }`;
/** Energy pathways: five tilted orbits, one for each dimension. */
export function Pathways({ light }: { light: boolean }) {
  const g = useRef<THREE.Group>(null!), k = useRef(0);
  const reduced = useReduced();
  const lines = useMemo(() => dimensions.map((_, i) => {
    const N = 220, pos = new Float32Array(N * 3), t = new Float32Array(N), R = 2.12 + i * 0.05;
    for (let j = 0; j < N; j++) { const a = (j / (N - 1)) * Math.PI * 2; pos[j * 3] = Math.cos(a) * R; pos[j * 3 + 1] = Math.sin(a) * R; pos[j * 3 + 2] = Math.sin(a * 5 + i) * 0.06; t[j] = j / (N - 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("aT", new THREE.BufferAttribute(t, 1));
    const mat = new THREE.ShaderMaterial({ vertexShader: lineVert, fragmentShader: lineFrag, transparent: true, depthWrite: false, uniforms: { uTime: { value: 0 }, uK: { value: 0 }, uOff: { value: i * 0.21 }, uC: { value: new THREE.Color(light ? "#0a6480" : "#8de8ff") } } });
    const l = new THREE.Line(geo, mat); l.rotation.set((i - 2) * 0.16, (i - 2) * -0.13, i); return l;
  }), [light]);
  useEffect(() => () => lines.forEach((l) => { l.geometry.dispose(); (l.material as THREE.Material).dispose(); }), [lines]);
  useFrame((_, dt) => {
    k.current = damp(k.current, homeK(), 4, Math.min(dt, 0.05)); g.current.visible = k.current > 0.02;
    lines.forEach((l, i) => { const u = (l.material as THREE.ShaderMaterial).uniforms; if (!reduced) u.uTime.value += dt*(1+core.pulse*4); const hot = core.hover === i || (core.stage > 0.6 && core.stage < 1.6 && core.focus === i); u.uK.value = damp(u.uK.value, k.current * (hot ? 1.6 : 0.6), 6, dt); });
  });
  return <group ref={g}>{lines.map((l, i) => <primitive key={i} object={l} />)}</group>;
}

/** Five selectable regions. Their DOM labels are real links, so keyboard users get the same control. */
export function Regions() {
  const g = useRef<THREE.Group>(null!), nodes = useRef<(THREE.Mesh | null)[]>([]), k = useRef(0);
  const { size } = useThree();
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera }, dt) => {
    const on = core.form === "home" && core.introDone ? smooth(0.45, 0.85, core.stage) * (1 - smooth(1.35, 1.7, core.stage)) : 0;
    k.current = damp(k.current, on, 6, Math.min(dt, 0.05)); g.current.visible = k.current > 0.02;
    nodes.current.forEach((n, i) => {
      if (!n) return;
      const hot = core.hover === i || core.focus === i;
      n.scale.setScalar(damp(n.scale.x, (hot ? 0.15 : 0.08) * k.current + 0.0001, 8, dt));
      const el = core.labels[i];
      if (!el) return;
      n.getWorldPosition(v); const z = v.z; v.project(camera);
      const x = ((v.x + 1) / 2) * size.width, y = ((1 - v.y) / 2) * size.height;
      el.style.transform = `translate(-50%, 1.1rem) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      el.style.opacity = String(k.current * (hot ? 1 : z < 0 ? 0.45 : 0.8)); el.style.visibility = k.current > 0.3 ? "visible" : "hidden";
    });
  });
  return (
    <group ref={g}>
      {dimensions.map((d, i) => {
        const a = Math.PI / 2 + (i / 5) * Math.PI * 2 - 0.3;
        return (
          <mesh key={d.id} ref={(m) => { nodes.current[i] = m; }} position={[Math.cos(a) * 2.3, Math.sin(a) * 2.3, 0]} scale={0.001}
            onPointerOver={() => { core.hover = i; tick(core.px, 1 + i * 0.12); emitCore(); }} onPointerOut={() => { core.hover = -1; emitCore(); }}>
            <sphereGeometry args={[1, 28, 20]} /><meshStandardMaterial color="#ffffff" metalness={1} roughness={0.08} emissive="#8de8ff" emissiveIntensity={0.04} />
          </mesh>
        );
      })}
    </group>
  );
}
