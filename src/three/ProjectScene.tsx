import { useRef } from "react";
import { Sparkles } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useDeviceProfile } from "../hooks/useDeviceProfile";
import { SceneCanvas } from "./SceneCanvas";

const blocks = [
  { position: [-0.7, 0.5, 0.1] as [number, number, number], color: "#6bb6ff", speed: 0.42 },
  { position: [0.72, 0.28, -0.2] as [number, number, number], color: "#b98cff", speed: 0.31 },
  { position: [0.05, -0.68, 0.24] as [number, number, number], color: "#8ef4ff", speed: 0.5 },
];

function FloatingBlock({
  position,
  color,
  speed,
  index,
}: {
  position: [number, number, number];
  color: string;
  speed: number;
  index: number;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;
    group.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.7 + index) * 0.09;
    group.rotation.x += delta * speed * 0.55;
    group.rotation.y += delta * speed;
  });

  return (
    <group ref={groupRef} position={position} rotation={[0.3 + index * 0.2, 0.5, 0.15]}>
      <mesh>
        <boxGeometry args={[0.62, 0.62, 0.62]} />
        <meshStandardMaterial
          color="#dfe6ff"
          metalness={0.82}
          roughness={0.22}
          transparent
          opacity={0.58}
          emissive={new THREE.Color(color)}
          emissiveIntensity={0.32}
        />
      </mesh>
      <mesh scale={1.08}>
        <boxGeometry args={[0.62, 0.62, 0.62]} />
        <meshBasicMaterial color={color} wireframe transparent opacity={0.78} depthWrite={false} />
      </mesh>
    </group>
  );
}

function Composition({ particleCount }: { particleCount: number }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (groupRef.current) groupRef.current.rotation.y += delta * 0.06;
  });

  return (
    <>
      <group ref={groupRef}>
        {blocks.map((block, index) => (
          <FloatingBlock key={block.color} {...block} index={index} />
        ))}
      </group>
      <Sparkles
        count={Math.min(24, particleCount)}
        scale={[4, 3, 2]}
        size={1.4}
        speed={0.16}
        opacity={0.34}
        color="#d8c2ff"
      />
    </>
  );
}

/** Small 3D accent for the "always building" project teaser. */
export function ProjectScene() {
  const profile = useDeviceProfile();

  return (
    <SceneCanvas
      profile={profile}
      className="project-teaser__scene"
      accent="#b98cff"
      label="OPEN SOURCE"
      camera={{ position: [0, 0, 5], fov: 42 }}
    >
      <Composition particleCount={profile.particleCount} />
    </SceneCanvas>
  );
}
