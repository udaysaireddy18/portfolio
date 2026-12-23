import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Brain,
  Camera,
  Check,
  Cpu,
  Database,
  Download,
  FileText,
  Layers,
  Lock,
  Mail,
  MapPin,
  User,
} from "lucide-react";
import IntroGate, { PlayIntro } from "@/components/animations/IntroGate";
import HeroCore from "@/components/home/HeroCore";
import LazyCore from "@/components/three/LazyCore";
import AskUdayButton from "@/components/ai/AskUdayButton";
import ContactForm from "@/components/portfolio/ContactForm";
import CopyButton from "@/components/ui/CopyButton";
import { GithubIcon } from "@/components/ui/BrandIcons";
import {
  certifications,
  dimensions,
  profile,
  projects,
  samplePhotos,
  skillCategories,
} from "@/config/portfolio";

export const metadata: Metadata = {
  title: "Medapati Uday Sai Reddy | Software Developer & Photographer",
  description:
    "THE FIFTH DIMENSION — the interactive portfolio of Medapati Uday Sai Reddy: Computer Science student, aspiring software developer, AI enthusiast and photographer.",
  alternates: { canonical: "/" },
};

const dimensionIcons = {
  identity: User,
  engineering: Cpu,
  innovation: Layers,
  perspective: Camera,
  intelligence: Brain,
} as const;

const ticker = ["Identity", "Engineering", "Innovation", "Perspective", "Intelligence"];

