import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Binary,
  CircleDot,
  Cpu,
  Database,
  FlaskConical,
  GitBranch,
  Layers,
  Network,
  Workflow,
} from "lucide-react";
import LazyCore from "@/components/three/LazyCore";
import AskUdayButton from "@/components/ai/AskUdayButton";
import { dimensionById } from "@/config/portfolio";
import { getPublicProjects } from "@/lib/database/content";
import { statusClass } from "@/lib/status";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Engineering — Computer science, made visible",
  description:
    "The Engineering dimension of Medapati Uday Sai Reddy: interactive browser labs for algorithms, data structures, operating systems, computer architecture, databases and distributed systems.",
  alternates: { canonical: "/engineering" },
};

const dim = dimensionById.engineering;

const LAB_GROUPS = [
  {
    id: "sorting",
    label: "Algorithms & complexity",
    icon: Binary,
    blurb: "Bubble, selection, insertion, merge and quick sort step through comparisons and swaps; binary search halves a sorted array with a live comparison count.",
    inside: ["5 sorting algorithms", "Comparison & swap counters", "Binary search step trace"],
    href: "/labs?tab=engineering#sorting",
  },
  {
    id: "data-structures",
    label: "Data structures",
    icon: Layers,
    blurb: "Push and pop a stack, enqueue and dequeue a queue, then convert an infix expression to postfix with the shunting-yard algorithm and evaluate it.",
    inside: ["Stack & queue traces", "Bracket matching", "Infix → postfix → evaluate"],
    href: "/labs?tab=engineering#data-structures",
  },
  {
    id: "graphs",
    label: "Graph traversal & shortest paths",
    icon: Network,
    blurb: "Run BFS, DFS, Dijkstra and A* across a weighted teaching graph with selectable start and goal, and compare the settled order with the cheapest route.",
    inside: ["BFS / DFS / Dijkstra / A*", "Live distance table", "Admissible heuristic explanation"],
    href: "/labs?tab=engineering#graphs",
  },
  {
    id: "os",
    label: "Operating systems",
    icon: Workflow,
    blurb: "Compare FCFS, SJF, priority and Round Robin scheduling on editable sample processes, then simulate FIFO, LRU and Optimal page replacement.",
    inside: ["Gantt chart + averages", "Editable arrival / burst / priority", "FIFO · LRU · Optimal page faults"],
    href: "/labs?tab=engineering#operating-systems",
  },
  {
    id: "architecture",
    label: "Computer architecture",
    icon: Cpu,
    blurb: "Watch a tiny accumulator CPU fetch, decode and execute one instruction per clock — including a jump that turns instructions into a loop — then wire logic gates by hand.",
    inside: ["Fetch → decode → execute", "Register change highlights", "AND / OR / XOR / NAND / NOR / NOT"],
    href: "/labs?tab=engineering#architecture",
  },
  {
    id: "databases",
    label: "Database systems",
    icon: Database,
    blurb: "Run SELECT, WHERE, JOIN, GROUP BY and HAVING against three small relations and see the exact SQL side by side with its tabular result and the idea behind normalisation.",
    inside: ["Three synthetic relations", "Join & aggregate results", "1NF / 2NF / 3NF cards"],
    href: "/labs?tab=engineering#databases",
  },
  {
    id: "distributed",
    label: "Distributed systems",
    icon: GitBranch,
    blurb: "Add and remove nodes on a consistent-hashing ring with virtual nodes, and count exactly how many sample keys move when one machine joins.",
    inside: ["Hash ring visualisation", "Virtual node slider", "Keys moved on join"],
    href: "/labs?tab=engineering#distributed-systems",
  },
] as const;

