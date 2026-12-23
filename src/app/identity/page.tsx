import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowDownToLine,
  ArrowRight,
  ArrowUpRight,
  Award,
  CheckCircle2,
  Clock,
  FileText,
  GraduationCap,
  Mail,
  MapPin,
  Sparkles,
} from "lucide-react";
import LazyCore from "@/components/three/LazyCore";
import AskUdayButton from "@/components/ai/AskUdayButton";
import { certificationsNote, dimensionById, interests, profile } from "@/config/portfolio";
import {
  getPublicCertifications,
  getPublicEducation,
  getPublicSkills,
} from "@/lib/database/content";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Identity — The person behind the pixels",
  description:
    "The biography, education timeline, technical skills, certification and resume of Medapati Uday Sai Reddy — Computer Science student at Aditya University.",
  alternates: { canonical: "/identity" },
};

const dim = dimensionById.identity;

export default async function IdentityPage() {
  const [education, certifications, skills] = await Promise.all([
    getPublicEducation(),
    getPublicCertifications(),
    getPublicSkills(),
  ]);

  return (
    <>
      <section className="dim-hero" aria-labelledby="identity-title">
        <div className="site-container dim-hero-grid">
          <div className="dim-hero-copy">
            <p className="eyebrow">Dimension {dim.number} · Identity</p>
            <h1 className="dim-hero-title" id="identity-title">
              The person behind <br />
              <span className="serif-italic">the pixels.</span>
            </h1>
            <p className="dim-hero-lead">
              I study computer science at Aditya University, build software for students and photograph everyday life in Andhra Pradesh.
            </p>
            <div className="dim-hero-actions">
              <a href={profile.resume} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                <ArrowDownToLine size={15} aria-hidden="true" /> Download resume
              </a>
              <a href="#education" className="btn btn-ghost">
                Education timeline <ArrowRight size={15} aria-hidden="true" />
              </a>
              <AskUdayButton prompt="Who is Uday?" className="btn btn-ghost">
                <Sparkles size={15} aria-hidden="true" /> Ask UDAY.AI
              </AskUdayButton>
            </div>
            <dl className="dim-hero-facts">
              <div>
                <dt className="mono-label">Full name</dt>
                <dd>{profile.fullName}</dd>
              </div>
              <div>
                <dt className="mono-label">Based in</dt>
                <dd>
                  <MapPin size={13} aria-hidden="true" /> {profile.location}
                </dd>
              </div>
              <div>
                <dt className="mono-label">Focus</dt>
                <dd>Software development · AI · Photography</dd>
              </div>
            </dl>
          </div>
          <div className="dim-hero-visual">
            <div className="dim-hero-core">
              <LazyCore
                variant="identity"
                showRings
                showParticles={false}
                interactive
                label="Portrait point cloud — a cloud of particles forming the letter U"
              />
            </div>
            <div className="dim-hero-core-meta">
              <span className="mono-label">Portrait point cloud</span>
              <span className="mono-label">Drag to rotate</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Biography ─────────────────────────────────────────────── */}
      <section className="dim-section" aria-labelledby="bio-title">
        <div className="site-container dim-narrow">
          <div className="dim-split" data-reveal>
            <div>
              <p className="eyebrow">01 · Biography</p>
              <h2 className="dim-title" id="bio-title">
                Curiosity, <span className="serif-italic">practised daily.</span>
              </h2>
            </div>
            <div className="dim-prose">
              <p>
                I started with a diploma in computer science at Aditya College of Engineering and Technology.
                During my six-month internship at TECNINIT in Hyderabad, I learned to build full-stack web applications with Python.
              </p>
              <p>
                Now I’m in my second year at Aditya University. My projects grow out of coursework and everyday problems.
                ShareX, for example, helps students share notes and ask questions about the material in a file.
              </p>
              <p>
                I also use this portfolio to experiment with layout and motion. Editing video in Premiere Pro and
                composing a photograph both make me think about where someone will look first on a page.
              </p>
              <div className="chip-row" aria-label="Interests">
                {interests.map((item) => (
                  <span key={item} className="chip">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Education ─────────────────────────────────────────────── */}
      <section className="dim-section dim-section-alt" id="education" aria-labelledby="education-title">
        <div className="site-container dim-narrow">
          <div className="dim-section-head" data-reveal>
            <div>
              <p className="eyebrow">02 · Education</p>
              <h2 className="dim-title" id="education-title">
                Education <span className="serif-italic">&amp; experience.</span>
              </h2>
            </div>
            <p className="dim-section-note">
              After my diploma, I entered the B.Tech programme directly in the second year.
            </p>
          </div>

          <ol className="timeline">
            {education.map((item, i) => (
              <li key={item.id} className="timeline-item" data-reveal style={{ "--reveal-delay": `${i * 80}ms` } as React.CSSProperties}>
                <div className="timeline-marker" aria-hidden="true">
                  <span className={`timeline-dot ${item.status === "current" ? "is-current" : ""}`} />
                </div>
                <div className="timeline-body">
                  <div className="timeline-top">
                    <span className={`tag ${item.status === "current" ? "tag-accent" : ""}`}>
                      {item.status === "current" ? <Clock size={12} aria-hidden="true" /> : <CheckCircle2 size={12} aria-hidden="true" />}
                      {item.status === "current" ? "Currently studying" : "Completed"}
                    </span>
                    <span className="mono-label">{item.period}</span>
                  </div>
                  <h3 className="timeline-title">{item.degree}</h3>
                  <p className="timeline-inst">
                    <GraduationCap size={15} aria-hidden="true" /> {item.institution}
                  </p>
                  <p className="timeline-summary">{item.summary}</p>
                  {item.details.length > 0 && (
                    <ul className="bullet-list">
                      {item.details.map((detail) => (
                        <li key={detail}>{detail}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Skills ────────────────────────────────────────────────── */}
      <section className="dim-section" id="skills" aria-labelledby="skills-title">
        <div className="site-container">
          <div className="dim-section-head" data-reveal>
            <div>
              <p className="eyebrow">03 · Toolkit</p>
              <h2 className="dim-title" id="skills-title">
                What I build <span className="serif-italic">with.</span>
              </h2>
            </div>
            <p className="dim-section-note">
              Skills are listed plainly — no percentage bars or invented proficiency scores. Evidence lives in the
              projects and labs.
            </p>
          </div>

          <div className="skill-grid">
            {skills.map((cat, i) => (
              <article key={cat.id} className="skill-card" data-reveal style={{ "--reveal-delay": `${i * 60}ms` } as React.CSSProperties}>
                <span className="skill-num mono-label">0{i + 1}</span>
                <h3 className="skill-title">{cat.title}</h3>
                <p className="skill-desc">{cat.description}</p>
                <ul className="skill-list">
                  {cat.skills.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── Certifications ────────────────────────────────────────── */}
      <section className="dim-section dim-section-alt" id="certifications" aria-labelledby="certs-title">
        <div className="site-container dim-narrow">
          <div className="dim-section-head" data-reveal>
            <div>
              <p className="eyebrow">04 · Credentials</p>
              <h2 className="dim-title" id="certs-title">
                Verified <span className="serif-italic">credentials.</span>
              </h2>
            </div>
            <p className="dim-section-note">{certificationsNote}</p>
          </div>

          <div className="cert-list">
            {certifications.map((cert) => (
              <article key={cert.id} className="cert-card" data-reveal>
                <div className="cert-icon" aria-hidden="true">
                  {cert.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={cert.image} alt="" width={64} height={64} />
                  ) : (
                    <Award size={26} strokeWidth={1.4} />
                  )}
                </div>
                <div className="cert-body">
                  <div className="cert-top">
                    <h3 className="cert-title">{cert.title}</h3>
                    {cert.pdf && <a className="tag tag-accent" href={cert.pdf} target="_blank" rel="noopener noreferrer">View PDF <ArrowUpRight size={14} /></a>}
                  </div>
                  <p className="cert-issuer">{cert.issuer}</p>
                  <p className="cert-summary">{cert.summary}</p>
                  <dl className="cert-meta">
                    {cert.issuedAt && <div><dt className="mono-label">Issued</dt><dd>{cert.issuedAt}</dd></div>}
                    <div>
                      <dt className="mono-label">Credential ID</dt>
                      <dd>{cert.credentialId ?? "Pending confirmation"}</dd>
                    </div>
                    <div>
                      <dt className="mono-label">Verification</dt>
                      <dd>
                        {cert.verificationUrl ? (
                          <a href={cert.verificationUrl} target="_blank" rel="noopener noreferrer" className="inline-link">
                            Verify credential <ArrowUpRight size={13} aria-hidden="true" />
                          </a>
                        ) : (
                          "Link not supplied yet"
                        )}
                      </dd>
                    </div>
                  </dl>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── Resume ────────────────────────────────────────────────── */}
      <section className="dim-section" id="resume" aria-labelledby="resume-title">
        <div className="site-container dim-narrow">
          <div className="resume-panel" data-reveal>
            <div className="resume-panel-copy">
              <p className="eyebrow">05 · Resume</p>
              <h2 className="dim-title" id="resume-title">
                The one-page <span className="serif-italic">version.</span>
              </h2>
              <p>
                Prefer a document? Download the PDF resume, or reach out directly — I am open to internships,
                collaborations and learning opportunities.
              </p>
              <div className="resume-actions">
                <a href={profile.resume} className="btn btn-primary" download>
                  <FileText size={15} aria-hidden="true" /> Download PDF
                </a>
                <a href={profile.resume} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                  Open in new tab <ArrowUpRight size={15} aria-hidden="true" />
                </a>
                <a href={`mailto:${profile.email}`} className="btn btn-ghost">
                  <Mail size={15} aria-hidden="true" /> {profile.email}
                </a>
              </div>
            </div>
            <div className="resume-next">
              <p className="mono-label">Next dimension</p>
              <Link href="/engineering" className="next-dim-link">
                <span className="next-dim-num">02</span>
                <span className="next-dim-text">
                  <strong>Engineering</strong>
                  <small>Computer science, made visible</small>
                </span>
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
