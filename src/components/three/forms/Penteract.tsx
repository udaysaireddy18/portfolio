"use client";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { projectPenteract, penteractEdges } from "@/lib/graphics/penteract";
import { core } from "@/stores/core";
import { useUI } from "@/stores/ui";
import { useForm } from "./useForm";
import { useReduced } from "@/hooks";
/** A five-dimensional cube: 32 vertices and 80 edges, rotated in 5D and projected to 3D every frame. */
export default function Penteract() {
  const edges = useRef<THREE.InstancedMesh>(null!), verts = useRef<THREE.InstancedMesh>(null!);
  const reduced = useReduced();
  const light = useUI((s)=>s.theme==="pearl");
  const signals = useRef<THREE.InstancedMesh>(null!);
  const phase = useRef(0);
  // Each edge flips a single bit. Equal Hamming weights form the five
  // successive layers of a wave travelling from vertex 0 to vertex 31.
  const layers = useMemo(()=>Array.from({length:32},(_,i)=>i.toString(2).split("1").length-1),[]);
  const tint = useMemo(()=>new THREE.Color(),[]);
  const t = useMemo(() => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), a: new THREE.Vector3(), b: new THREE.Vector3(), d: new THREE.Vector3(), s: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0), out: new Float32Array(96) }), []);
  const g = useForm("achievements", (k, _dt) => {
    if (!reduced) phase.current += _dt*(1+core.pulse*2);
    projectPenteract(reduced ? 2.2 : phase.current * 0.23 + 1.2, t.out);
    const wave = reduced ? 2.45 : (phase.current * 1.65)%6;
    const colour = light ? 0x00548a : 0x65edff;
    for (let i=0; i<32; i++) {
      const hit = Math.exp(-18*(wave-layers[i])**2);
      t.a.fromArray(t.out,i*3);
      t.s.setScalar((.057+.042*hit)*k);
      verts.current.setMatrixAt(i,t.m.compose(t.a,t.q.identity(),t.s));
      verts.current.setColorAt(i,tint.set(colour).multiplyScalar(.65+hit*3));
    }
    verts.current.instanceColor!.needsUpdate=true;
    penteractEdges.forEach(([i, j], e) => {
      t.a.fromArray(t.out, i * 3); t.b.fromArray(t.out, j * 3); t.d.subVectors(t.b, t.a); const L = t.d.length();
      const progress = THREE.MathUtils.clamp(wave-layers[i],0,1);
      t.s.setScalar(.036*k*Math.sin(progress*Math.PI)**.35);
      t.d.lerpVectors(t.a,t.b,progress);
      signals.current.setMatrixAt(e,t.m.compose(t.d,t.q.identity(),t.s));
      t.d.subVectors(t.b,t.a);
      t.q.setFromUnitVectors(t.up, t.d.divideScalar(L)); t.a.add(t.b).multiplyScalar(0.5); t.s.set(0.013 * k, L, 0.013 * k);
      edges.current.setMatrixAt(e, t.m.compose(t.a, t.q, t.s));
    });
    signals.current.instanceMatrix.needsUpdate=true;
    edges.current.instanceMatrix.needsUpdate = verts.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <group ref={g}>
      <instancedMesh ref={signals} args={[undefined,undefined,80]} frustumCulled={false}>
        <sphereGeometry args={[1,10,8]}/>
        <meshBasicMaterial color={light ? "#3825b4" : [2.1,3.4,4.2]}/>
      </instancedMesh>
      <instancedMesh ref={edges} args={[undefined, undefined, 80]} frustumCulled={false}><cylinderGeometry args={[1, 1, 1, 8]} /><meshStandardMaterial color="#bbdfff" metalness={.86} roughness={.19} emissive={light ? "#000000" : "#133d65"} /></instancedMesh>
      <instancedMesh ref={verts} args={[undefined, undefined, 32]} frustumCulled={false}><sphereGeometry args={[1, 18, 14]} /><meshBasicMaterial /></instancedMesh>
    </group>
  );
}
