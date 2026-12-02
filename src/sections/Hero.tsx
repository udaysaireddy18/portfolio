import { certifications, education, profile, projects, skillCategories } from "../data/portfolio";
import { MagneticButton } from "../components/MagneticButton";
import { SocialLinks } from "../components/SocialLinks";
import { ArrowRightIcon, ArrowUpRightIcon, CodeIcon, DatabaseIcon, GithubIcon } from "../components/icons";
import { scrollToSection } from "../utils/scrollToSection";
import "./hero.css";

const featured = projects.find((project) => project.featured) ?? projects[0];
const internship = education.find((item) => item.degree === "Internship");

const stack = ["Python", "C++", "JavaScript", "MySQL", "Supabase", "Git"];
const focusAreas = skillCategories.slice(0, 3).map((category) => category.title);

const profileLines = [
  { key: "name", value: `"${profile.name}"` },
  { key: "role", value: `"${profile.role}"` },
  { key: "base", value: `"${profile.location}"` },
  { key: "focus", value: `[${focusAreas.map((area) => `"${area}"`).join(", ")}]` },
];

export function Hero() {
  return (
    <section className="hero" id="home" aria-labelledby="hero-title">
      <div className="container hero__inner">
        <div className="hero__copy">
          <p className="hero__kicker mono">
            <span className="hero__available-dot" aria-hidden="true" />
            Open to internships &amp; collaborations
            <span className="hero__kicker-sep" aria-hidden="true">
              /
            </span>
            {profile.location}
          </p>

          <p className="hero__eyebrow mono">Portfolio / {profile.initials} / 2026</p>

          <h1 className="hero__title" id="hero-title">
            <span>Building software.</span>
            <span className="hero__title-accent">Learning in public.</span>
          </h1>

          <p className="hero__role mono">
            <CodeIcon width={15} height={15} />
            B.Tech CSE · Python &amp; JavaScript · Data &amp; web
          </p>

          <p className="hero__lead">{profile.heroLead}</p>

          <div className="hero__actions">
            <MagneticButton onClick={() => scrollToSection("projects")}>
              View Projects
              <ArrowRightIcon width={17} height={17} />
            </MagneticButton>
            <MagneticButton variant="ghost" onClick={() => scrollToSection("contact")}>
              Contact Me
              <ArrowUpRightIcon width={16} height={16} />
            </MagneticButton>
          </div>

          <div className="hero__socials">
            <SocialLinks compact />
          </div>

          <dl className="hero__meta">
            <div className="hero__meta-item">
              <dt className="mono">Now</dt>
              <dd>{profile.year}</dd>
            </div>
            <div className="hero__meta-item">
              <dt className="mono">Internship</dt>
              <dd>{internship?.period ?? "—"}</dd>
            </div>
            <div className="hero__meta-item">
              <dt className="mono">Builds</dt>
              <dd>{String(projects.length).padStart(2, "0")}</dd>
            </div>
            <div className="hero__meta-item">
              <dt className="mono">Certs</dt>
              <dd>{String(certifications.length).padStart(2, "0")}</dd>
            </div>
          </dl>
        </div>

        <div className="hero__workspace">
          <div className="hero__window glass">
            <div className="hero__window-bar">
              <span className="hero__dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className="mono">developer.json</span>
              <span className="hero__window-tag mono">profile</span>
            </div>

            <div className="hero__terminal mono">
              <p className="hero__command">
                <span>$</span> cat developer.json
              </p>
              <pre className="hero__json">
                <span className="hero__brace">{"{"}</span>
                {profileLines.map((line) => (
                  <span className="hero__json-line" key={line.key}>
                    <span className="hero__json-key">{line.key}</span>
                    <span className="hero__json-punc">: </span>
                    <span className="hero__json-value">{line.value}</span>
                    <span className="hero__json-punc">,</span>
                  </span>
                ))}
                <span className="hero__brace">{"}"}</span>
              </pre>

              <p className="hero__command">
                <span>$</span> npm run focus
              </p>
              <ul className="hero__stack">
                {stack.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>

              <p className="hero__command hero__command--muted">
                <span>$</span> open featured-build
              </p>
            </div>
          </div>

          <a
            className="hero__build glass"
            href={featured.github}
            target="_blank"
            rel="noreferrer noopener"
            aria-label={`Open ${featured.name} on GitHub`}
          >
            <div className="hero__build-top">
              <span className="mono">Featured build / {featured.year}</span>
              <GithubIcon width={17} height={17} />
            </div>
            <h2 className="hero__build-title">{featured.name}</h2>
            <p className="hero__build-tagline">{featured.tagline}</p>
            <ul className="hero__build-tags mono">
              {featured.technologies.slice(0, 4).map((tech) => (
                <li key={tech}>{tech}</li>
              ))}
              {featured.technologies.length > 4 && (
                <li>+{featured.technologies.length - 4}</li>
              )}
            </ul>
            <span className="hero__build-link">
              View on GitHub
              <ArrowUpRightIcon width={14} height={14} />
            </span>
          </a>

          <p className="hero__workspace-note mono">
            <DatabaseIcon width={13} height={13} />
            Real projects. Verified stack. No filler.
          </p>
        </div>
      </div>
    </section>
  );
}
