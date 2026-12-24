"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { avatarUrl } from "@/config/avatar";
import { core, type Form } from "@/stores/core";
import { damp, rng, smooth } from "@/lib/utils";
import { formTargets, samplePortrait } from "@/lib/graphics/targets";
import { particleFrag, particleVert } from "@/shaders/ring";

export function Particles({ count, light, portrait, reduced }: { count: number; light: boolean; portrait: string | null; reduced: boolean }) {
  const ref = useRef<THREE.Points>(null!);
  const dpr = useThree((s) => s.viewport.dpr);
  const state = useRef<{ key: Form | "u"; cloud: Float32Array | null }>({ key: "home", cloud: null });
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry(), r = rng(3), seed = new Float32Array(count * 4).map(() => r()), t = formTargets("home", count);
    g.setAttribute("position", new THREE.BufferAttribute(t, 3)); g.setAttribute("aFrom", new THREE.BufferAttribute(t.slice(), 3)); g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 4));
    return g;
  }, [count]);
  const mat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: particleVert, fragmentShader: particleFrag, transparent: true, depthWrite: false,
    uniforms: { uMix: { value: 1 }, uTime: { value: 0 }, uSize: { value: 1.7 }, uDpr: { value: 1 }, uFade: { value: 0 }, uSpin: { value: 1 }, uPointer: { value: new THREE.Vector3(9, 9, 9) }, uColor: { value: new THREE.Color() } } }), []);
  useEffect(() => { mat.uniforms.uColor.value.set(light ? "#23262e" : "#a2ceff"); }, [mat, light]);
  useEffect(() => () => geo.dispose(), [geo]);
  useEffect(() => () => mat.dispose(), [mat]);
  useEffect(() => { if (portrait && portrait !== avatarUrl) void samplePortrait(portrait, light).then((c) => { state.current.cloud = c; if (state.current.key === "identity") state.current.key = "home"; }); }, [portrait, light]);
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera }, dt) => {
    const d = Math.min(dt, 0.05), U = mat.uniforms, s = state.current;
    const wantU = core.form === "home" && ((!core.introDone && core.intro >= 0 && core.intro > 0.7 && core.intro < 3.2) || (core.introDone && core.stage > 2.7));
    const avatar = core.form === "identity" && portrait === avatarUrl;
    const want: Form | "u" = wantU ? "u" : avatar ? "home" : core.form;
    if (want !== s.key) {
      s.key = want;
      const to = geo.attributes.position as THREE.BufferAttribute, from = geo.attributes.aFrom as THREE.BufferAttribute, m = U.uMix.value;
      for (let i = 0; i < from.array.length; i++) from.array[i] += (to.array[i] - from.array[i]) * m;
      (to.array as Float32Array).set(formTargets(want, count, s.cloud));
      to.needsUpdate = from.needsUpdate = true; U.uMix.value = reduced ? 1 : 0;
    }
    U.uMix.value = Math.min(1, U.uMix.value + d * 0.75);
    if (!reduced) U.uTime.value += d;
    U.uDpr.value = dpr; U.uSpin.value = damp(U.uSpin.value, want === "home" ? 1 : 0, 4, d);
    U.uSize.value = want === "identity" ? 2 : 1.7;
    const fade = core.intro >= 0 && !core.introDone ? smooth(0, 1.2, core.intro) : 1;
    U.uFade.value = damp(U.uFade.value, fade * (avatar ? .18 : want === "identity" ? 0.95 : want === "home" ? 0.62 : want === "achievements" ? 0.42 : 0.55), 5, d);
    if (core.hand) v.set(core.hand.x, core.hand.y, 0.5); else v.set(core.px, core.py, 0.5);
    v.unproject(camera).sub(camera.position).normalize(); v.multiplyScalar(-camera.position.z / v.z).add(camera.position);
    ref.current.worldToLocal(v); if (reduced) v.set(9, 9, 9); U.uPointer.value.lerp(v, 0.15);
  });
  return <points ref={ref} geometry={geo} material={mat} frustumCulled={false} />;
}
