import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  CircleDot,
  Download,
  GraduationCap,
  Mail,
  MapPin,
  Sparkles,
} from "lucide-react";
import PrintButton from "@/components/portfolio/PrintButton";
import AskUdayButton from "@/components/ai/AskUdayButton";
import { GithubIcon, LinkedinIcon } from "@/components/ui/BrandIcons";
import { certificationsNote, profile } from "@/config/portfolio";
import {
  getPublicCertifications,
  getPublicEducation,
  getPublicProjects,
  getPublicSkills,
} from "@/lib/database/content";
import { statusClass } from "@/lib/status";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Professional Profile — Uday Sai Reddy",
  description:
    "A clean, print-friendly professional profile for Medapati Uday Sai Reddy: Computer Science student at Aditya University, aspiring software developer, projects, education, skills and resume.",
  alternates: { canonical: "/professional" },
};

export default async function ProfessionalPage() {
  const [projects, education, skills, certifications] = await Promise.all([
    getPublicProjects(),
    getPublicEducation(),
    getPublicSkills(),
    getPublicCertifications(),
  ]);

  return (
    <article className="pro-page" aria-labelledby="pro-name">
      <div className="pro-toolbar pro-actions">
        <div className="site-container pro-toolbar-inner">
          <Link href="/" className="text-link">
            <ArrowLeft size={15} aria-hidden="true" /> Back to the full experience
          </Link>
          <div className="pro-toolbar-buttons">
            <PrintButton />
            <a href={profile.resume} className="btn btn-primary btn-sm" target="_blank" rel="noopener noreferrer">
              <Download size={14} aria-hidden="true" /> Resume PDF
            </a>
            <AskUdayButton prompt="Summarize his profile for a recruiter." className="btn btn-ghost btn-sm">
              <Sparkles size={14} aria-hidden="true" /> Ask UDAY.AI
            </AskUdayButton>
          </div>
        </div>
      </div>

      <header className="pro-header">
        <div className="site-container">
          <p className="eyebrow">Professional profile · Recruiter view</p>
          <h1 className="pro-name" id="pro-name">
            {profile.fullName}
          </h1>
          <p className="pro-role">{profile.roles.join(" · ")}</p>
          <div className="pro-contact-row">
            <span>
              <MapPin size={14} aria-hidden="true" /> {profile.location}
            </span>
            <a href={`mailto:${profile.email}`}>
              <Mail size={14} aria-hidden="true" /> {profile.email}
            </a>
            <a href={profile.github} target="_blank" rel="noopener noreferrer">
              <GithubIcon size={14} /> GitHub
            </a>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
              <LinkedinIcon size={14} /> LinkedIn
            </a>
          </div>
          <p className="pro-summary">{profile.intro}</p>
          <p className="pro-availability">{profile.availability}</p>
        </div>
      </header>

      <div className="site-container pro-layout">
        <div className="pro-main">
          <section className="pro-section" aria-labelledby="pro-projects-title">
            <h2 id="pro-projects-title">Selected projects</h2>
            <div className="pro-projects">
              {projects.map((p) => (
                <article className="pro-project" key={p.slug}>
                  <div className="pro-project-head">
                    <h3>{p.title}</h3>
                    <span className={`status-pill ${statusClass(p.status)}`}>
                      <CircleDot size={10} aria-hidden="true" /> {p.status}
                    </span>
                  </div>
                  <p className="pro-project-tagline">{p.tagline}</p>
                  <p>{p.summary}</p>
                  <p className="pro-project-stack">
                    <span className="mono-label">Stack</span> {p.stack.join(" · ")}
                  </p>
                  <p className="pro-project-links pro-actions">
                    <Link href={`/projects/${p.slug}`} className="inline-link">
                      Case study <ArrowUpRight size={12} aria-hidden="true" />
                    </Link>
                    {p.github && (
                      <a href={p.github} target="_blank" rel="noopener noreferrer" className="inline-link">
                        <GithubIcon size={12} /> Repository
                      </a>
                    )}
                    {p.demo && (
                      <a href={p.demo} target="_blank" rel="noopener noreferrer" className="inline-link">
                        Live demo <ArrowUpRight size={12} aria-hidden="true" />
                      </a>
                    )}
                    <span className="pro-evidence">{p.evidenceNote}</span>
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section className="pro-section" aria-labelledby="pro-education-title">
            <h2 id="pro-education-title">Education</h2>
            <div className="pro-education">
              {education.map((item) => (
                <article className="pro-edu-row" key={item.id}>
                  <div className="pro-edu-head">
                    <h3>
                      <GraduationCap size={16} aria-hidden="true" /> {item.degree}
                    </h3>
                    <span className="mono-label">{item.period}</span>
                  </div>
                  <p className="pro-edu-inst">
                    {item.institution} · {item.status === "current" ? "Currently studying" : "Completed"}
                  </p>
                  <p>{item.summary}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="pro-section" aria-labelledby="pro-certs-title">
            <h2 id="pro-certs-title">Certifications</h2>
            {certifications.map((cert) => (
              <article className="pro-cert" key={cert.id}>
                <div className="pro-cert-head">
                  <h3>
                    <Award size={16} aria-hidden="true" /> {cert.title}
                  </h3>
                  {cert.verificationUrl && <a className="tag tag-accent" href={cert.verificationUrl} target="_blank" rel="noopener noreferrer">Verify ↗</a>}
                </div>
                <p className="pro-cert-issuer">{cert.issuer}</p>
                <p>{cert.summary}</p>
              </article>
            ))}
            <p className="pro-fineprint">{certificationsNote}</p>
          </section>
        </div>

        <aside className="pro-aside">
          <section className="pro-side-card" aria-labelledby="pro-skills-title">
            <h2 id="pro-skills-title">Technical skills</h2>
            {skills.map((cat) => (
              <div className="pro-skill-group" key={cat.id}>
                <p className="mono-label">{cat.title}</p>
                <p>{cat.skills.join(" · ")}</p>
              </div>
            ))}
            <p className="pro-fineprint">Skills are listed plainly — no proficiency percentages are claimed.</p>
          </section>

          <section className="pro-side-card" aria-labelledby="pro-resume-title">
            <h2 id="pro-resume-title">Resume</h2>
            <p>One-page PDF resume with education, skills, projects and contact details.</p>
            <a href={profile.resume} className="btn btn-primary btn-sm pro-resume-btn" target="_blank" rel="noopener noreferrer">
              <Download size={14} aria-hidden="true" /> Download resume
            </a>
          </section>

          <section className="pro-side-card" aria-labelledby="pro-contact-title">
            <h2 id="pro-contact-title">Contact</h2>
            <ul className="pro-contact-list">
              <li>
                <a href={`mailto:${profile.email}`} className="inline-link">
                  <Mail size={13} aria-hidden="true" /> {profile.email}
                </a>
              </li>
              <li>
                <a href={profile.github} target="_blank" rel="noopener noreferrer" className="inline-link">
                  <GithubIcon size={13} /> github.com/udaysaireddy18
                </a>
              </li>
              <li>
                <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="inline-link">
                  <LinkedinIcon size={13} /> LinkedIn profile
                </a>
              </li>
            </ul>
            <p className="pro-fineprint">
              Prefer to send a message through the site? Use the{" "}
              <Link href="/#contact" className="inline-link">
                contact form
              </Link>
              .
            </p>
          </section>

          <p className="pro-fineprint pro-aside-note">
            This page is generated from the same verified content as the immersive portfolio. No invented metrics,
            testimonials or proficiency scores.
          </p>
        </aside>
      </div>
    </article>
  );
}
