import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import type { Project } from "@/types/content";
import { showcaseFor } from "@/config/project-showcase";
import { ArchitectureDiagram } from "./ArchitectureDiagram";
import { Icon } from "@/components/ui";

const statusKey = (status: Project["status"]) => status.toLowerCase().replace(/\s+/g, "-");

export function InnovationShowcase({ projects }: { projects: Project[] }) {
  const total = String(projects.length).padStart(2, "0");
  return (
    <div className="inn-shell">
      <header className="inn-head">
        <div>
          <p className="inn-eyebrow"><span className="inn-dot" aria-hidden /> Selected work · {total} {projects.length === 1 ? "project" : "projects"}</p>
          <h2 id="projects-title" className="inn-heading">Built to be <span>useful.</span></h2>
        </div>
        <p className="inn-lede">
          {projects.length === 2
            ? "Two working products: one helps students share and study course material; the other keeps a festival in everyone's pocket when the signal drops."
            : "Working software built end to end, from the interface down to the data model."}
        </p>
      </header>

      <div className="inn-list">
        {projects.map((p, i) => {
          const s = showcaseFor(p);
          const tone = { "--inn-a": s.tone[0], "--inn-b": s.tone[1] } as CSSProperties;
          return (
            <article key={p.slug} className="inn-project" style={tone} aria-labelledby={`project-${p.slug}`}>
              <div className="inn-cover">
                <div className="inn-visual">
                  {s.cover ? (
                    <Image
                      src={s.cover}
                      alt={s.coverAlt}
                      fill
                      sizes="(min-width: 110rem) 104rem, 100vw"
                      priority={i === 0}
                      className="inn-cover-img"
                    />
                  ) : (
                    <span className="inn-cover-fallback" aria-hidden />
                  )}
                  <span className="inn-cover-shade" aria-hidden />

                  <div className="inn-cover-top">
                    <span className="inn-index">{String(i + 1).padStart(2, "0")} / {total}</span>
                    <span className="inn-kicker">{s.kicker}</span>
                  </div>

                  <div className="inn-caption">
                    <div className="inn-caption-head">
                      <span className="inn-status" data-status={statusKey(p.status)}>
                        <span aria-hidden />{p.status}
                      </span>
                    </div>
                    <h3 id={`project-${p.slug}`} className="inn-title">
                      <Link href={`/projects/${p.slug}`}>{p.title}</Link>
                    </h3>
                    <p className="inn-tagline">{s.caption}</p>
                    <ul className="inn-chips" aria-label={`${p.title} highlights`}>
                      {s.highlights.map((h) => <li key={h}>{h}</li>)}
                    </ul>
                    <div className="inn-actions">
                      <Link href={`/projects/${p.slug}`} className="inn-btn inn-btn-solid">
                        Read the case study <Icon name="arrow" size={16} />
                      </Link>
                      {p.demo && (
                        <a href={p.demo} target="_blank" rel="noreferrer noopener" className="inn-btn">
                          Open live app <Icon name="external" size={14} />
                          <span className="sr-only"> for {p.title} (opens in a new tab)</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className={`inn-detail${i % 2 ? " inn-detail-rev" : ""}`}>
                <div className="inn-about">
                  <p className="inn-eyebrow">About {p.title}</p>
                  <p className="inn-summary">{p.summary}</p>
                  <p className="inn-note">{p.statusNote}</p>
                  {p.github && (
                    <div className="inn-links">
                      <a className="link" href={p.github} target="_blank" rel="noreferrer noopener">
                        Source on GitHub <Icon name="external" size={13} />
                        <span className="sr-only"> for {p.title} (opens in a new tab)</span>
                      </a>
                    </div>
                  )}
                  <dl className="inn-stack">
                    <dt>Built with</dt>
                    <dd>{p.stack.join(" · ")}</dd>
                  </dl>
                </div>
                <div className="inn-arch">
                  <div className="inn-arch-head">
                    <p className="inn-eyebrow">Architecture</p>
                    <p className="inn-arch-hint">Select a part to see how it connects.</p>
                  </div>
                  <ArchitectureDiagram arch={p.architecture} title={p.title} />
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
