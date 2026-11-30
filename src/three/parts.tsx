import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const fract = (value: number) => value - Math.floor(value);

/** A hairline link between two points in a 3D constellation. */
export function Connector({
  start,
  end,
  color = "#9b6cff",
  opacity = 0.3,
}: {
  start: [number, number, number];
  end: [number, number, number];
  color?: string;
  opacity?: number;
}) {
  const { position, quaternion, length } = useMemo(() => {
    const a = new THREE.Vector3(...start);
    const b = new THREE.Vector3(...end);
    const direction = b.clone().sub(a);
    return {
      position: a.clone().add(b).multiplyScalar(0.5).toArray() as [number, number, number],
      quaternion: new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        direction.clone().normalize(),
      ),
      length: direction.length(),
    };
  }, [start, end]);

  return (
    <mesh position={position} quaternion={quaternion}>
      <cylinderGeometry args={[0.006, 0.006, length, 6]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} />
    </mesh>
  );
}

/** Instanced light streaks. One draw call keeps the atmosphere inexpensive. */
export function DataStream({
  count = 32,
  color = "#8ef4ff",
  area = [6, 4.2, 2.4],
  speed = 0.42,
}: {
  count?: number;
  color?: string;
  area?: [number, number, number];
  speed?: number;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const geometry = useMemo(() => new THREE.BoxGeometry(0.018, 0.11, 0.018), []);
  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color),
        transparent: true,
        opacity: 0.68,
        depthWrite: false,
      }),
    [color],
  );

  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, index) => ({
        x: fract(Math.sin(index * 12.9898) * 43758.5453),
        y: fract(Math.cos(index * 78.233) * 43758.5453),
        z: fract(Math.sin(index * 39.425) * 43758.5453),
        rate: 0.6 + (index % 7) * 0.09,
      })),
    [count],
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const elapsed = state.clock.elapsedTime;

    items.forEach((item, index) => {
      const wrappedY =
        fract(item.y - elapsed * speed * item.rate) * area[1] - area[1] / 2;
      dummy.position.set(
        item.x * area[0] - area[0] / 2,
        wrappedY,
        item.z * area[2] - area[2] / 2,
      );
      dummy.scale.setScalar(0.6 + (index % 3) * 0.22);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    });

    mesh.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={meshRef} args={[geometry, material, count]} />;
}

/** Expanding shockwaves spawned by clicking the aurora core. */
export function PulseRings({
  triggerRef,
  color = "#8ef4ff",
  secondary = "#9b6cff",
}: {
  triggerRef: RefObject<number>;
  color?: string;
  secondary?: string;
}) {
  const primaryRef = useRef<THREE.Mesh>(null);
  const echoRef = useRef<THREE.Mesh>(null);
  const lastTrigger = useRef(0);
  const age = useRef(Number.POSITIVE_INFINITY);
  const duration = 1.15;

  useFrame((_, delta) => {
    if (triggerRef.current !== lastTrigger.current) {
      lastTrigger.current = triggerRef.current;
      age.current = 0;
    }
    if (!Number.isFinite(age.current)) return;
    age.current += delta;

    const paint = (mesh: THREE.Mesh | null, delay: number) => {
      if (!mesh) return;
      const t = Math.max(0, Math.min(1, (age.current - delay) / duration));
      const material = mesh.material as THREE.MeshBasicMaterial;
      if (t <= 0) {
        mesh.visible = false;
        return;
      }
      mesh.visible = true;
      const eased = 1 - Math.pow(1 - t, 3);
      mesh.scale.setScalar(0.72 + eased * 2.9);
      material.opacity = (1 - t) * 0.58;
    };

    paint(primaryRef.current, 0);
    paint(echoRef.current, 0.14);

    if (age.current > duration + 0.2) age.current = Number.POSITIVE_INFINITY;
  });

  return (
    <group>
      <mesh ref={primaryRef} visible={false} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1, 0.016, 8, 96]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh ref={echoRef} visible={false} rotation={[0.42, Math.PI / 3, 0]}>
        <torusGeometry args={[1, 0.011, 8, 96]} />
        <meshBasicMaterial
          color={secondary}
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}
