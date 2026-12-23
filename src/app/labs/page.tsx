import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Brain, Boxes, Cpu, FlaskConical } from "lucide-react";
import LabsWorkbench from "@/components/labs/LabsWorkbench";

export const metadata: Metadata = {
  title: "Interactive Labs — Engineering, AI & Computer Graphics",
  description:
    "Run computer-science laboratories in your browser: sorting and searching, data structures, graphs, OS scheduling, CPU architecture, databases, distributed hashing, neural networks, classical ML, attention, ray tracing, fractals and rasterization.",
  alternates: { canonical: "/labs" },
};

export default function LabsPage() {
  return (
    <>
      <section className="dim-hero labs-hero" id="labs-top" aria-labelledby="labs-title">
        <div className="site-container">
          <div className="dim-hero-copy">
            <p className="eyebrow">
              <FlaskConical size={13} aria-hidden="true" /> Interactive laboratories
            </p>
            <h1 className="dim-hero-title" id="labs-title">
              Computer science, <br />
              <span className="serif-italic">made visible.</span>
            </h1>
            <p className="dim-hero-lead">
              Sixteen browser labs across three tracks. Every simulation is computed live from real algorithms — nothing
              is pre-recorded and every dataset is synthetic teaching data, clearly labelled.
            </p>
            <div className="dim-hero-actions">
              <Link href="/labs?tab=engineering#labs-top" className="btn btn-primary">
                <Cpu size={15} aria-hidden="true" /> Engineering track
              </Link>
              <Link href="/labs?tab=ai#labs-top" className="btn btn-ghost">
                <Brain size={15} aria-hidden="true" /> AI track
              </Link>
              <Link href="/labs?tab=graphics#labs-top" className="btn btn-ghost">
                <Boxes size={15} aria-hidden="true" /> Graphics track
              </Link>
            </div>
            <dl className="dim-hero-facts">
              <div>
                <dt className="mono-label">Engineering</dt>
                <dd>7 labs · algorithms to distributed systems</dd>
              </div>
              <div>
                <dt className="mono-label">AI</dt>
                <dd>6 labs · from gradient descent to retrieval</dd>
              </div>
              <div>
                <dt className="mono-label">Graphics</dt>
                <dd>3 labs · rays, fractals and rasterization</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="dim-section labs-section" aria-label="Laboratory tracks">
        <div className="site-container">
          <Suspense
            fallback={
              <div className="lab-card lab-loading" role="status" aria-live="polite">
                <span className="core-loading-orb" aria-hidden="true" />
                <span className="mono-label">Preparing the laboratories.</span>
              </div>
            }
          >
            <LabsWorkbench />
          </Suspense>
        </div>
      </section>

      <section className="dim-next">
        <div className="site-container dim-narrow">
          <Link href="/engineering" className="next-dim-link">
            <span className="next-dim-num">02</span>
            <span className="next-dim-text">
              <strong>Dimension 02 · Engineering</strong>
              <small>How these labs fit the Computer Science story</small>
            </span>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link href="/intelligence" className="next-dim-link next-dim-secondary">
            <span className="next-dim-num">
              <Brain size={18} aria-hidden="true" />
            </span>
            <span className="next-dim-text">
              <strong>Dimension 05 · Intelligence</strong>
              <small>Meet UDAY.AI and the retrieval pipeline behind it</small>
            </span>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
