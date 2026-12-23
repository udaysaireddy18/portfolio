import type { Metadata } from "next";
import Link from "next/link";
import { getContent } from "@/services/content";
import { DimHero } from "@/components/dimensions/DimHero";
import { NextDimension } from "@/components/dimensions/NextDimension";
import { Status } from "@/components/portfolio/ProjectRow";
import { ArchitectureDiagram } from "@/components/portfolio/ArchitectureDiagram";
export const revalidate = 3600;
export const metadata: Metadata = { title: "Innovation", description: "Explore ShareX, a file-sharing platform with AI study tools for students.", alternates: { canonical: "/innovation" } };
export default async function Innovation() {
  const { projects } = await getContent();
  return (
    <>
      <DimHero id="innovation"><p>I built ShareX to help students share course materials and study them in one place. Follow a PDF from upload to inbox, then see how the study tools turn it into answers.</p></DimHero>
      <div className="solid relative py-16 md:py-28"><div className="wrap">
        <h2 className="sr-only">Featured project</h2>
        {projects.map((p, i) => (
          <article key={p.slug} className="grid gap-10 border-t border-line py-14 lg:grid-cols-12 lg:gap-14 lg:py-24">
            <div className={i % 2 ? "lg:order-2 lg:col-span-5" : "lg:col-span-5"}>
              <Status status={p.status} />
              <h3 className="mt-4 text-[clamp(2.25rem,5vw,4.75rem)]"><Link href={`/projects/${p.slug}`} className="hover:text-accent">{p.title}</Link></h3>
              <p className="mt-5 text-lg">{p.summary}</p>
              <p className="mt-4 text-[0.9375rem] text-mute">{p.stack.join(", ")}</p>
              <Link href={`/projects/${p.slug}`} className="link mt-5 inline-flex min-h-11 items-center font-display">Case study<span className="sr-only">: {p.title}</span></Link>
            </div>
            <div className="rise lg:col-span-7"><ArchitectureDiagram arch={p.architecture} title={p.title} /></div>
          </article>
        ))}
      </div></div>
      <NextDimension from="innovation" />
    </>
  );
}
