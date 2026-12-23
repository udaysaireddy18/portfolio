import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CircleDot, Layers, Sparkles } from "lucide-react";
import { GithubIcon } from "@/components/ui/BrandIcons";
import LazyCore from "@/components/three/LazyCore";
import AskUdayButton from "@/components/ai/AskUdayButton";
import { dimensionById } from "@/config/portfolio";
import { getPublicProjects } from "@/lib/database/content";
import { statusClass } from "@/lib/status";
import type { ProjectStatus } from "@/types/content";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Innovation — Ideas taken seriously enough to build",
  description:
    "Projects by Medapati Uday Sai Reddy: ShareX, AR/3D Campus Navigator, SafeRoad AI, Matrix Operating System, Bank Management System and Personal Finance Insights — each with an honest status.",
  alternates: { canonical: "/innovation" },
};

const dim = dimensionById.innovation;

const STATUS_LEGEND: { status: ProjectStatus; meaning: string }[] = [
  { status: "Completed", meaning: "Finished and delivered, with a public repository or demo where available." },
  { status: "In Development", meaning: "Active work in progress — features and verification are still evolving." },
  { status: "Prototype", meaning: "An experimental build exists to test the idea." },
  { status: "Concept", meaning: "Design and proposed architecture only — no public build yet. Demos use synthetic data." },
];