export default async function EngineeringPage() {
  const projects = await getPublicProjects();
  const related = projects.filter((p) => ["matrix-operating-system", "bank-management-system", "sharex"].includes(p.slug));

  return (
    <>
      <section className="dim-hero" aria-labelledby="engineering-title">
        <div className="site-container dim-hero-grid">
          <div className="dim-hero-copy">
            <p className="eyebrow">Dimension {dim.number} · Engineering</p>
            <h1 className="dim-hero-title" id="engineering-title">
              Computer science, <br />
              <span className="serif-italic">made visible.</span>
            </h1>
            <p className="dim-hero-lead">
              Algorithms, operating systems, architecture and data are easier to understand when you can watch them work.
              This dimension opens the browser labs where every step is computed live — no videos, no pre-rendered
              answers, just real algorithms on clearly labelled synthetic data.
            </p>
            <div className="dim-hero-actions">
              <Link href="/labs?tab=engineering" className="btn btn-primary">
                <FlaskConical size={15} aria-hidden="true" /> Open the Engineering labs
              </Link>
              <AskUdayButton prompt="What is in the engineering lab?" className="btn btn-ghost">
                Ask UDAY.AI about it
              </AskUdayButton>
            </div>
            <dl className="dim-hero-facts">
              <div>
                <dt className="mono-label">Labs</dt>
                <dd>7 interactive engineering simulations</dd>
              </div>
              <div>
                <dt className="mono-label">Languages</dt>
                <dd>C · C++ · Python · JavaScript</dd>
              </div>
              <div>
                <dt className="mono-label">Data</dt>
                <dd>Synthetic teaching data only</dd>
              </div>
            </dl>
          </div>
          <div className="dim-hero-visual">
            <div className="dim-hero-core">
              <LazyCore
                variant="engineering"
                showRings
                showParticles
                interactive
                label="Computational lattice — an interactive three-dimensional lattice of connected points"
              />
            </div>
            <div className="dim-hero-core-meta">
              <span className="mono-label">Computational lattice</span>
              <span className="mono-label">Drag to rotate</span>
            </div>
          </div>
        </div>
      </section>

      <section className="dim-section" aria-labelledby="engineering-labs-title">
        <div className="site-container">
          <div className="dim-section-head" data-reveal>
            <div>
              <p className="eyebrow">01 · The laboratory</p>
              <h2 className="dim-title" id="engineering-labs-title">
                Seven labs. <span className="serif-italic">One idea.</span>
              </h2>
            </div>
            <p className="dim-section-note">
              Each card opens the matching lab in the Engineering track. Every simulation runs on your device and
              restarts cleanly — nothing leaves the browser.
            </p>
          </div>

          <div className="eng-lab-grid">
            {LAB_GROUPS.map((lab, i) => {
              const Icon = lab.icon;
              return (
                <article
                  className="eng-lab-card"
                  key={lab.id}
                  data-reveal
                  style={{ "--reveal-delay": `${i * 55}ms` } as React.CSSProperties}
                >
                  <div className="eng-lab-top">
                    <span className="eng-lab-icon" aria-hidden="true">
                      <Icon size={20} strokeWidth={1.5} />
                    </span>
                    <span className="eng-lab-num mono-label">0{i + 1}</span>
                  </div>
                  <h3 className="eng-lab-title">{lab.label}</h3>
                  <p className="eng-lab-blurb">{lab.blurb}</p>
                  <ul className="eng-lab-list">
                    {lab.inside.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <Link href={lab.href} className="text-link eng-lab-link">
                    Open lab <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="dim-section dim-section-alt" aria-labelledby="engineering-projects-title">
        <div className="site-container">
          <div className="dim-section-head" data-reveal>
            <div>
              <p className="eyebrow">02 · From coursework to code</p>
              <h2 className="dim-title" id="engineering-projects-title">
                Where the labs <span className="serif-italic">show up.</span>
              </h2>
            </div>
            <p className="dim-section-note">
              The labs teach the concepts; these projects apply them. Each keeps its honest status — completed, in
              development or concept.
            </p>
          </div>

          <div className="eng-related-grid">
            {related.map((p, i) => (
              <Link
                href={`/projects/${p.slug}`}
                key={p.slug}
                className="eng-related-card"
                data-reveal
                style={{ "--reveal-delay": `${i * 70}ms` } as React.CSSProperties}
              >
                <span className={`status-pill ${statusClass(p.status)}`}>
                  <CircleDot size={11} aria-hidden="true" /> {p.status}
                </span>
                <h3>{p.title}</h3>
                <p>{p.tagline}</p>
                <span className="text-link">
                  Open case study <ArrowRight size={14} aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>

          <div className="eng-honesty" data-reveal>
            <p className="mono-label">A note on honesty</p>
            <p>
              These labs are educational simulations with fixed, synthetic inputs (for example, five sample processes or
              a six-student dataset). They demonstrate algorithms faithfully, but they are not benchmarks, not the
              projects listed above, and not evidence of production performance. The case studies explain what is
              actually implemented in each project.
            </p>
          </div>
        </div>
      </section>

      <section className="dim-next">
        <div className="site-container dim-narrow">
          <Link href="/innovation" className="next-dim-link">
            <span className="next-dim-num">03</span>
            <span className="next-dim-text">
              <strong>Next dimension · Innovation</strong>
              <small>Projects, case studies and honest statuses</small>
            </span>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link href="/labs?tab=ai" className="next-dim-link next-dim-secondary">
            <span className="next-dim-num">
              <FlaskConical size={18} aria-hidden="true" />
            </span>
            <span className="next-dim-text">
              <strong>Or open the AI labs</strong>
              <small>Neural networks, machine learning, attention and retrieval</small>
            </span>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
