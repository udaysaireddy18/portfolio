"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { ModeId } from "@/types/content";
import { QUALITY_ORDER, suggestQuality, type QualityLevel } from "@/lib/quality";

type ThemeId = "dark" | "paper";

interface AppState {
  theme: ThemeId;
  mode: ModeId;
  quality: QualityLevel;
  suggestedQuality: QualityLevel;
  hydrated: boolean;
  setTheme: (theme: ThemeId) => void;
  toggleTheme: () => void;
  setMode: (mode: ModeId) => void;
  setQuality: (quality: QualityLevel) => void;
}

const AppContext = createContext<AppState | null>(null);

const MODES: ModeId[] = ["immersive", "professional", "developer", "gallery"];
const THEMES: ThemeId[] = ["dark", "paper"];

function readStored<T extends string>(key: string, allowed: readonly T[]): T | null {
  try {
    const value = window.localStorage.getItem(key);
    return value && (allowed as readonly string[]).includes(value) ? (value as T) : null;
  } catch {
    return null;
  }
}

export function AppProviders({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>("dark");
  const [mode, setModeState] = useState<ModeId>("immersive");
  const [quality, setQualityState] = useState<QualityLevel>("high");
  const [suggestedQuality, setSuggestedQuality] = useState<QualityLevel>("high");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const suggestion = suggestQuality();
    setSuggestedQuality(suggestion);
    const storedTheme = readStored("fifth-dim:theme", THEMES);
    const storedMode = readStored("fifth-dim:mode", MODES);
    const storedQuality = readStored("fifth-dim:quality", QUALITY_ORDER);
    const nextTheme = storedTheme ?? "dark";
    const nextMode = storedMode ?? "immersive";
    const nextQuality = storedQuality ?? suggestion;
    setThemeState(nextTheme);
    setModeState(nextMode);
    setQualityState(nextQuality);
    document.documentElement.dataset.theme = nextTheme;
    document.documentElement.dataset.mode = nextMode;
    document.documentElement.dataset.quality = nextQuality;
    setHydrated(true);
  }, []);

  const setTheme = useCallback((next: ThemeId) => {
    setThemeState(next);
    document.documentElement.dataset.theme = next;
    try {
      window.localStorage.setItem("fifth-dim:theme", next);
    } catch {
      /* storage may be blocked — the session still works */
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: ThemeId = prev === "dark" ? "paper" : "dark";
      document.documentElement.dataset.theme = next;
      try {
        window.localStorage.setItem("fifth-dim:theme", next);
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const setMode = useCallback((next: ModeId) => {
    setModeState(next);
    document.documentElement.dataset.mode = next;
    try {
      window.localStorage.setItem("fifth-dim:mode", next);
    } catch {
      /* ignore */
    }
  }, []);

  const setQuality = useCallback((next: QualityLevel) => {
    setQualityState(next);
    document.documentElement.dataset.quality = next;
    try {
      window.localStorage.setItem("fifth-dim:quality", next);
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo<AppState>(
    () => ({
      theme,
      mode,
      quality,
      suggestedQuality,
      hydrated,
      setTheme,
      toggleTheme,
      setMode,
      setQuality,
    }),
    [theme, mode, quality, suggestedQuality, hydrated, setTheme, toggleTheme, setMode, setQuality],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside <AppProviders>");
  return ctx;
}
