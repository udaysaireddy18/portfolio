import { useEffect, useState } from "react";
import { useReducedMotion } from "./useReducedMotion";

export type SceneTier = "low" | "medium" | "high";

export interface DeviceProfile {
  /** False only for reduced-motion users or browsers without WebGL. */
  enable3D: boolean;
  dpr: [number, number];
  particleCount: number;
  mobile: boolean;
  tier: SceneTier;
}

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext && (canvas.getContext("webgl2") || canvas.getContext("webgl")),
    );
  } catch {
    return false;
  }
}

function detect(reduced: boolean): DeviceProfile {
  const mobile =
    window.matchMedia("(pointer: coarse)").matches ||
    window.matchMedia("(max-width: 820px)").matches;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const memory = nav.deviceMemory ?? (mobile ? 4 : 8);
  const cores = navigator.hardwareConcurrency ?? (mobile ? 4 : 8);

  const available = supportsWebGL() && !reduced;
  const tier: SceneTier = !available
    ? "low"
    : mobile || memory <= 4 || cores <= 4
      ? "low"
      : memory <= 8 || cores <= 8
        ? "medium"
        : "high";

  return {
    enable3D: available,
    tier,
    mobile,
    dpr: tier === "high" ? [1, 2] : tier === "medium" ? [1, 1.6] : [1, 1.4],
    particleCount: tier === "high" ? 80 : tier === "medium" ? 54 : 30,
  };
}

/**
 * Device-aware settings for the WebGL layers. Mobile devices still receive
 * the full scenes — they simply render fewer particles and at a lower DPR.
 */
export function useDeviceProfile(): DeviceProfile {
  const reduced = useReducedMotion();
  const [profile, setProfile] = useState<DeviceProfile>(() => detect(reduced));

  useEffect(() => {
    const update = () => setProfile(detect(reduced));
    update();
    window.addEventListener("resize", update, { passive: true });
    return () => window.removeEventListener("resize", update);
  }, [reduced]);

  return profile;
}
