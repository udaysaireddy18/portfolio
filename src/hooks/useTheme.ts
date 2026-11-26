import { useEffect, useState } from "react";
import { flushSync } from "react-dom";

export type Theme = "dark" | "light";

/** Center point of the control that triggered the change, in viewport pixels. */
export type ThemeOrigin = { x: number; y: number };

const STORAGE_KEY = "usr-theme";

function readInitialTheme(): Theme {
  if (typeof document === "undefined") return "dark";
  const attr = document.documentElement.dataset.theme;
  return attr === "light" ? "light" : "dark";
}

/** Theme state synced with <html data-theme> and localStorage. */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(readInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      /* storage unavailable (private mode) — theme still applies for this session */
    }
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    meta?.setAttribute("content", theme === "light" ? "#f4f7fc" : "#05070d");
  }, [theme]);

  const toggleTheme = (origin?: ThemeOrigin) => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Fall back to an instant swap where View Transitions aren't available.
    if (reduce || typeof document.startViewTransition !== "function") {
      setTheme(next);
      return;
    }

    const root = document.documentElement;
    root.style.setProperty("--theme-x", `${origin?.x ?? window.innerWidth - 48}px`);
    root.style.setProperty("--theme-y", `${origin?.y ?? 36}px`);

    try {
      const transition = document.startViewTransition(() => {
        // Update the attribute before the snapshot so the new frame is captured.
        root.dataset.theme = next;
        flushSync(() => setTheme(next));
      });

      transition.finished.catch(() => {
        /* interrupted transitions are harmless */
      });
    } catch {
      setTheme(next);
    }
  };

  return { theme, toggleTheme };
}
