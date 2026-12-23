"use client";

import { useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useApp } from "@/components/providers/AppProviders";
import type { ModeId } from "@/types/content";

export const MODE_INFO: { id: ModeId; name: string; route: string; description: string }[] = [
  { id: "immersive", name: "Immersive", route: "/", description: "Cinematic 3D world with full interactions and spatial navigation." },
  { id: "professional", name: "Professional", route: "/professional", description: "Clean, fast, conventional portfolio for recruiters and quick reading." },
  { id: "developer", name: "Developer", route: "/terminal", description: "Terminal-first, keyboard-friendly access to labs and architecture." },
  { id: "gallery", name: "Gallery", route: "/perspective", description: "Photography-focused presentation with cinematic viewing." },
];

const CONTEXT_KEY = "fifth-dim:return-context";
const MODE_ONLY_ROUTES = ["/professional", "/terminal"];

export function useModeSwitch() {
  const { mode, setMode } = useApp();
  const router = useRouter();
  const pathname = usePathname();

  const switchMode = useCallback(
    (next: ModeId) => {
      try {
        if (next === "immersive") {
          setMode("immersive");
          if (MODE_ONLY_ROUTES.includes(pathname)) {
            const ctx = window.sessionStorage.getItem(CONTEXT_KEY);
            router.push(ctx && !MODE_ONLY_ROUTES.includes(ctx) ? ctx : "/");
          }
          // From a dimension or Perspective, stay exactly where the visitor is.
          return;
        }
        if (pathname !== "/perspective" && !MODE_ONLY_ROUTES.includes(pathname)) {
          window.sessionStorage.setItem(CONTEXT_KEY, pathname);
        }
        setMode(next);
        const target = MODE_INFO.find((m) => m.id === next)?.route ?? "/";
        if (next === "gallery" && pathname === "/perspective") return;
        router.push(target);
      } catch {
        setMode(next);
      }
    },
    [mode, pathname, router, setMode],
  );

  return { mode, switchMode };
}
