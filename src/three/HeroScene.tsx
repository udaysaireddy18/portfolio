import { useRef, type RefObject } from "react";
import { Sparkles } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useDeviceProfile } from "../hooks/useDeviceProfile";
import { EnergyCore } from "./EnergyCore";
import { Connector, DataStream, PulseRings } from "./parts";
import { SceneCanvas } from "./SceneCanvas";

const nodes = [
  { id: "programming", color: "#6bb6ff", position: [-2.05, 1.16, 0.18] as [number, number, number] },
  { id: "web", color: "#b98cff", position: [2.1, 1.2, -0.08] as [number, number, number] },
  { id: "data", color: "#8ef4ff", position: [-1.96, -1.22, -0.2] as [number, number, number] },
  { id: "tools", color: "#ff9bd2", position: [2.02, -1.16, 0.15] as [number, number, number] },
];

/** Pushes the camera toward the core as the hero leaves the viewport. */
function CameraDepthRig({ progressRef }: { progressRef: RefObject<number> }) {
  useFrame(({ camera }, delta) => {
    const targetZ = 7.1 - progressRef.current * 2.55;
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetZ, 3.2, delta);
  });
  return null;
}

function SkillNode({
  color,
  position,
  index,
}: {
  color: string;
  position: [number, number, number];
  index: number;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;
    group.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.8 + index) * 0.08;
    group.rotation.y += delta * 0.22;
    group.rotation.x = Math.sin(state.clock.elapsedTime * 0.4 + index) * 0.12;
  });

  return (
    <group ref={groupRef} position={position}>
      <mesh>
        <octahedronGeometry args={[0.22, 0]} />
        <meshStandardMaterial
          color="#e8e2ff"
          metalness={1}
          roughness={0.14}
          emissive={new THREE.Color(color)}
          emissiveIntensity={0.72}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.36, 0.01, 8, 48]} />
        <meshBasicMaterial color={color} transparent opacity={0.72} depthWrite={false} />
      </mesh>
      <mesh rotation={[0, Math.PI / 2.4, Math.PI / 4]}>
        <torusGeometry args={[0.3, 0.008, 8, 48]} />
        <meshBasicMaterial color="#d8c2ff" transparent opacity={0.42} depthWrite={false} />
      </mesh>
    </group>
  );
}

function HeroComposition({
  particleCount,
  mobile,
  progressRef,
  pulseRef,
}: {
  particleCount: number;
  mobile: boolean;
  progressRef: RefObject<number>;
  pulseRef: RefObject<number>;
}) {
  const orbitRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const group = orbitRef.current;
    if (!group) return;
    const rush = progressRef.current;
    group.rotation.y += delta * (0.045 + rush * 0.13);
    group.rotation.z = Math.sin(state.clock.elapsedTime * (0.24 + rush * 0.5)) * 0.055;
  });

  return (
    <>
      <CameraDepthRig progressRef={progressRef} />

      <group ref={orbitRef}>
        <EnergyCore
          radius={1.16}
          color="#9b6cff"
          secondary="#8ef4ff"
          particleCount={particleCount}
          speed={0.92}
        />

        <mesh
          onClick={(event) => {
            event.stopPropagation();
            pulseRef.current += 1;
          }}
        >
          <sphereGeometry args={[1.52, 16, 16]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
        <PulseRings triggerRef={pulseRef} />

        {nodes.map((node) => (
          <Connector
            key={`link-${node.id}`}
            start={[0, 0, 0]}
            end={node.position}
            color={node.color}
            opacity={0.24}
          />
        ))}
        {nodes.map((node, index) => (
          <SkillNode key={node.id} color={node.color} position={node.position} index={index} />
        ))}
      </group>

      <Sparkles
        count={Math.round(particleCount * 0.8)}
        scale={[7, 4.5, 3]}
        size={mobile ? 1.6 : 2.3}
        speed={0.2}
        opacity={0.46}
        color="#d8c2ff"
      />
      <DataStream
        count={mobile ? 18 : 34}
        color="#8ef4ff"
        area={[6, 4.2, 2.4]}
        speed={0.38}
      />

      <mesh position={[0, 0, -1.35]} rotation={[0, 0, Math.PI / 5]}>
        <ringGeometry args={[2.12, 2.13, 96]} />
        <meshBasicMaterial color="#9b6cff" transparent opacity={0.14} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0, -1.55]} rotation={[0, 0, -Math.PI / 7]}>
        <ringGeometry args={[2.72, 2.73, 96]} />
        <meshBasicMaterial color="#8ef4ff" transparent opacity={0.09} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </>
  );
}

/** The WebGL aurora core that sits behind the illustrated avatar. */
export function HeroScene({ progressRef }: { progressRef: RefObject<number> }) {
  const profile = useDeviceProfile();
  const pulseRef = useRef(0);

  return (
    <SceneCanvas
      profile={profile}
      className="hero-scene"
      accent="#9b6cff"
      label="AURORA CORE"
      pointer
      camera={{ position: [0, 0, 7.1], fov: 42 }}
    >
      <HeroComposition
        particleCount={profile.particleCount}
        mobile={profile.mobile}
        progressRef={progressRef}
        pulseRef={pulseRef}
      />
    </SceneCanvas>
  );
}
