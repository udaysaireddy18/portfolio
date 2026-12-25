import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import type { Project } from "@/types/content";
import { showcaseFor } from "@/config/project-showcase";
import { ArchitectureDiagram } from "./ArchitectureDiagram";
import { Icon } from "@/components/ui";

export function InnovationShowcase({ projects }: { projects: Project[] }) {
  return (
    <div className="ach-shell">
      <p className="ach-eyebrow"><span className="ach-dot" aria-hidden /> Portfolio · {String(projects.length).padStart(2, "0")}</p>
      <h2 id="projects-title" className="ach-heading">Selected <span>projects</span></h2>
      {projects.map((p, i) => {
        const s = showcaseFor(p);
        const href = `/projects/${p.slug}`;
        return (
          <article key={p.slug} className="product" style={{ "--ach-a": s.tone[0], "--ach-b": s.tone[1] } as CSSProperties}>
            <div className="product-layout">
              <Link className="product-stage" href={href} aria-label={`Explore ${p.title}`}>
                <div className="product-browser">
                  <span aria-hidden>● ● ●</span>
                  {s.cover && <Image src={s.cover} alt={s.coverAlt} width={1280} height={800} sizes="(min-width: 960px) 50vw, 94vw" />}
                </div>
                <span className="product-launch"><Icon name="arrow" /></span>
              </Link>
              <div className="product-info">
                <p className="ach-kicker">{String(i + 1).padStart(2, "0")} &nbsp; / &nbsp; {s.kicker}</p>
                <h3>{p.title}</h3>
                <p className="text-fg2">{s.caption}</p>
                <ul className="my-6 flex flex-wrap gap-2">{s.highlights.map(h => <li key={h} className="rounded-full border border-line px-3 py-1 text-xs text-fg2">{h}</li>)}</ul>
                <div className="flex flex-wrap items-center gap-4">
                  <Link className="btn btn-solid" href={href}>Case study <Icon name="arrow" size={16} /></Link>
                  {p.demo && <a href={p.demo} className="inline-flex min-h-11 items-center gap-2 text-sm hover:underline" target="_blank" rel="noopener noreferrer">Live app <Icon name="external" size={14} /></a>}
                  {p.github && <a href={p.github} className="inline-flex min-h-11 items-center gap-2 text-sm hover:underline" target="_blank" rel="noopener noreferrer">GitHub <Icon name="external" size={14} /></a>}
                </div>
              </div>
            </div>
            <details className="product-details">
              <summary>Inside {p.title} · Architecture &amp; stack <Icon name="plus" /></summary>
              <div className="grid items-center gap-8 pb-8 lg:grid-cols-2">
                <div>
                  <p className="ach-kicker">{p.status}</p>
                  <p className="my-4 text-xl">{p.summary}</p>
                  <p className="text-mute">{p.statusNote}</p>
                  <p className="mt-6 text-sm">{p.stack.join(" · ")}</p>
                </div>
                <ArchitectureDiagram arch={p.architecture} title={p.title} />
              </div>
            </details>
          </article>
        );
      })}
    </div>
  );
}
