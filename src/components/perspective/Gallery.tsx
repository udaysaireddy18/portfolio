"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Photo } from "@/types/content";
import { Dialog, Icon, Tabs } from "@/components/ui";

const heights = ["h-[52svh]", "h-[40svh]", "h-[56svh]", "h-[44svh]", "h-[50svh]"];

/** One wall. Frames hang on a shared centre line; the wall scrolls sideways natively. */
export function Gallery({ photos, categories }: { photos: Photo[]; categories: string[] }) {
  const [cat, setCat] = useState("All"), [open, setOpen] = useState<number | null>(null), wall = useRef<HTMLDivElement>(null);
  const used = categories.filter((c) => photos.some((p) => p.category === c));
  const list = cat === "All" ? photos : photos.filter((p) => p.category === cat);
  const samples = photos.some((p) => p.sample);
  const empty = photos.length === 0;
  useEffect(() => { wall.current?.scrollTo({ left: 0 }); }, [cat]);
  const go = (d: number) => wall.current?.scrollBy({ left: d * wall.current.clientWidth * 0.7, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  return (
    <section id="gallery" aria-labelledby="gallery-title" className="solid relative scroll-mt-16 pb-20 pt-20 md:pb-32 md:pt-28">
      <div className="wrap flex flex-wrap items-end justify-between gap-6">
        <div>
          <h2 id="gallery-title" className="text-[clamp(2.25rem,5vw,4.5rem)]">The gallery</h2>
          {samples && <p className="mt-4 max-w-xl border-l-2 border-accent pl-4 text-fg">These are sample images made with AI. They hold the walls until Uday hangs his own photographs.</p>}
        </div>
        {!empty && (
          <div className="flex gap-2">
            <button type="button" aria-label="Scroll the wall left" className="btn px-3" onClick={() => go(-1)}><Icon name="left" /></button>
            <button type="button" aria-label="Scroll the wall right" className="btn px-3" onClick={() => go(1)}><Icon name="arrow" /></button>
          </div>
        )}
      </div>
      {!empty && used.length > 1 && (
        <div className="wrap mt-8"><Tabs label="Category" value={cat} onChange={setCat} tabs={["All", ...used].map((c) => ({ id: c, name: c }))} /></div>
      )}
      {empty ? (
        <div className="wrap mt-8">
          <div className="wall gallery-empty">
            <div className="gallery-empty-inner">
              <span className="gallery-empty-kicker">Gallery wall</span>
              <p className="editorial gallery-empty-title">Nothing is hanging here yet.</p>
              <p className="gallery-empty-copy">The wall is empty for now. Uday&apos;s photographs will appear here when he publishes them.</p>
            </div>
          </div>
        </div>
      ) : (
        <div ref={wall} tabIndex={0} role="region" aria-label="Photographs" className="wall no-bar mt-2 overflow-x-auto overscroll-x-contain">
          <ul className="flex h-[78svh] min-h-[30rem] w-max items-center gap-[clamp(2.5rem,7vw,7rem)] px-[max(1.25rem,calc((100vw-90rem)/2+3rem))]">
            {list.map((p, i) => <li key={p.id} className="shrink-0"><figure><button type="button" onClick={() => setOpen(i)} aria-label={`Open ${p.title}`} className={`frame relative block max-w-[84vw] ${heights[photos.indexOf(p) % heights.length]}`} style={{ aspectRatio: `${p.width}/${p.height}` }}><Image src={p.url} alt={p.alt} fill sizes="(min-width:768px) 70vh, 84vw" priority={i === 0} className="object-cover" /></button><figcaption className="mt-5"><span className="editorial block text-2xl text-fg">{p.title}</span><span className="text-sm text-mute">{p.category}{p.sample && ", sample"}</span></figcaption></figure></li>)}
            {!list.length && <li className="text-mute">Nothing is hanging here yet.</li>}
          </ul>
        </div>
      )}
      <Viewer list={list} i={open} set={setOpen} />
    </section>
  );
}

function Viewer({ list, i, set }: { list: Photo[]; i: number | null; set: (n: number | null) => void }) {
  const p = i === null ? null : list[i], [zoom, setZoom] = useState(false), x0 = useRef<number | null>(null), move = (d: number) => { if (i !== null) { setZoom(false); set((i + d + list.length) % list.length); } };
  return (
    <Dialog open={!!p} onClose={() => { setZoom(false); set(null); }} label={p?.title ?? "Photograph"} className="h-[100dvh] w-screen !bg-black">
      {p && <div className="flex h-full flex-col" onKeyDown={(e) => { if (e.key === "ArrowRight") move(1); if (e.key === "ArrowLeft") move(-1); }}>
        <div className="flex items-center justify-between gap-4 px-4 py-2 text-[#f5f5f7] sm:px-6"><p className="tech">{i! + 1} of {list.length}</p><div className="flex"><button type="button" aria-pressed={zoom} onClick={() => setZoom(!zoom)} aria-label={zoom ? "Fit to screen" : "Zoom in"} className="grid size-11 place-items-center"><Icon name={zoom ? "close" : "full"} /></button><button type="button" autoFocus aria-label="Previous photograph" onClick={() => move(-1)} className="grid size-11 place-items-center"><Icon name="left" /></button><button type="button" aria-label="Next photograph" onClick={() => move(1)} className="grid size-11 place-items-center"><Icon name="arrow" /></button><button type="button" onClick={() => set(null)} className="min-h-11 px-3">Close</button></div></div>
        <div className={zoom ? "min-h-0 flex-1 overflow-auto" : "relative min-h-0 flex-1"} onPointerDown={(e) => { x0.current = e.clientX; }} onPointerUp={(e) => { const d = e.clientX - (x0.current ?? e.clientX); x0.current = null; if (!zoom && Math.abs(d) > 60) move(d < 0 ? 1 : -1); }}>{zoom ? <Image src={p.url} alt={p.alt} width={p.width} height={p.height} className="max-w-none" unoptimized /> : <Image key={p.id} src={p.url} alt={p.alt} fill sizes="100vw" draggable={false} className="page-in object-contain" />}</div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 px-4 py-4 text-[#c4c9d2] sm:px-6"><div><h3 className="editorial text-2xl !text-[#f5f5f7]">{p.title}</h3><p className="text-sm">{p.alt}</p></div>{p.exif && Object.keys(p.exif).length > 0 ? <dl className="tech flex flex-wrap gap-x-5">{Object.entries(p.exif).map(([k, v]) => <div key={k}><dt className="sr-only">{k}</dt><dd>{v}</dd></div>)}</dl> : <p className="text-sm">{p.sample ? "AI-generated sample, so it has no camera data." : "No camera data was saved with this photograph."}</p>}</div>
      </div>}
    </Dialog>
  );
}
