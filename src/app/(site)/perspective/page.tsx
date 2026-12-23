import type { Metadata } from "next";
import { DimHero } from "@/components/dimensions/DimHero";
import { NextDimension } from "@/components/dimensions/NextDimension";
import { Gallery } from "@/components/perspective/Gallery";
import { Compare } from "@/components/perspective/Compare";
import { LensEntry } from "@/components/perspective/LensEntry";
import Exposure from "@/components/perspective/Exposure";
import { getContent } from "@/services/content";
export const metadata: Metadata = { title: "Perspective", description: "A photography gallery, a before-and-after comparison and an interactive camera exposure simulator.", alternates: { canonical: "/perspective" } };
export default async function Perspective() {
  const { photos, photoCategories } = await getContent(), pair = photos.find((p) => p.editedFromUrl);
  return (
    <>
      <DimHero id="perspective"><p className="mb-8">Photography is how I practise attention. The lens opens onto the gallery.</p><LensEntry /></DimHero>
      <Gallery photos={photos} categories={photoCategories} />
      {pair && <section className="solid relative py-20 md:py-32" aria-labelledby="edit"><div className="wrap grid gap-10 lg:grid-cols-[1fr_2.4fr]"><div><h2 id="edit" className="text-[clamp(2rem,4vw,3.5rem)]">Before the edit</h2><p className="mt-5 max-w-sm">A camera records a flat file. Contrast, colour and exposure decide what the frame is about. Drag across the picture.</p></div><Compare photo={pair} /></div></section>}
      <section className="solid relative pb-24 md:pb-36" aria-labelledby="exposure"><div className="wrap"><h2 id="exposure" className="text-[clamp(2.25rem,5vw,4.5rem)]">Take the picture</h2><p className="mb-10 mt-5 max-w-2xl text-lg">Six settings and one night scene. The blur, trails, noise and brightness follow the optics of a full-frame camera; the scene itself is drawn by a shader.</p><Exposure /></div></section>
      <NextDimension from="perspective" />
    </>
  );
}
