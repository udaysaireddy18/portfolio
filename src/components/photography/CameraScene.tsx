"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, RoundedBox } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as THREE from "three";

export interface CameraSceneProps {
  focal: number;
  aperture: number;
  shutterPulse: number;
}

function CameraBody({ focal, aperture, shutterPulse }: CameraSceneProps) {
  const group = useRef<THREE.Group>(null);
  const lens = useRef<THREE.Group>(null);
  const flash = useRef<THREE.PointLight>(null);
  const flashMesh = useRef<THREE.Mesh>(null);
  const lastPulse = useRef(shutterPulse);

  const ext = ((focal - 24) / 176) * 0.6;
  const barrelLen = 0.82 + ext;
  const open = THREE.MathUtils.clamp((8 - Math.min(aperture, 8)) / 6.6, 0, 1);
  const glassColor = useMemo(() => new THREE.Color("#16233d"), []);

  useFrame(({ clock, pointer }, delta) => {
    const t = clock.elapsedTime;
    const d = Math.min(delta, 0.05);
    if (group.current) {
      group.current.rotation.y = -0.55 + Math.sin(t * 0.32) * 0.16 + pointer.x * 0.22;
      group.current.rotation.x = 0.12 + Math.sin(t * 0.4) * 0.035 - pointer.y * 0.1;
      group.current.position.y = Math.sin(t * 0.8) * 0.05;
    }
    if (lens.current) {
      lens.current.position.z = THREE.MathUtils.lerp(lens.current.position.z, ext * 0.55, Math.min(1, d * 5));
    }
    if (lastPulse.current !== shutterPulse) {
      lastPulse.current = shutterPulse;
      if (flash.current) flash.current.intensity = 180;
      if (flashMesh.current) flashMesh.current.visible = true;
    }
    if (flash.current && flash.current.intensity > 1) flash.current.intensity = THREE.MathUtils.lerp(flash.current.intensity, 0, Math.min(1, d * 9));
    if (flashMesh.current) {
      const m = flashMesh.current.material as THREE.MeshBasicMaterial;
      m.opacity = THREE.MathUtils.lerp(m.opacity, 0, Math.min(1, d * 12));
      if (m.opacity < 0.02) flashMesh.current.visible = false;
    }
  });

  return (
    <group ref={group} position={[0, -0.25, 0]}>
      {/* body */}
      <RoundedBox args={[2.5, 1.52, 0.64]} radius={0.1} smoothness={4} position={[0, 0, 0]}>
        <meshStandardMaterial color="#242832" metalness={0.72} roughness={0.34} />
      </RoundedBox>
      <RoundedBox args={[0.95, 0.46, 0.56]} radius={0.08} smoothness={4} position={[-0.28, 0.94, 0.02]}>
        <meshStandardMaterial color="#1c1f27" metalness={0.7} roughness={0.3} />
      </RoundedBox>
      <RoundedBox args={[0.52, 1.46, 0.78]} radius={0.14} smoothness={4} position={[1.02, -0.02, 0.06]}>
        <meshStandardMaterial color="#14161c" metalness={0.45} roughness={0.52} />
      </RoundedBox>
      {/* top controls */}
      <mesh position={[-0.82, 1.06, 0.02]} rotation={[0, 0, 0]}>
        <cylinderGeometry args={[0.21, 0.21, 0.16, 32]} />
        <meshStandardMaterial color="#3b404c" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[0.14, 1.02, -0.05]}>
        <cylinderGeometry args={[0.19, 0.19, 0.12, 32]} />
        <meshStandardMaterial color="#30343e" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[0.9, 0.82, 0.02]}>
        <cylinderGeometry args={[0.12, 0.12, 0.1, 24]} />
        <meshStandardMaterial color="#8de8ff" metalness={0.6} roughness={0.2} emissive="#1e7490" emissiveIntensity={0.5} />
      </mesh>
      {/* hot shoe */}
      <mesh position={[-0.28, 1.2, 0.02]}>
        <boxGeometry args={[0.4, 0.05, 0.38]} />
        <meshStandardMaterial color="#7c828f" metalness={0.95} roughness={0.2} />
      </mesh>
      {/* front grip texture lines */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[1.02, 0.5 - i * 0.3, 0.46]}>
          <boxGeometry args={[0.4, 0.035, 0.02]} />
          <meshStandardMaterial color="#2b2f39" metalness={0.4} roughness={0.6} />
        </mesh>
      ))}
      {/* badge */}
      <mesh position={[-0.86, 0.42, 0.33]}>
        <boxGeometry args={[0.28, 0.08, 0.02]} />
        <meshBasicMaterial color="#8de8ff" />
      </mesh>

      {/* lens assembly (slides out with focal length) */}
      <group ref={lens}>
        <mesh position={[0, -0.02, 0.42]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.66, 0.66, 0.2, 48]} />
          <meshStandardMaterial color="#b9bfcb" metalness={1} roughness={0.18} />
        </mesh>
        <mesh position={[0, -0.02, 0.42 + barrelLen / 2]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.55, 0.57, barrelLen, 48]} />
          <meshStandardMaterial color="#0e1016" metalness={0.8} roughness={0.28} />
        </mesh>
        {/* ribbed zoom ring */}
        <mesh position={[0, -0.02, 0.42 + barrelLen * 0.48]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.585, 0.585, 0.2, 32]} />
          <meshStandardMaterial color="#1b1e26" metalness={0.6} roughness={0.55} />
        </mesh>
        {/* aperture ring */}
        <mesh position={[0, -0.02, 0.42 + barrelLen * 0.74]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.565, 0.022, 12, 64]} />
          <meshStandardMaterial color="#8de8ff" metalness={0.5} roughness={0.25} emissive="#2b8fb0" emissiveIntensity={0.4 + open * 0.9} />
        </mesh>
        {/* front ring */}
        <mesh position={[0, -0.02, 0.42 + barrelLen]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.52, 0.04, 16, 64]} />
          <meshStandardMaterial color="#d7dce5" metalness={1} roughness={0.15} />
        </mesh>
        {/* glass element */}
        <mesh position={[0, -0.02, 0.42 + barrelLen - 0.02]} scale={[1, 1, 0.3]}>
          <sphereGeometry args={[0.44, 40, 28]} />
          <meshPhysicalMaterial color={glassColor} metalness={0.85} roughness={0.04} clearcoat={1} clearcoatRoughness={0.03} emissive="#1e1b4b" emissiveIntensity={0.35 + open * 0.4} />
        </mesh>
        {/* iris highlight — opens as aperture widens */}
        <mesh position={[0, -0.02, 0.42 + barrelLen + 0.07]}>
          <ringGeometry args={[0.14, 0.25 + open * 0.1, 6]} />
          <meshBasicMaterial color="#8de8ff" transparent opacity={0.34 + open * 0.34} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* shutter flash */}
      <pointLight ref={flash} position={[0, 0.4, 1.6]} intensity={0} distance={9} color="#ffffff" />
      <mesh ref={flashMesh} position={[0, 0.1, 1.25]} visible={false}>
        <sphereGeometry args={[0.7, 20, 16]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  );
}

export default function CameraScene(props: CameraSceneProps) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0.35, 5.4], fov: 36, near: 0.1, far: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ touchAction: "pan-y" }}
      aria-label="Interactive 3D camera model — lens extends with focal length and aperture ring glows"
      role="img"
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 5, 6]} intensity={2.3} color="#f5f5f7" />
      <directionalLight position={[-5, 2, 2]} intensity={1.1} color="#8de8ff" />
      <pointLight position={[-3, -2, 3]} intensity={26} color="#6366f1" distance={14} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={5} color="#ffffff" position={[0, 5, -4]} scale={[10, 2, 1]} rotation={[Math.PI / 2, 0, 0]} />
        <Lightformer form="rect" intensity={3.4} color="#8de8ff" position={[-6, 1, 2]} scale={[2, 8, 1]} rotation={[0, Math.PI / 2, 0]} />
        <Lightformer form="rect" intensity={3.4} color="#6366f1" position={[6, -1, 1]} scale={[2, 8, 1]} rotation={[0, -Math.PI / 2, 0]} />
        <Lightformer form="ring" intensity={2.4} color="#d7dce5" position={[0, 0, 8]} scale={5} />
      </Environment>
      <CameraBody {...props} />
    </Canvas>
  );
}
