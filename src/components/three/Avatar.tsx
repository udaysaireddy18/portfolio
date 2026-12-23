"use client";

import { useMemo, useRef } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { useForm } from "./forms/useForm";
import { useReduced } from "@/hooks";
import { smooth } from "@/lib/utils";
import { avatarUrl } from "@/config/avatar";

// Front-facing relief sculpted for the illustrated avatar. Coordinates are
// fractions of the square artwork. Depth is in the same units as the chrome ring.
function sculptBust() {
  const geometry = new THREE.PlaneGeometry(3.44, 3.44, 128, 128);
  const { position, uv } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    const x = uv.getX(i) - .5, y = 1 - uv.getY(i);
    const dome = (cx:number, cy:number, w:number, h:number) =>
      Math.exp(-(((x-cx)/w)**2 + ((y-cy)/h)**2));
    const skull = .51*dome(.005,.26,.195,.26);
    const hair = .23*dome(-.015,.138,.21,.104);
    const nose = .129*dome(.013,.309,.025,.05) + .08*dome(.014,.328,.03,.02);
    const eyes = -.065*dome(Math.abs(x-.009),.265,.038,.024);
    const cheeks = .063*dome(Math.abs(x-.006),.32,.05,.045);
    const jaw = .18*dome(.008,.411,.1,.06);
    const neck = .135*dome(0,.523,.09,.11);
    const shirt = .37*dome(0,.86,.38,.26) + .10*dome(Math.abs(x),.67,.052,.13);
    position.setZ(i, skull+hair+nose+eyes+cheeks+jaw+neck+shirt-.22);
  }
  geometry.computeVertexNormals();
  return geometry;
}

export function Avatar() {
  const texture = useLoader(THREE.TextureLoader, avatarUrl);
  texture.colorSpace = THREE.SRGBColorSpace;
  const geometry = useMemo(sculptBust, []);
  const material = useRef<THREE.MeshStandardMaterial>(null!);
  const reduced = useReduced();
  const group = useForm("identity", (k) => {
    material.current.opacity = reduced ? Number(k > .5) : smooth(.18,.9,k);
  });
  // Stabilise the bust while the chrome ring spins into place on scroll.
  const rotation = useMemo(() => new THREE.Quaternion(), []);
  const tilt = useMemo(() => new THREE.Euler(0, 0, 0, "YXZ"), []);
  useFrame(() => {
    const bust = group.current;
    if (!bust?.visible || !bust.parent) return;
    bust.parent.getWorldQuaternion(rotation);
    tilt.setFromQuaternion(rotation, "YXZ");
    tilt.x = THREE.MathUtils.clamp(tilt.x, -.19, .19);
    tilt.y = THREE.MathUtils.clamp(tilt.y, -.52, .38);
    tilt.z = 0;
    bust.quaternion.setFromEuler(tilt).premultiply(rotation.invert());
  });
  return (
    <group ref={group}>
      <mesh geometry={geometry}>
        <meshStandardMaterial ref={material} map={texture} transparent alphaTest={.035}
          emissiveMap={texture} emissive="#ffffff" emissiveIntensity={.65}
          roughness={.86} envMapIntensity={.18} />
      </mesh>
    </group>
  );
}
