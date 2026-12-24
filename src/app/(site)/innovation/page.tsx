import type { Metadata } from "next";
import { getContent } from "@/services/content";
import { DimHero } from "@/components/dimensions/DimHero";
import { NextDimension } from "@/components/dimensions/NextDimension";
import { InnovationShowcase } from "@/components/portfolio/InnovationShowcase";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Innovation",
  description: "Projects by Uday Sai Reddy: ShareX, an AI study workspace for sharing course files, and ColoursFlux, an offline-first festival companion.",
  alternates: { canonical: "/innovation" },
};

export default async function Innovation() {
  const { projects } = await getContent();
  return (
    <>
      <DimHero id="innovation">
        <p>I build products end to end, from the interface down to the data. Follow a file through ShareX, then step into ColoursFlux, a festival companion that keeps working when the signal drops.</p>
      </DimHero>
      <section id="projects" className="solid relative border-t border-line py-16 md:py-28" aria-labelledby="projects-title">
        <div className="wrap">
          <InnovationShowcase projects={projects} />
        </div>
      </section>
      <NextDimension from="innovation" />
    </>
  );
}
