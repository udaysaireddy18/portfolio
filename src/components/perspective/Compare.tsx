"use client";
import Image from "next/image";
import { useState } from "react";
import type { Photo } from "@/types/content";
/** A real range input drives the split, so it works by touch, mouse and keyboard. */
export function Compare({ photo }: { photo: Photo }) {
  const [v, set] = useState(50); if (!photo.editedFromUrl) return null;
  return (
    <figure><div className="group relative aspect-[3/2] overflow-hidden bg-bg2"><Image src={photo.url} alt={`${photo.alt}, edited`} fill sizes="(min-width:1024px) 70vw, 100vw" className="object-cover" /><div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - v}% 0 0)` }}><Image src={photo.editedFromUrl} alt={`${photo.alt}, before editing`} fill sizes="(min-width:1024px) 70vw, 100vw" className="object-cover" /></div>
      <div aria-hidden className="pointer-events-none absolute inset-y-0 w-px bg-white" style={{ left: `${v}%` }}><span className="absolute left-1/2 top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white bg-black/70 text-white">↔</span></div><span className="absolute left-4 top-4 bg-black/75 px-2 py-1 text-sm text-white">Before</span><span className="absolute right-4 top-4 bg-black/75 px-2 py-1 text-sm text-white">After</span>
      <input type="range" min={0} max={100} value={v} onChange={(e) => set(+e.target.value)} aria-label="Compare before and after" aria-valuetext={`${v}% before`} className="compare absolute inset-0 !h-full w-full cursor-ew-resize opacity-0" /></div>
      <figcaption className="mt-3 text-sm text-mute">{photo.sample ? "Sample image. The flat version was made from it to show how the control works." : photo.title}</figcaption></figure>
  );
}
