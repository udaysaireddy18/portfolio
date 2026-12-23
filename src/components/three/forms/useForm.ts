"use client";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type * as THREE from "three";
import { core, type Form } from "@/stores/core";
import { damp } from "@/lib/utils";
/** Shared entrance and exit for the per-dimension objects. */
export function useForm(form: Form, frame?: (k: number, dt: number, t: number) => void) {
  const g = useRef<THREE.Group>(null), k = useRef(0);
  useFrame((s, dt) => {
    k.current = damp(k.current, core.form === form ? 1 : 0, 4, Math.min(dt, 0.05));
    if (!g.current) return;
    g.current.visible = k.current > 0.015; g.current.scale.setScalar(0.55 + 0.45 * k.current);
    frame?.(k.current, Math.min(dt, 0.05), s.clock.elapsedTime);
  });
  return g;
}
