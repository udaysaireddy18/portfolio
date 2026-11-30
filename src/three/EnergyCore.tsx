import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { coreFragmentShader, coreVertexShader } from "./shaders";

interface EnergyCoreProps {
  position?: [number, number, number];
  radius?: number;
  color?: string;
  secondary?: string;
  particleCount?: number;
  speed?: number;
}

/** Shader energy disc wrapped in metal gyroscope rings and orbiting particles. */
export function EnergyCore({
  position = [0, 0, 0],
  radius = 1.2,
  color = "#9b6cff",
  secondary = "#8ef4ff",
  particleCount = 60,
  speed = 1,
}: EnergyCoreProps) {
  const groupRef = useRef<THREE.Group>(null);
  const energyRef = useRef<THREE.ShaderMaterial>(null);
  const particlesRef = useRef<THREE.InstancedMesh>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color(color) },
      uColorB: { value: new THREE.Color(secondary) },
    }),
    [color, secondary],
  );

  const particleGeometry = useMemo(() => new THREE.IcosahedronGeometry(0.022, 0), []);
  const particleMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(secondary),
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
      }),
    [secondary],
  );

  const particleData = useMemo(
    () =>
      Array.from({ length: particleCount }, (_, index) => {
        const angle = (index / particleCount) * Math.PI * 2;
        const tilt = Math.sin(index * 1.7) * 0.55;
        const distance = radius * (1.28 + ((index % 5) / 5) * 0.55);
        return new THREE.Vector3(
          Math.cos(angle) * distance,
          Math.sin(angle) * distance * 0.34 + tilt,
          Math.sin(angle * 0.7) * distance * 0.35,
        );
      }),
    [particleCount, radius],
  );

  useEffect(() => {
    const mesh = particlesRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();

    particleData.forEach((point, index) => {
      dummy.position.copy(point);
      dummy.scale.setScalar(0.55 + ((index % 4) / 4) * 0.9);
      dummy.rotation.set(index * 0.4, index * 0.7, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [particleData]);

  useEffect(() => {
    return () => {
      particleGeometry.dispose();
      particleMaterial.dispose();
    };
  }, [particleGeometry, particleMaterial]);

  useFrame((state, delta) => {
    if (energyRef.current) {
      energyRef.current.uniforms.uTime.value += delta * speed;
    }
    const group = groupRef.current;
    if (!group) return;
    group.rotation.z += delta * 0.07 * speed;
    group.rotation.y = Math.sin(state.clock.elapsedTime * 0.35 * speed) * 0.11;
  });

  return (
    <group ref={groupRef} position={position}>
      <mesh>
        <circleGeometry args={[radius, 64]} />
        <shaderMaterial
          ref={energyRef}
          uniforms={uniforms}
          vertexShader={coreVertexShader}
          fragmentShader={coreFragmentShader}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <mesh rotation={[Math.PI / 2.4, 0, 0]}>
        <torusGeometry args={[radius * 1.06, radius * 0.024, 12, 96]} />
        <meshStandardMaterial
          color="#d8d2e8"
          metalness={1}
          roughness={0.16}
          emissive={new THREE.Color(color)}
          emissiveIntensity={0.42}
        />
      </mesh>

      <mesh rotation={[0.15, Math.PI / 2.6, Math.PI / 5]}>
        <torusGeometry args={[radius * 1.19, radius * 0.015, 10, 96]} />
        <meshStandardMaterial
          color="#9fb6c8"
          metalness={0.95}
          roughness={0.2}
          emissive={new THREE.Color(secondary)}
          emissiveIntensity={0.48}
        />
      </mesh>

      <mesh rotation={[Math.PI / 3, 0.6, -Math.PI / 6]}>
        <torusGeometry args={[radius * 0.86, radius * 0.01, 8, 80]} />
        <meshBasicMaterial color={secondary} transparent opacity={0.65} depthWrite={false} />
      </mesh>

      <instancedMesh ref={particlesRef} args={[particleGeometry, particleMaterial, particleCount]} />
      <pointLight color={color} intensity={radius * 11} distance={radius * 7} />
    </group>
  );
}
