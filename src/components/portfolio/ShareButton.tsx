"use client";
import { useState } from "react";
export function ShareButton({ title }: { title: string }) {
  const [m, set] = useState("Share");
  return <button type="button" className="btn" onClick={async () => { const url = location.origin + location.pathname; try { if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ title, url }); else { await navigator.clipboard.writeText(url); set("Link copied"); setTimeout(() => set("Share"), 2200); } } catch (e) { if ((e as Error).name !== "AbortError") { set("Copy blocked"); setTimeout(() => set("Share"), 2200); } } }}><span aria-live="polite">{m}</span></button>;
}
