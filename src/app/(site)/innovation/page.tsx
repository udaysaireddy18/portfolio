import type { Metadata } from "next";
import Link from "next/link";
import { getContent } from "@/services/content";
import { DimHero } from "@/components/dimensions/DimHero";
import { NextDimension } from "@/components/dimensions/NextDimension";
import { Status } from "@/components/portfolio/ProjectRow";
import { Archive } from "@/components/portfolio/Archive";
import { ArchitectureDiagram } from "@/components/portfolio/ArchitectureDiagram";
export const revalidate = 3600;
export const metadata: Metadata = { title: "Innovation", description: "Featured projects by Uday Sai Reddy, with their real status, architecture and working demonstrations.", alternates: { canonical: "/innovation" } };
export default async function Innovation() {
  const { projects, archive } = await getContent();
  return (
    <>
      <DimHero id="innovation"><p>Things I have built, am building, or want to build. Each one says which. Open a project for the problem, the architecture and something you can operate.</p></DimHero>
      <div className="solid relative py-16 md:py-28"><div className="wrap">
        <h2 className="sr-only">Featured projects</h2>
        {projects.filter((p) => p.featured).map((p, i) => (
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
        <Link href="/projects" className="link inline-flex min-h-11 items-center font-display">All projects, including concepts</Link>
        <div id="archive" className="scroll-mt-20"><Archive items={archive} /></div>
      </div></div>
      <NextDimension from="innovation" />
    </>
  );
}
