import { useState } from "react";
import { projects } from "../data/portfolio";
import type { Project } from "../data/types";
import { ProjectModal } from "../components/ProjectModal";
import "./projects.css";

export function Projects() {
  const [active, setActive] = useState<Project | null>(null);
  return (
    <section className="section projects" id="projects" aria-labelledby="projects-heading">
      <div className="container container--wide">
        <div className="projects__head reveal">
          <div>
            <p className="eyebrow">Selected work</p>
            <h2 className="projects__title" id="projects-heading">Case studies</h2>
          </div>
          <a className="projects__all" href="https://github.com/udaysaireddy18" target="_blank" rel="noreferrer noopener">Click to see all &gt;</a>
        </div>

        <div className="projects__grid">
          {projects.map((p, i) => (
            <article className={`pcard reveal ${i === 0 ? "pcard--featured" : ""}`} key={p.id} style={{ ["--reveal-delay" as string]: `${i * 90}ms` }}>
              <button className="pcard__media" onClick={() => setActive(p)} aria-label={`Open ${p.name} case study`}>
                <div className="pcard__art">
                  <div className="pcard__browser">
                    <div className="pcard__browser-top">
                      <span/><span/><span/>
                      <div className="pcard__url">sharex.app</div>
                    </div>
                    <div className="pcard__screen">
                      <div className="pcard__ui-left">
                        <div className="pcard__ui-brand">SX</div>
                        <div className="pcard__ui-line" />
                        <div className="pcard__ui-line short" />
                        <div className="pcard__ui-line" />
                      </div>
                      <div className="pcard__ui-main">
                        <div className="pcard__ui-hero">
                          <div className="pcard__ui-big">Share files.<br/><em>Study smarter.</em></div>
                          <div className="pcard__ui-pill">AI-powered</div>
                        </div>
                        <div className="pcard__ui-cards">
                          <div className="pcard__ui-card"><span>01</span>Secure sharing</div>
                          <div className="pcard__ui-card"><span>02</span>AI summaries</div>
                          <div className="pcard__ui-card"><span>03</span>Token access</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="pcard__float pcard__float--a">AI study</div>
                  <div className="pcard__float pcard__float--b">secure</div>
                </div>
              </button>
              <div className="pcard__body">
                <div className="pcard__meta">
                  <span className="pcard__tag">Product</span>
                  <span className="pcard__year">{p.year}</span>
                </div>
                <h3 className="pcard__name">{p.name}</h3>
                <p className="pcard__desc">{p.tagline}. {p.summary}</p>
                <div className="pcard__chips">
                  {p.technologies.slice(0,5).map(t => <span key={t} className="pcard__chip">{t}</span>)}
                </div>
                <div className="pcard__actions">
                  <button className="pill pill--solid" onClick={() => setActive(p)}>Read case study</button>
                  {p.demo && <a className="pill pill--ghost" href={p.demo} target="_blank" rel="noreferrer noopener">Live demo</a>}
                </div>
              </div>
            </article>
          ))}

          <article className="pcard pcard--more reveal">
            <div className="pcard__more-inner">
              <p className="pcard__more-hand">more coming soon...</p>
              <h3 className="pcard__name">More projects on the way</h3>
              <p className="pcard__desc">I&rsquo;m building and learning in public. New case studies will land here as they ship.</p>
              <a className="pill pill--ghost" href="https://github.com/udaysaireddy18" target="_blank" rel="noreferrer noopener">See GitHub &rarr;</a>
            </div>
          </article>
        </div>
      </div>
      <ProjectModal project={active} onClose={() => setActive(null)} />
    </section>
  );
}