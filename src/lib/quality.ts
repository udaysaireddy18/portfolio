export type QualityLevel = "ultra" | "high" | "medium" | "low" | "lite";

export const QUALITY_ORDER: QualityLevel[] = ["ultra", "high", "medium", "low", "lite"];

export const QUALITY_LABELS: Record<QualityLevel, string> = {
  ultra: "Ultra — full detail, up to 2× DPR",
  high: "High — rich detail, 1.5× DPR",
  medium: "Medium — balanced lighting & particles",
  low: "Low — simplified geometry, 1× DPR",
  lite: "Lite — no WebGL, maximum battery life",
};

interface NavigatorHints extends Navigator {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
}

/** Heuristic suggestion based on real, browser-exposed capability hints. */
export function suggestQuality(): QualityLevel {
  if (typeof window === "undefined") return "high";
  const nav = navigator as NavigatorHints;
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (reduced || nav.connection?.saveData) return "lite";
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 4;
  const mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  const coarse = window.matchMedia?.("(pointer: coarse)").matches;
  if (mobile || coarse) return cores >= 6 && memory >= 6 ? "medium" : "low";
  if (cores >= 12 && memory >= 8) return "ultra";
  if (cores >= 8 && memory >= 8) return "high";
  if (cores >= 4) return "medium";
  return "low";
}

export function qualityConfig(q: QualityLevel) {
  return {
    dpr: q === "ultra" ? 2 : q === "high" ? 1.5 : q === "medium" ? 1.25 : 1,
    particles: q === "ultra" ? 1 : q === "high" ? 0.75 : q === "medium" ? 0.5 : 0.3,
    antialias: q === "ultra" || q === "high",
    shadows: q === "ultra" || q === "high",
    transmission: q === "ultra" || q === "high",
    webgl: q !== "lite",
  };
}

export function isWebGLAvailable(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}