export default async function InnovationPage() {
  const projects = await getPublicProjects();
  const featured = projects.find((p) => p.featured) ?? projects[0];
  const archive = projects.filter((p) => p.slug !== featured?.slug);

  return (
    <>
      <section className="dim-hero" aria-labelledby="innovation-title">
        <div className="site-container dim-hero-grid">
          <div className="dim-hero-copy">
            <p className="eyebrow">Dimension {dim.number} · Innovation</p>
            <h1 className="dim-hero-title" id="innovation-title">
              Ideas taken seriously <br />
              <span className="serif-italic">enough to build.</span>
            </h1>
            <p className="dim-hero-lead">
              A project exhibition with honest labels. Each entry states what it actually is today — completed project,
              active work in progress or concept — and links only to repositories and demos that exist.
            </p>
            <div className="dim-hero-actions">
              <Link href="/innovation#exhibition" className="btn btn-primary">
                View the exhibition <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <AskUdayButton prompt="Show me his best project." className="btn btn-ghost">
                <Sparkles size={15} aria-hidden="true" /> Ask about projects
              </AskUdayButton>
            </div>
            <dl className="dim-hero-facts">
              <div>
                <dt className="mono-label">Featured</dt>
                <dd>{featured?.title ?? "ShareX"}</dd>
              </div>
              <div>
                <dt className="mono-label">In exhibition</dt>
                <dd>{projects.length} projects · honest statuses</dd>
              </div>
              <div>
                <dt className="mono-label">Code</dt>
                <dd>
                  <a href="https://github.com/udaysaireddy18" target="_blank" rel="noopener noreferrer" className="inline-link">
                    github.com/udaysaireddy18 <ArrowUpRight size={12} aria-hidden="true" />
                  </a>
                </dd>
              </div>
            </dl>
          </div>
          <div className="dim-hero-visual">
            <div className="dim-hero-core">
              <LazyCore
                variant="innovation"
                showRings
                showParticles
                interactive
                label="Expanding network — an interactive knot of connected project nodes"
              />
            </div>
            <div className="dim-hero-core-meta">
              <span className="mono-label">Expanding network</span>
              <span className="mono-label">Drag to rotate</span>
            </div>
          </div>
        </div>
      </section>

      {/* Featured */}
      {featured && (
        <section className="dim-section" id="featured" aria-labelledby="feat-title">
          <div className="site-container">
            <article className="featured-project" data-reveal>
              <div className="featured-project-copy">
                <div className="featured-project-top">
                  <span className={`status-pill ${statusClass(featured.status)}`}>
                    <CircleDot size={11} aria-hidden="true" /> {featured.status}
                  </span>
                  <span className="tag">Featured project · {featured.category}</span>
                </div>
                <h2 className="featured-project-title" id="feat-title">
                  Share<span className="serif-italic">X</span>
                </h2>
                <p className="featured-project-tagline">{featured.tagline}</p>
                <p className="featured-project-summary">{featured.summary}</p>
                <ul className="featured-project-notes">
                  <li>Secure file sharing and receiving with a Supabase-backed Express API</li>
                  <li>Vanilla HTML/CSS/JS pages for auth, upload, files, share, receive and AI study</li>
                  <li>AI-assisted study layer built around PDF text extraction and the OpenAI SDK</li>
                </ul>
                <div className="featured-project-stack">
                  {featured.stack.map((s) => (
                    <span className="tag" key={s}>{s}</span>
                  ))}
                </div>
                <div className="featured-project-actions">
                  <Link href={`/projects/${featured.slug}`} className="btn btn-primary">
                    Open case study <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                  {featured.github && (
                    <a href={featured.github} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                      <GithubIcon size={15} /> Repository
                    </a>
                  )}
                  {featured.demo && (
                    <a href={featured.demo} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                      Demo (work in progress) <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                  )}
                </div>
                <p className="featured-project-evidence">{featured.evidenceNote}</p>
              </div>
              <div className="featured-project-panel" aria-hidden="true">
                <div className="fp-window">
                  <div className="fp-window-bar">
                    <span /><span /><span />
                    <p className="mono-label">sharex / request lifecycle</p>
                  </div>
                  <div className="fp-flow">
                    {[
                      ["Browser UI", "HTML · CSS · JS"],
                      ["Express API", "auth · multer"],
                      ["Supabase Storage", "sharex-files bucket"],
                      ["Supabase Postgres", "files + shares"],
                      ["AI Study layer", "pdf-parse + OpenAI SDK"],
                    ].map(([title, sub], i) => (
                      <div className="fp-flow-row" key={title}>
                        <span className="fp-flow-num mono-label">0{i + 1}</span>
                        <div>
                          <strong>{title}</strong>
                          <small>{sub}</small>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="fp-window-foot">
                    <span className="status-dot" /> Work in progress · case study includes a workflow simulator
                  </div>
                </div>
              </div>
            </article>
          </div>
        </section>
      )}

      {/* Archive */}
      <section className="dim-section dim-section-alt" id="exhibition" aria-labelledby="archive-title">
        <div className="site-container">
          <div className="dim-section-head" data-reveal>
            <div>
              <p className="eyebrow">Archive · {archive.length} projects</p>
              <h2 className="dim-title" id="archive-title">
                The rest of <span className="serif-italic">the workshop.</span>
              </h2>
            </div>
            <p className="dim-section-note">
              Completed course projects, work in progress and ideas still on paper — each labelled truthfully.
            </p>
          </div>

          <div className="project-grid">
            {archive.map((p, i) => (
              <article key={p.slug} className="project-card" data-reveal style={{ "--reveal-delay": `${i * 70}ms` } as React.CSSProperties}>
                <div className="project-card-top">
                  <span className={`status-pill ${statusClass(p.status)}`}>
                    <CircleDot size={11} aria-hidden="true" /> {p.status}
                  </span>
                  <span className="mono-label">{p.category}</span>
                </div>
                <h3 className="project-card-title">{p.title}</h3>
                <p className="project-card-tagline">{p.tagline}</p>
                <p className="project-card-summary">{p.summary}</p>
                <div className="project-card-stack">
                  {p.stack.slice(0, 4).map((s) => (
                    <span className="tag" key={s}>{s}</span>
                  ))}
                </div>
                <div className="project-card-foot">
                  <Link href={`/projects/${p.slug}`} className="text-link">
                    Case study <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                  <span className="project-card-links">
                    {p.github && (
                      <a href={p.github} target="_blank" rel="noopener noreferrer" className="inline-link">
                        <GithubIcon size={13} /> Code
                      </a>
                    )}
                    {p.demo && (
                      <a href={p.demo} target="_blank" rel="noopener noreferrer" className="inline-link">
                        Live demo <ArrowUpRight size={12} aria-hidden="true" />
                      </a>
                    )}
                    {!p.github && !p.demo && <span className="project-card-nolink">No public repo linked yet</span>}
                  </span>
                </div>
              </article>
            ))}
          </div>

          <div className="status-legend" data-reveal>
            <p className="eyebrow">How to read the labels</p>
            <dl>
              {STATUS_LEGEND.map((s) => (
                <div key={s.status}>
                  <dt>
                    <span className={`status-pill ${statusClass(s.status)}`}>
                      <CircleDot size={11} aria-hidden="true" /> {s.status}
                    </span>
                  </dt>
                  <dd>{s.meaning}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="dim-next">
        <div className="site-container dim-narrow">
          <Link href="/perspective" className="next-dim-link">
            <span className="next-dim-num">04</span>
            <span className="next-dim-text">
              <strong>Next dimension · Perspective</strong>
              <small>Photography, a camera model and a light simulator</small>
            </span>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link href="/labs" className="next-dim-link next-dim-secondary">
            <span className="next-dim-num"><Layers size={18} aria-hidden="true" /></span>
            <span className="next-dim-text">
              <strong>Or open the interactive labs</strong>
              <small>Algorithms, AI and computer graphics run live in your browser</small>
            </span>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
