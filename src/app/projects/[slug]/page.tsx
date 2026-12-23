import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CircleDot,
  Database,
  ExternalLink,
  Layers,
  Lightbulb,
  ListChecks,
  Route,
  Sparkles,
} from "lucide-react";
import AskUdayButton from "@/components/ai/AskUdayButton";
import ProjectExperience from "@/components/portfolio/ProjectExperience";
import { GithubIcon } from "@/components/ui/BrandIcons";
import { projects as configProjects } from "@/config/portfolio";
import { getPublicProjects } from "@/lib/database/content";
import { statusClass } from "@/lib/status";
import type { ArchitectureNode } from "@/types/content";

export const revalidate = 60;

export function generateStaticParams() {
  return configProjects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = configProjects.find((p) => p.slug === slug);
  if (!project) return { title: "Project not found" };
  return {
    title: `${project.title} — ${project.tagline}`,
    description: project.summary,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: { title: `${project.title} | The Fifth Dimension`, description: project.summary },
  };
}

const KIND_LABEL: Record<ArchitectureNode["kind"], string> = {
  client: "Client",
  server: "Server",
  data: "Data",
  ai: "AI",
  external: "External",
};

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const projects = await getPublicProjects();
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();

  const index = projects.findIndex((p) => p.slug === project.slug);
  const next = projects[(index + 1) % projects.length];
  const isConcept = project.status === "Concept";

  return (
    <>
      <section className="case-hero" aria-labelledby="case-title">
        <div className="site-container">
          <Link href="/innovation" className="back-link">
            <ArrowLeft size={14} aria-hidden="true" /> Back to the exhibition
          </Link>

          <div className="case-hero-top">
            <div className="case-hero-copy">
              <div className="case-tags">
                <span className={`status-pill ${statusClass(project.status)}`}>
                  <CircleDot size={11} aria-hidden="true" /> {project.status}
                </span>
                <span className="tag">{project.category}</span>
                <span className="tag">{project.year}</span>
              </div>
              <h1 className="case-title" id="case-title">{project.title}</h1>
              <p className="case-tagline">{project.tagline}</p>
              <p className="case-summary">{project.summary}</p>
              <div className="case-actions">
                {project.github && (
                  <a href={project.github} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                    <GithubIcon size={15} /> View repository
                  </a>
                )}
                {project.demo && (
                  <a href={project.demo} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                    Open demo <ExternalLink size={14} aria-hidden="true" />
                  </a>
                )}
                <AskUdayButton prompt={`Explain ${project.title}.`} className="btn btn-ghost">
                  <Sparkles size={15} aria-hidden="true" /> Ask UDAY.AI
                </AskUdayButton>
              </div>
              {!project.github && !project.demo && (
                <p className="case-nolink">
                  {project.status === "Concept"
                    ? "Concept only — there is no public repository or live build linked for this idea yet."
                    : "No public repository or demo is linked for this project yet."}
                </p>
              )}
            </div>

            <aside className="case-facts" aria-label="Project facts">
              <div>
                <span className="mono-label">Status</span>
                <strong>{project.status}</strong>
              </div>
              <div>
                <span className="mono-label">Category</span>
                <strong>{project.category}</strong>
              </div>
              <div>
                <span className="mono-label">Year / stage</span>
                <strong>{project.year}</strong>
              </div>
              <div>
                <span className="mono-label">Evidence</span>
                <p>{project.evidenceNote}</p>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="dim-section case-section" aria-label="Case study">
        <div className="site-container case-grid">
          <article className="case-block" data-reveal>
            <p className="eyebrow">01 · The problem</p>
            <h2>Why it needed to exist</h2>
            <p>{project.problem}</p>
          </article>
          <article className="case-block" data-reveal style={{ "--reveal-delay": "70ms" } as React.CSSProperties}>
            <p className="eyebrow">02 · The solution</p>
            <h2>What it does</h2>
            <p>{project.solution}</p>
          </article>
          <article className="case-block case-block-wide" data-reveal style={{ "--reveal-delay": "120ms" } as React.CSSProperties}>
            <p className="eyebrow">03 · My contribution</p>
            <h2>What I built and how</h2>
            <p>{project.contribution}</p>
            <div className="case-stack" aria-label="Technology stack">
              {project.stack.map((tech) => (
                <span className="tag" key={tech}>{tech}</span>
              ))}
            </div>
          </article>
        </div>
      </section>

      <section className="dim-section dim-section-alt case-experience" aria-label="Interactive demonstration">
        <div className="site-container">
          <div className="dim-section-head" data-reveal>
            <div>
              <p className="eyebrow">04 · Try it</p>
              <h2 className="dim-title">
                {isConcept ? "Explore the idea" : "Walk through the flow"} <span className="serif-italic">interactively.</span>
              </h2>
            </div>
            <p className="dim-section-note">
              {isConcept
                ? "This concept is brought to life with a clearly labelled educational demo. All data shown is synthetic."
                : "A browser-side demonstration of the project's core idea. It is an educational simulation, separate from the production codebase."}
            </p>
          </div>
          <div data-reveal>
            <ProjectExperience experience={project.experience} title={project.title} />
          </div>
        </div>
      </section>

      {/* Architecture */}
      <section className="dim-section" aria-labelledby="arch-title">
        <div className="site-container">
          <div className="dim-section-head" data-reveal>
            <div>
              <p className="eyebrow">05 · Architecture</p>
              <h2 className="dim-title" id="arch-title">
                How the pieces <span className="serif-italic">fit together.</span>
              </h2>
            </div>
            <p className="dim-section-note">{project.architectureNote}</p>
          </div>

          <div className="arch-grid">
            {project.architecture.nodes.map((node, i) => (
              <article className={`arch-node arch-node-${node.kind}`} key={node.id} data-reveal style={{ "--reveal-delay": `${i * 50}ms` } as React.CSSProperties}>
                <div className="arch-node-top">
                  <span className="mono-label">{KIND_LABEL[node.kind]}</span>
                  <span className="arch-node-id mono-label">{node.id}</span>
                </div>
                <h3>{node.label}</h3>
                <p>{node.detail}</p>
              </article>
            ))}
          </div>

          {project.architecture.flow.length > 0 && (
            <div className="arch-flow" data-reveal>
              <p className="eyebrow">Data flow</p>
              <ul>
                {project.architecture.flow.map((f, i) => {
                  const from = project.architecture.nodes.find((n) => n.id === f.from)?.label ?? f.from;
                  const to = project.architecture.nodes.find((n) => n.id === f.to)?.label ?? f.to;
                  return (
                    <li key={`${f.from}-${f.to}-${i}`}>
                      <Route size={14} aria-hidden="true" />
                      <span>{from}</span>
                      <ArrowRight size={13} aria-hidden="true" />
                      <span>{to}</span>
                      {f.label && <small>{f.label}</small>}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* Database */}
      {project.database.length > 0 && (
        <section className="dim-section dim-section-alt" aria-labelledby="db-title">
          <div className="site-container dim-narrow">
            <div className="dim-section-head" data-reveal>
              <div>
                <p className="eyebrow">06 · Data model</p>
                <h2 className="dim-title" id="db-title">
                  Tables &amp; <span className="serif-italic">storage.</span>
                </h2>
              </div>
              <p className="dim-section-note">
                {isConcept ? "Proposed entities for the concept — not deployed." : "Key entities and what each one holds."}
              </p>
            </div>
            <div className="db-list" data-reveal>
              {project.database.map((d) => (
                <div key={d.name} className="db-row">
                  <span className="db-name"><Database size={15} aria-hidden="true" /> {d.name}</span>
                  <p>{d.purpose}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Reflections */}
      <section className="dim-section" aria-labelledby="reflect-title">
        <div className="site-container">
          <div className="dim-section-head" data-reveal>
            <div>
              <p className="eyebrow">07 · Reflections</p>
              <h2 className="dim-title" id="reflect-title">
                Challenges, lessons &amp; <span className="serif-italic">what&apos;s next.</span>
              </h2>
            </div>
          </div>
          <div className="reflect-grid">
            <article className="reflect-card" data-reveal>
              <span className="reflect-icon"><ListChecks size={19} aria-hidden="true" /></span>
              <h3>Challenges</h3>
              <ul className="bullet-list">
                {project.challenges.map((c) => (<li key={c}>{c}</li>))}
              </ul>
            </article>
            <article className="reflect-card" data-reveal style={{ "--reveal-delay": "70ms" } as React.CSSProperties}>
              <span className="reflect-icon"><Lightbulb size={19} aria-hidden="true" /></span>
              <h3>Lessons learned</h3>
              <ul className="bullet-list">
                {project.lessons.map((c) => (<li key={c}>{c}</li>))}
              </ul>
            </article>
            <article className="reflect-card" data-reveal style={{ "--reveal-delay": "140ms" } as React.CSSProperties}>
              <span className="reflect-icon"><Layers size={19} aria-hidden="true" /></span>
              <h3>What&apos;s next</h3>
              <ul className="bullet-list">
                {project.future.map((c) => (<li key={c}>{c}</li>))}
              </ul>
            </article>
          </div>
          <p className="case-evidence-note" data-reveal>
            <strong>Evidence note:</strong> {project.evidenceNote}
          </p>
        </div>
      </section>

      <section className="dim-next">
        <div className="site-container dim-narrow">
          <Link href={`/projects/${next.slug}`} className="next-dim-link">
            <span className="next-dim-num"><ArrowRight size={18} aria-hidden="true" /></span>
            <span className="next-dim-text">
              <strong>Next project · {next.title}</strong>
              <small>{next.tagline}</small>
            </span>
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
