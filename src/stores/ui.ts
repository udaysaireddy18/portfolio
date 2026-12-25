"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Mode = "immersive" | "professional" | "developer" | "gallery";
export type Quality = "ultra" | "high" | "medium" | "low" | "lite";
export type Theme = "void" | "pearl";

interface UI {
  mode: Mode; theme: Theme; quality: Quality; qualityChosen: boolean; motion: boolean; sound: boolean; gyro: boolean;
  lastPath: string | null;
  // transient
  palette: boolean; menu: boolean; ai: boolean; aiPrompt: string | null; suggestion: Quality | null; ready: boolean;
  set: (p: Partial<Omit<UI, "set">>) => void;
}
export const useUI = create<UI>()(
  persist(
    (set) => ({
      mode: "immersive", theme: "void", quality: "high", qualityChosen: false, motion: true, sound: true, gyro: false,
      lastPath: null,
      palette: false, menu: false, ai: false, aiPrompt: null, suggestion: null, ready: false,
      set: (p) => set(p),
    }),
    {
      name: "fifth-ui", skipHydration: true,
      // Start each new visit with audio available, including older saved profiles.
      merge: (saved, current) => ({ ...current, ...(saved as Partial<UI>), sound: true }),
      partialize: ({ mode, theme, quality, qualityChosen, motion, lastPath }) => ({ mode, theme, quality, qualityChosen, motion, lastPath }),
    },
  ),
);
export const modes: { id: Mode; name: string; note: string }[] = [
  { id: "immersive", name: "Immersive", note: "The full 3D experience" },
  { id: "professional", name: "Professional", note: "Fast, quiet, one page" },
  { id: "developer", name: "Developer", note: "Terminal and technical detail" },
  { id: "gallery", name: "Gallery", note: "Photographs first" },
];
