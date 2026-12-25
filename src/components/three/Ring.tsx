"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { core } from "@/stores/core";
import { damp, lerp, smooth } from "@/lib/utils";
import { ringGLSL, ringNormal } from "@/shaders/ring";

interface P { R: number; a: number; b: number; twist: number; noise: number; rough: number; s: number; z: number; rx: number }
/** The ring is one object everywhere. Each dimension re-tunes it. */
const presets: Record<string, P> = {
  home: { R: 1.5, a: 0.5, b: 0.15, twist: 1, noise: 0.045, rough: 0.055, s: 1, z: 0, rx: 0 },
  identity: { R: 1.95, a: 0.035, b: 0.1, twist: 0, noise: 0, rough: 0.16, s: 1, z: -0.5, rx: 0 },
  achievements: { R: 0.52, a: 0.09, b: 0.035, twist: 1, noise: 0, rough: 0.12, s: 1, z: 0, rx: 0.5 },
  innovation: { R: 2.4, a: 0.03, b: 0.03, twist: 0, noise: 0.3, rough: 0.12, s: 1, z: 0, rx: 1.2 },
  perspective: { R: 0.98, a: 0.07, b: 0.13, twist: 0, noise: 0, rough: 0.13, s: 1, z: 1.36, rx: 0 },
  intelligence: { R: 2.2, a: 0.05, b: 0.05, twist: 1, noise: 0.35, rough: 0.08, s: 1, z: 0, rx: 1.15 },
};
export function Ring({ segments, light, reduced }: { segments: [number, number]; light: boolean; reduced: boolean }) {
  const mesh = useRef<THREE.Mesh>(null!);
  const cur = useRef<P>({ ...presets[core.form] });
  const u = useMemo(() => ({ uTime: { value: 0 }, uMorph: { value: 1 }, uTwist: { value: 1 }, uR: { value: 1.5 }, uA: { value: 0.5 }, uB: { value: 0.15 }, uNoise: { value: 0.04 }, uFill: { value: 1 }, uPointer: { value: new THREE.Vector3(9, 9, 9) } }), []);
  const mat = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({ color: "#e9edff", iridescence: .55, iridescenceIOR: 1.38, iridescenceThicknessRange: [260, 520], clearcoat: .38, clearcoatRoughness: .11, metalness: 1, roughness: 0.06, envMapIntensity: 1.25 });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${ringGLSL}`).replace("#include <beginnormal_vertex>", ringNormal).replace("#include <begin_vertex>", "vec3 transformed = sp;");
    };
    return m;
  }, [u]);
  const geo = useMemo(() => new THREE.PlaneGeometry(1, 1, segments[0], segments[1]), [segments]);
  useEffect(() => () => geo.dispose(), [geo]);
  useEffect(() => () => mat.dispose(), [mat]);
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera }, dt) => {
    const d = Math.min(dt, 0.05), c = cur.current, p = presets[core.form], k = reduced ? 50 : 2.6;
    for (const key in c) c[key as keyof P] = damp(c[key as keyof P], p[key as keyof P], k, d);
    const busy = core.form === "intelligence" ? core.activity : 0;
    u.uTime.value += reduced ? 0 : d * (1 + busy * 3 + core.pulse * 5);
    u.uR.value = c.R * (1 + .075 * Math.sin(Math.PI * core.pulse)); u.uA.value = c.a; u.uB.value = c.b; u.uTwist.value = c.twist; u.uNoise.value = c.noise * (1 + busy);
    let morph = 1, fill = 1;
    if (core.form === "home") {
      if (!core.introDone && core.intro >= 0) { morph = smooth(3.0, 4.4, core.intro); fill = smooth(1.9, 3.1, core.intro); }
      else morph = 1 - smooth(2.45, 3, core.stage);
    }
    u.uMorph.value = core.introDone ? damp(u.uMorph.value, morph, 8, d) : morph; u.uFill.value = fill;
    // The monogram is untwisted; the five half-twists wind in as the ring closes.
    u.uTwist.value = c.twist * smooth(0.25, 1, u.uMorph.value); u.uNoise.value *= 0.3 + 0.7 * u.uMorph.value;
    mat.roughness = c.rough; mat.envMapIntensity = light ? 1 : lerp(1.25, 1.6, busy);
    const m = mesh.current; m.visible = fill > 0.01; m.position.z = c.z; m.rotation.x = c.rx;
    // Pointer in the ring's own space, on its plane
    v.set(core.px, core.py, 0.5).unproject(camera).sub(camera.position).normalize();
    v.multiplyScalar(-camera.position.z / v.z).add(camera.position);
    m.worldToLocal(v); if (!core.introDone || reduced) v.set(9, 9, 9);
    u.uPointer.value.lerp(v, 0.12);
  });
  return <mesh ref={mesh} geometry={geo} material={mat} frustumCulled={false} />;
}
