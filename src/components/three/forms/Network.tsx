"use client";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { rng } from "@/lib/utils";
import { useForm } from "./useForm";
/** An expanding network: seven hubs with satellites, joined by nearest neighbours. */
export default function Network() {
  const mesh = useRef<THREE.InstancedMesh>(null!), line = useRef<THREE.LineSegments>(null!);
  const { base, size, links, geo } = useMemo(() => {
    const r = rng(21), base: THREE.Vector3[] = [], size: number[] = [];
    for (let i = 0; i < 64; i++) { const y = 1 - (i / 63) * 2, q = Math.sqrt(1 - y * y), a = i * 2.39996, d = i % 9 === 0 ? 1.15 : 1.35 + r() * 0.75; base.push(new THREE.Vector3(Math.cos(a) * q * d, y * d, Math.sin(a) * q * d)); size.push(i % 9 === 0 ? 0.15 : 0.028 + r() * 0.03); }
    const links: [number, number][] = [];
    base.forEach((p, i) => base.map((q, j) => [p.distanceTo(q), j] as const).filter(([, j]) => j !== i).sort((a, b) => a[0] - b[0]).slice(0, i % 9 === 0 ? 7 : 2).forEach(([, j]) => { if (!links.some(([a, b]) => a === j && b === i)) links.push([i, j]); }));
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(links.length * 6), 3));
    return { base, size, links, geo };
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);
  const t = useMemo(() => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), s: new THREE.Vector3(), p: base.map(() => new THREE.Vector3()) }), [base]);
  const g = useForm("innovation", (k, _dt, time) => {
    base.forEach((b, i) => { t.p[i].copy(b).multiplyScalar(k * (1 + 0.05 * Math.sin(time * 0.6 + i))); t.s.setScalar(size[i] * k); mesh.current.setMatrixAt(i, t.m.compose(t.p[i], t.q, t.s)); });
    mesh.current.instanceMatrix.needsUpdate = true;
    const a = geo.attributes.position as THREE.BufferAttribute;
    links.forEach(([i, j], n) => { const grow = Math.min(1, Math.max(0, k * 1.8 - (n / links.length) * 0.8)), p = t.p[i], q = t.p[j]; a.setXYZ(n * 2, p.x, p.y, p.z); a.setXYZ(n * 2 + 1, p.x + (q.x - p.x) * grow, p.y + (q.y - p.y) * grow, p.z + (q.z - p.z) * grow); });
    a.needsUpdate = true; if (g.current) g.current.rotation.y = time * 0.07;
  });
  return (
    <group ref={g}>
      <instancedMesh ref={mesh} args={[undefined, undefined, 64]} frustumCulled={false}><sphereGeometry args={[1, 28, 20]} /><meshStandardMaterial color="#e6eaf2" metalness={1} roughness={0.12} /></instancedMesh>
      <lineSegments ref={line} geometry={geo} frustumCulled={false}><lineBasicMaterial color="#8f98ff" transparent opacity={0.5} /></lineSegments>
    </group>
  );
}
