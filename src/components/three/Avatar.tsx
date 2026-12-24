"use client";

import { useRef } from "react";
import { useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { useForm } from "./forms/useForm";
import { useReduced } from "@/hooks";
import { smooth } from "@/lib/utils";
import { avatarUrl } from "@/config/avatar";

export function Avatar() {
  const texture = useLoader(THREE.TextureLoader, avatarUrl);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = useRef<THREE.SpriteMaterial>(null!);
  const reduced = useReduced();
  const group = useForm("identity", (k) => {
    material.current.opacity = reduced ? Number(k > .5) : smooth(.18, .9, k);
  });

  // A sprite keeps the illustration flat and upright as the ring turns.
  return (
    <group ref={group}>
      <sprite scale={[3.34, 3.34, 1]}>
        <spriteMaterial ref={material} map={texture} transparent depthWrite={false} toneMapped={false} />
      </sprite>
    </group>
  );
}
