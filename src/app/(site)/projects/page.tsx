import type { Metadata } from "next";
import { getContent } from "@/services/content";
import { ProjectRow } from "@/components/portfolio/ProjectRow";
import { Archive } from "@/components/portfolio/Archive";
export const revalidate = 3600;
export const metadata: Metadata = { title: "Projects", description: "Every project by Uday Sai Reddy with an accurate status.", alternates: { canonical: "/projects" } };
export default async function Projects() {
  const { projects, archive } = await getContent();
  return (
    <div className="wrap pb-24 pt-32 md:pt-44">
      <h1 className="hero-type text-[min(15vw,10rem)]">Projects</h1>
      <p className="mt-6 max-w-[52ch] text-lg">Completed means finished and public. Prototype means it runs but has no public source. Concept means the idea and a demonstration exist, not a product.</p>
      <ul className="mt-14 border-t border-line">{projects.map((p) => <ProjectRow key={p.slug} p={p} />)}</ul>
      <Archive items={archive} />
    </div>
  );
}
