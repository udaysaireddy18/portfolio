import type { Metadata } from "next";
import { getContent } from "@/services/content";
import { ProjectRow } from "@/components/portfolio/ProjectRow";
export const revalidate = 3600;
export const metadata: Metadata = { title: "Projects", description: "Case studies for ShareX and ColoursFlux by Uday Sai Reddy.", alternates: { canonical: "/projects" } };
export default async function Projects() {
  const { projects } = await getContent();
  return (
    <div className="wrap pb-24 pt-32 md:pt-44">
      <h1 className="hero-type text-[min(15vw,10rem)]">Projects</h1>
      <p className="mt-6 max-w-[52ch] text-lg">Explore the ShareX and ColoursFlux case studies, architecture and live apps.</p>
      <ul className="mt-14 border-t border-line">{projects.map((p) => <ProjectRow key={p.slug} p={p} />)}</ul>
    </div>
  );
}
