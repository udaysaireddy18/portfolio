"use client";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { projectPenteract, penteractEdges } from "@/lib/graphics/penteract";
import { useForm } from "./useForm";
import { useReduced } from "@/hooks";
/** A five-dimensional cube: 32 vertices and 80 edges, rotated in 5D and projected to 3D every frame. */
export default function Penteract() {
  const edges = useRef<THREE.InstancedMesh>(null!), verts = useRef<THREE.InstancedMesh>(null!);
  const reduced = useReduced();
  const t = useMemo(() => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), a: new THREE.Vector3(), b: new THREE.Vector3(), d: new THREE.Vector3(), s: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0), out: new Float32Array(96) }), []);
  const g = useForm("engineering", (k, _dt, time) => {
    projectPenteract(reduced ? 2.2 : time * 0.23 + 1.2, t.out);
    for (let i = 0; i < 32; i++) { t.a.fromArray(t.out, i * 3); t.s.setScalar(0.05 * k); verts.current.setMatrixAt(i, t.m.compose(t.a, t.q.identity(), t.s)); }
    penteractEdges.forEach(([i, j], e) => {
      t.a.fromArray(t.out, i * 3); t.b.fromArray(t.out, j * 3); t.d.subVectors(t.b, t.a); const L = t.d.length();
      t.q.setFromUnitVectors(t.up, t.d.divideScalar(L)); t.a.add(t.b).multiplyScalar(0.5); t.s.set(0.013 * k, L, 0.013 * k);
      edges.current.setMatrixAt(e, t.m.compose(t.a, t.q, t.s));
    });
    edges.current.instanceMatrix.needsUpdate = verts.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <group ref={g}>
      <instancedMesh ref={edges} args={[undefined, undefined, 80]} frustumCulled={false}><cylinderGeometry args={[1, 1, 1, 8]} /><meshStandardMaterial color="#c9ced8" metalness={1} roughness={0.22} /></instancedMesh>
      <instancedMesh ref={verts} args={[undefined, undefined, 32]} frustumCulled={false}><sphereGeometry args={[1, 18, 14]} /><meshStandardMaterial color="#ffffff" metalness={1} roughness={0.1} /></instancedMesh>
    </group>
  );
}