export default function HomePage() {
  const featured = projects.find((p) => p.featured) ?? projects[0];
  const otherCount = projects.length - 1;
  const teaserPlates = samplePhotos.slice(0, 3);

  return (
    <>
      <IntroGate />

      {/* ───────────────────────── HERO ───────────────────────── */}
      <section className="home-hero" id="hero" aria-labelledby="hero-title">
        <div className="site-container landing-grid">
          <div className="landing-copy">
            <a className="availability" href="#contact"><span /> Open to internships</a>
            <h1 id="hero-title">Medapati<br />Uday Sai <em>Reddy</em></h1>
            <p className="landing-lead">I build software for students and capture everyday life through my lens.</p>
            <p className="landing-location"><MapPin size={15} /> {profile.location} <i /> B.Tech CSE · Aditya University</p>
            <div className="landing-actions">
              <Link href="/innovation">Explore projects <ArrowUpRight size={18} /></Link>
              <a href={profile.resume} download><Download size={16} /> Resume</a>
            </div>
          </div>
          <HeroCore />
          <div className="landing-foot">
            <a href="#dimensions"><ArrowDown size={16} /> Explore dimensions</a>
            <span />
            <PlayIntro />
          </div>
        </div>
      </section>

      {/* ───────────────────────── TICKER ───────────────────────── */}
      <div className="dimension-ticker" aria-hidden="true">
        <div className="dimension-ticker-track">
          {[0, 1].map((dup) => (
            <div className="dimension-ticker-group" key={dup}>
              {ticker.map((t, i) => (
                <span key={t}>
                  <i>0{i + 1}</i> {t} <b>✦</b>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ───────────────────────── MANIFESTO ───────────────────────── */}
      <section className="section-pad home-manifesto" aria-labelledby="manifesto-title">
        <div className="site-container">
          <div className="manifesto-grid">
            <div className="manifesto-lead" data-reveal>
              <p className="eyebrow">00 / The short version</p>
              <h2 id="manifesto-title" className="manifesto-title">
                Building with code.<br /><span className="serif-italic">Capturing with creativity.</span>
              </h2>
            </div>
            <div className="manifesto-body">
              <p className="manifesto-intro" data-reveal>
                {profile.intro}
              </p>
              <div className="manifesto-facts" data-reveal style={{ "--reveal-delay": "90ms" } as React.CSSProperties}>
                <div className="manifesto-fact">
                  <span className="mono-label">Education</span>
                  <p>B.Tech in Computer Science and Engineering, Aditya University — currently in the second year.</p>
                </div>
                <div className="manifesto-fact">
                  <span className="mono-label">Before that</span>
                  <p>Diploma in Computer Science and Engineering, Aditya College of Engineering and Technology (2023–2026).</p>
                </div>
                <div className="manifesto-fact">
                  <span className="mono-label">Certified</span>
                  <p><Link className="inline-link" href="/identity#certifications">{certifications.length} credentials from Google Cloud, Vanderbilt and Aditya University ↗</Link></p>
                </div>
                <div className="manifesto-fact">
                  <span className="mono-label">Internship</span>
                  <p>Six months in Python full-stack and web development at TECNINIT, Hyderabad.</p>
                </div>
              </div>
              <div className="manifesto-links" data-reveal>
                <Link href="/identity" className="text-link">
                  Read the full identity <ArrowRight size={15} aria-hidden="true" />
                </Link>
                <a href={profile.resume} className="text-link" target="_blank" rel="noopener noreferrer">
                  Download resume <Download size={15} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          <div className="manifesto-skills" data-reveal>
            {skillCategories.map((cat) => (
              <div className="manifesto-skill-col" key={cat.id}>
                <p className="mono-label">{cat.title}</p>
                <ul>
                  {cat.skills.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────────────────── DIMENSIONS ───────────────────────── */}
      <section className="section-pad home-dimensions" id="dimensions" aria-labelledby="dimensions-title">
        <div className="site-container">
          <div className="section-head" data-reveal>
            <div>
              <p className="eyebrow">Spatial index</p>
              <h2 id="dimensions-title" className="section-title">
                Five dimensions. <span className="serif-italic">One core.</span>
              </h2>
            </div>
            <p className="section-side-copy">
              Explore my background, step through an algorithm, or experiment with a camera in your browser.
            </p>
          </div>

          <div className="dimension-list">
            {dimensions.map((dim, i) => {
              const Icon = dimensionIcons[dim.id];
              return (
                <Link
                  href={dim.route}
                  key={dim.id}
                  className="dimension-row"
                  data-reveal
                  style={{ "--reveal-delay": `${i * 60}ms` } as React.CSSProperties}
                >
                  <span className="dimension-row-num">{dim.number}</span>
                  <span className="dimension-row-icon" aria-hidden="true">
                    <Icon size={22} strokeWidth={1.4} />
                  </span>
                  <span className="dimension-row-main">
                    <span className="dimension-row-name">{dim.name}</span>
                    <span className="dimension-row-tag">{dim.tagline}</span>
                  </span>
                  <span className="dimension-row-desc">{dim.description}</span>
                  <span className="dimension-row-cta">
                    Enter <ArrowUpRight size={17} aria-hidden="true" />
                  </span>
                  <span className="dimension-row-glow" aria-hidden="true" />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ───────────────────────── FEATURED WORK ───────────────────────── */}
      <section className="section-pad home-featured" aria-labelledby="featured-title">
        <div className="site-container">
          <div className="section-head" data-reveal>
            <div>
              <p className="eyebrow">Dimension 03 · Featured project</p>
              <h2 id="featured-title" className="section-title">
                Work that starts with a <span className="serif-italic">real problem.</span>
              </h2>
            </div>
            <Link href="/innovation" className="text-link section-head-link">
              All projects &amp; archive <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <article className="featured-card" data-reveal>
            <div className="featured-card-copy">
              <div className="featured-card-top">
                <span className="tag tag-accent">
                  <span className="status-dot" aria-hidden="true" /> {featured.status}
                </span>
                <span className="tag">Featured · {featured.year}</span>
              </div>
              <h3 className="featured-title">
                Share<span className="featured-title-x">X</span>
              </h3>
              <p className="featured-tagline">{featured.tagline}</p>
              <p className="featured-summary">{featured.summary}</p>

              <ul className="featured-points">
                <li><Lock size={15} aria-hidden="true" /> Secure file sharing and receiving workflow</li>
                <li><Database size={15} aria-hidden="true" /> Supabase Storage + Postgres-backed metadata</li>
                <li><FileText size={15} aria-hidden="true" /> AI-assisted study layer for shared academic files</li>
              </ul>

              <div className="featured-stack" aria-label="Verified technology stack">
                {featured.stack.map((tech) => (
                  <span className="tag" key={tech}>{tech}</span>
                ))}
              </div>

              <div className="featured-actions">
                <Link href={`/projects/${featured.slug}`} className="btn btn-primary">
                  Open case study <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
                {featured.github && (
                  <a href={featured.github} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                    <GithubIcon size={15} /> Repository
                  </a>
                )}
              </div>
            </div>

            <div className="featured-card-visual" aria-hidden="true">
              <div className="flow-window">
                <div className="flow-window-bar">
                  <span />
                  <span />
                  <span />
                  <p className="mono-label">sharex / workflow</p>
                </div>
                <div className="flow-diagram">
                  <div className="flow-node flow-node-a">
                    <span className="mono-label">01</span>
                    <strong>Sender</strong>
                    <small>uploads a file</small>
                  </div>
                  <div className="flow-wire wire-a">
                    <span className="flow-packet" />
                  </div>
                  <div className="flow-node flow-node-b">
                    <span className="mono-label">02</span>
                    <strong>ShareX API</strong>
                    <small>Express + auth</small>
                  </div>
                  <div className="flow-wire wire-b">
                    <span className="flow-packet packet-delay" />
                  </div>
                  <div className="flow-node flow-node-c">
                    <span className="mono-label">03</span>
                    <strong>Storage + DB</strong>
                    <small>Supabase</small>
                  </div>
                  <div className="flow-wire wire-c">
                    <span className="flow-packet packet-delay-2" />
                  </div>
                  <div className="flow-node flow-node-d">
                    <span className="mono-label">04</span>
                    <strong>Receiver</strong>
                    <small>opens secure link</small>
                  </div>
                  <div className="flow-wire wire-d">
                    <span className="flow-packet packet-delay-3" />
                  </div>
                  <div className="flow-node flow-node-e">
                    <span className="mono-label">05</span>
                    <strong>AI Study</strong>
                    <small>extract · understand</small>
                  </div>
                </div>
                <div className="flow-window-foot">
                  <span><span className="status-dot" /> Interactive case study includes a full workflow simulator</span>
                </div>
              </div>
              <div className="featured-orb" />
            </div>
          </article>

          <p className="featured-note" data-reveal>
            {featured.evidenceNote} {otherCount} more projects — with honest statuses from Completed to Concept — live in the archive.
          </p>
        </div>
      </section>

      {/* ───────────────────────── PHOTOGRAPHY TEASER ───────────────────────── */}
      <section className="section-pad home-perspective" aria-labelledby="perspective-teaser-title">
        <div className="site-container">
          <div className="section-head" data-reveal>
            <div>
              <p className="eyebrow">Dimension 04 · Perspective</p>
              <h2 id="perspective-teaser-title" className="section-title">
                Experiment with <span className="serif-italic">light.</span>
              </h2>
            </div>
            <Link href="/perspective" className="text-link section-head-link">
              Enter the gallery <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className="teaser-gallery">
            {teaserPlates.map((photo, i) => (
              <Link href="/perspective#gallery" key={photo.id} className="teaser-plate" data-reveal style={{ "--reveal-delay": `${i * 90}ms` } as React.CSSProperties}>
                <div className="teaser-plate-img">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" decoding="async" />
                  <span className="sample-ribbon">Sample plate</span>
                </div>
                <div className="teaser-plate-meta">
                  <span>{photo.category}</span>
                  <span className="mono-label">Exposure study</span>
                </div>
              </Link>
            ))}
          </div>
          <p className="gallery-honesty" data-reveal>
            <Camera size={15} aria-hidden="true" />
            These generated samples illustrate the camera simulator. Try changing aperture, shutter speed and ISO to see how they affect the image.
          </p>
        </div>
      </section>

      {/* ───────────────────────── AI TEASER ───────────────────────── */}
      <section className="section-pad home-ai" aria-labelledby="ai-teaser-title">
        <div className="site-container">
          <div className="ai-teaser" data-reveal>
            <div className="ai-teaser-visual" aria-hidden="true">
              <div className="ai-orb">
                <span className="ai-orb-core">U</span>
                <span className="ai-orb-ring ring-1" />
                <span className="ai-orb-ring ring-2" />
                <span className="ai-orb-ring ring-3" />
                <span className="ai-orb-dot dot-1" />
                <span className="ai-orb-dot dot-2" />
                <span className="ai-orb-dot dot-3" />
              </div>
              <p className="mono-label">UDAY.AI · neural interface</p>
            </div>
            <div className="ai-teaser-copy">
              <p className="eyebrow">Dimension 05 · Intelligence</p>
              <h2 id="ai-teaser-title" className="section-title">
                Ask the portfolio <span className="serif-italic">anything.</span>
              </h2>
              <p>
                UDAY.AI is an AI assistant that answers from my approved knowledge base — education, skills, projects and
                background — and links you straight to the relevant dimension. It admits when it doesn&apos;t know, and it
                never invents credentials.
              </p>
              <div className="ai-teaser-prompts">
                <AskUdayButton prompt="Who is Uday?" className="ai-prompt-chip">
                  &ldquo;Who is Uday?&rdquo;
                </AskUdayButton>
                <AskUdayButton prompt="Explain ShareX." className="ai-prompt-chip">
                  &ldquo;Explain ShareX.&rdquo;
                </AskUdayButton>
                <AskUdayButton prompt="Summarize his profile for a recruiter." className="ai-prompt-chip">
                  &ldquo;Summarize his profile for a recruiter.&rdquo;
                </AskUdayButton>
                <AskUdayButton prompt="What programming languages does he know?" className="ai-prompt-chip">
                  &ldquo;What languages does he know?&rdquo;
                </AskUdayButton>
              </div>
              <div className="ai-teaser-meta">
                <span className="tag"><Check size={12} aria-hidden="true" /> Grounded in approved facts</span>
                <span className="tag">English · తెలుగు · हिंदी</span>
                <span className="tag">Streaming responses</span>
                <span className="tag">Optional voice input</span>
              </div>
              <div className="ai-teaser-links">
                <Link href="/intelligence" className="text-link">
                  Explore Intelligence &amp; AI Lab <ArrowRight size={15} aria-hidden="true" />
                </Link>
                <Link href="/labs?tab=ai" className="text-link">
                  Try the neural network playground <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
              <p className="ai-teaser-disclaimer">
                When the model is offline, the guide searches my portfolio directly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────────────────── CONTACT ───────────────────────── */}
      <section className="section-pad home-contact" id="contact" aria-labelledby="contact-title">
        <div className="site-container">
          <div className="contact-head" data-reveal>
            <p className="eyebrow">Final transmission</p>
            <h2 id="contact-title" className="contact-title">
              Let&apos;s build something <span className="serif-italic">worth remembering.</span>
            </h2>
            <p className="contact-sub">
              An internship, a collaboration, a project idea or simply a good question — my inbox is open.
            </p>
          </div>

          <div className="contact-grid">
            <div className="contact-form-wrap" data-reveal>
              <ContactForm />
            </div>
            <aside className="contact-aside" aria-label="Contact details and monogram">
              <div className="contact-core-wrap">
                <LazyCore
                  variant="identity"
                  showRings={false}
                  showParticles={false}
                  interactive={false}
                  className="contact-core lazy-core"
                  label="THE CORE transformed into the personal U monogram"
                />
                <p className="contact-core-caption mono-label">THE CORE → U · identity</p>
              </div>
              <div className="contact-details">
                <div className="contact-detail">
                  <Mail size={16} aria-hidden="true" />
                  <div>
                    <span className="mono-label">Email</span>
                    <a href={`mailto:${profile.email}`}>{profile.email}</a>
                  </div>
                  <CopyButton value={profile.email} label="Copy" copiedLabel="Copied" />
                </div>
                <div className="contact-detail">
                  <MapPin size={16} aria-hidden="true" />
                  <div>
                    <span className="mono-label">Location</span>
                    <p>{profile.location}</p>
                  </div>
                </div>
                <div className="contact-detail">
                  <Download size={16} aria-hidden="true" />
                  <div>
                    <span className="mono-label">Resume</span>
                    <a href={profile.resume} target="_blank" rel="noopener noreferrer">Uday-Sai-Reddy-Resume.pdf</a>
                  </div>
                  <a href={profile.resume} download className="icon-btn" aria-label="Download resume PDF">
                    <Download size={16} aria-hidden="true" />
                  </a>
                </div>
              </div>
              <div className="contact-socials">
                <a href={profile.github} target="_blank" rel="noopener noreferrer" className="social-pill">
                  <GithubIcon size={16} /> GitHub <ArrowUpRight size={13} aria-hidden="true" />
                </a>
                <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="social-pill">
                  LinkedIn <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              </div>
              <p className="contact-avail">{profile.availability}</p>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
