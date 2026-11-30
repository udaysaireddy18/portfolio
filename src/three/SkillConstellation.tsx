import { useRef } from "react";
import { Sparkles } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { skillCategories } from "../data/portfolio";
import { useDeviceProfile } from "../hooks/useDeviceProfile";
import { EnergyCore } from "./EnergyCore";
import { Connector } from "./parts";
import { SceneCanvas } from "./SceneCanvas";

const palette = ["#6bb6ff", "#b98cff", "#8ef4ff", "#ff9bd2", "#7ef0c0", "#9ed4ff"];
const positions: [number, number, number][] = [
  [-2.15, 1.02, 0.1],
  [2.05, 1.08, -0.08],
  [-2.25, -0.9, -0.12],
  [2.2, -0.96, 0.12],
  [-0.95, -1.5, 0.18],
  [1.0, -1.58, -0.16],
];

const nodes = skillCategories.map((category, index) => ({
  id: category.id,
  color: palette[index % palette.length],
  position: positions[index % positions.length],
}));

function ConstellationNode({
  color,
  position,
  index,
}: {
  color: string;
  position: [number, number, number];
  index: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    mesh.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.7 + index * 0.8) * 0.07;
    mesh.rotation.x += delta * 0.28;
    mesh.rotation.y += delta * 0.36;
  });

  return (
    <mesh ref={meshRef} position={position}>
      <icosahedronGeometry args={[0.2, 0]} />
      <meshStandardMaterial
        color="#e9ecf8"
        metalness={0.9}
        roughness={0.18}
        emissive={new THREE.Color(color)}
        emissiveIntensity={0.68}
      />
    </mesh>
  );
}

function Composition({ particleCount }: { particleCount: number }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (groupRef.current) groupRef.current.rotation.y += delta * 0.038;
  });

  return (
    <>
      <group ref={groupRef}>
        <EnergyCore
          radius={0.62}
          color="#6bb6ff"
          secondary="#b98cff"
          particleCount={Math.max(16, Math.round(particleCount * 0.45))}
          speed={0.72}
        />
        {nodes.map((node) => (
          <Connector
            key={`link-${node.id}`}
            start={[0, 0, 0]}
            end={node.position}
            color={node.color}
            opacity={0.22}
          />
        ))}
        {nodes.map((node, index) => (
          <ConstellationNode
            key={node.id}
            color={node.color}
            position={node.position}
            index={index}
          />
        ))}
      </group>

      <Sparkles
        count={Math.round(particleCount * 0.5)}
        scale={[6.5, 3.6, 2.5]}
        size={1.8}
        speed={0.15}
        opacity={0.32}
        color="#9ed4ff"
      />
    </>
  );
}

/** Compact 3D map of the real skill categories listed below it. */
export function SkillConstellation() {
  const profile = useDeviceProfile();

  return (
    <SceneCanvas
      profile={profile}
      className="skills-constellation__scene"
      accent="#6bb6ff"
      label="SKILL MAP"
      pointer
      camera={{ position: [0, 0, 6.4], fov: 45 }}
    >
      <Composition particleCount={profile.particleCount} />
    </SceneCanvas>
  );
}
