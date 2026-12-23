import type { Metadata } from "next";
import { DimHero } from "@/components/dimensions/DimHero";
import { NextDimension } from "@/components/dimensions/NextDimension";
import { LabIndex } from "@/components/laboratory/LabIndex";
export const metadata: Metadata = { title: "Engineering", description: "Interactive computer science laboratories: algorithms, data structures, operating systems, architecture, databases and distributed systems.", alternates: { canonical: "/engineering" } };
export default function Engineering() {
  return (
    <>
      <DimHero id="engineering"><p>The best way I know to understand a system is to run it slowly. These seven laboratories are working simulations: change the input, step through, break something.</p><p className="mt-4 text-base text-mute">The object here is a cube in five dimensions, rotated in 5D and projected into three.</p></DimHero>
      <section className="solid relative py-16 md:py-28" aria-label="Laboratories"><div className="wrap"><h2 className="mb-10 text-[clamp(2.25rem,5vw,4.5rem)]">Laboratories</h2><LabIndex group="engineering" /></div></section>
      <NextDimension from="engineering" />
    </>
  );
}
