"use client";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { core } from "@/stores/core";
import { useForm } from "./useForm";
const layers = [6, 9, 12, 9, 6];
const vert = `attribute float aT; attribute float aS; varying float vT,vS; void main(){ vT=aT; vS=aS; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`;
const frag = `uniform float uTime,uK,uA; varying float vT,vS; void main(){ float p=fract(uTime*(0.16+uA*0.5)+vS); float d=abs(vT-p); float g=exp(-d*d*(500.0)); vec3 c=mix(vec3(0.39,0.4,0.95),vec3(0.55,0.91,1.0),vT); gl_FragColor=vec4(c*(0.8+g*2.5),(0.07+uA*0.05+g*(0.5+uA*0.5))*uK); }`;
/** Five layers. Pulses travel forward, and faster while the assistant is thinking. */
export default function Neural() {
  const mesh = useRef<THREE.InstancedMesh>(null!), act = useRef(0);
  const { pos, layer, geo, mat } = useMemo(() => {
    const pos: THREE.Vector3[] = [], layer: number[] = [];
    layers.forEach((n, l) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + l * 0.4, r = n * 0.105; pos.push(new THREE.Vector3((l - 2) * 0.78, Math.cos(a) * r, Math.sin(a) * r)); layer.push(l); } });
    const P: number[] = [], T: number[] = [], S: number[] = [];
    pos.forEach((p, i) => pos.forEach((q, j) => { if (layer[j] === layer[i] + 1) { const s = ((i * 37 + j * 17) % 100) / 100; P.push(p.x, p.y, p.z, q.x, q.y, q.z); T.push(layer[i] / 4, layer[j] / 4); S.push(s, s); } }));
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute("aT", new THREE.Float32BufferAttribute(T, 1)); geo.setAttribute("aS", new THREE.Float32BufferAttribute(S, 1));
    const mat = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, uniforms: { uTime: { value: 0 }, uK: { value: 0 }, uA: { value: 0 } } });
    return { pos, layer, geo, mat };
  }, []);
  useEffect(() => () => { geo.dispose(); mat.dispose(); }, [geo, mat]);
  const t = useMemo(() => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), s: new THREE.Vector3(), c: new THREE.Color() }), []);
  const g = useForm("intelligence", (k, dt, time) => {
    act.current += (core.activity - act.current) * 0.06; const a = act.current;
    mat.uniforms.uTime.value += dt; mat.uniforms.uK.value = k; mat.uniforms.uA.value = a;
    pos.forEach((p, i) => { const w = 0.5 + 0.5 * Math.sin(time * (1.4 + a * 5) - layer[i] * 1.3 + i); t.s.setScalar((0.06 + 0.035 * w * (0.5 + a)) * k); mesh.current.setMatrixAt(i, t.m.compose(p, t.q, t.s)); t.c.setRGB(0.45 + w * 0.5, 0.6 + w * 0.4, 0.85 + w * 0.3 + a * w); mesh.current.setColorAt(i, t.c); });
    mesh.current.instanceMatrix.needsUpdate = true; if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true;
    if (g.current) g.current.rotation.y = 0.25 * Math.sin(time * 0.2);
  });
  return (
    <group ref={g}>
      <instancedMesh ref={mesh} args={[undefined, undefined, pos.length]} frustumCulled={false}><sphereGeometry args={[1, 20, 16]} /><meshStandardMaterial metalness={0.6} roughness={0.2} /></instancedMesh>
      <lineSegments geometry={geo} material={mat} frustumCulled={false} />
    </group>
  );
}
