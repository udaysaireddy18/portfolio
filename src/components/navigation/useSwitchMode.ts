"use client";
import { usePathname, useRouter } from "next/navigation";
import { useUI, type Mode } from "@/stores/ui";
const homes: Record<Mode, string> = { immersive: "/", professional: "/professional", developer: "/terminal", gallery: "/perspective" };
/** On a section page the visitor stays put and the page changes around them; from one mode's home they go to the other's. */
export function useSwitchMode() {
  const router = useRouter(), path = usePathname();
  return (m: Mode) => {
    const isHome = Object.values(homes).includes(path);
    useUI.setState({ mode: m, menu: false });
    if (isHome && !(path === "/perspective" && m === "immersive")) router.push(homes[m]);
  };
}
