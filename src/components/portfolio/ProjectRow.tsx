import Link from "next/link";
import type { Project, ProjectStatus } from "@/types/content";
const mark: Record<ProjectStatus, string> = { Completed: "bg-fg", "In Development": "bg-accent", Prototype: "border border-fg", Concept: "border border-mute" };
export function Status({ status }: { status: ProjectStatus }) {
  return <span className="inline-flex items-center gap-2.5 text-[0.9375rem] text-fg2"><span aria-hidden className={`size-2 rounded-full ${mark[status]}`} />{status}</span>;
}
export function ProjectRow({ p }: { p: Project }) {
  return (
    <li className="border-b border-line">
      <Link href={`/projects/${p.slug}`} className="group grid gap-3 py-7 md:grid-cols-12 md:items-baseline md:gap-8 md:py-9">
        <h3 className="text-[clamp(1.6rem,3vw,2.75rem)] transition-transform duration-500 group-hover:translate-x-2 md:col-span-6">{p.title}</h3>
        <p className="max-w-[52ch] md:col-span-4">{p.summary}</p>
        <div className="md:col-span-2 md:text-right"><Status status={p.status} /></div>
      </Link>
    </li>
  );
}
