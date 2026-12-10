import { profile, socials } from "../data/portfolio";
import "./contact.css";

const links = [
  { label: "Email", value: profile.email, href: `mailto:${profile.email}` },
  ...socials.filter((s) => s.label !== "Email").map((s) => ({ label: s.label, value: s.handle, href: s.href })),
  { label: "Resume", value: "Download PDF", href: profile.resume },
];

export function Contact() {
  return (
    <section className="section contact" id="contact" aria-labelledby="contact-heading">
      <div className="container container--wide">
        <div className="contact__card reveal">
          <div className="contact__left">
            <p className="eyebrow">Contact</p>
            <h2 className="contact__title" id="contact-heading">
              Let&rsquo;s build
              <span className="contact__serif"> something real.</span>
            </h2>
            <p className="contact__lead">
              I&rsquo;m open to internships, projects, and collaborations. If you have an idea or an opportunity, I&rsquo;d love to hear it.
            </p>
            <div className="contact__actions">
              <a className="pill pill--solid pill--lg" href={`mailto:${profile.email}`}>Say hello</a>
              <a className="pill pill--ghost pill--lg" href={profile.resume} target="_blank" rel="noreferrer noopener">Resume</a>
            </div>
            <p className="contact__note">Built with care. Real content only.</p>
          </div>

          <div className="contact__right">
            <a className="contact__email" href={`mailto:${profile.email}`}>
              <span className="contact__email-label">Email me at</span>
              <span className="contact__email-value">{profile.email}</span>
            </a>
            <div className="contact__links">
              {links.map((l) => (
                <a key={l.label} className="contact-link" href={l.href} target={l.href.startsWith("http") || l.href.endsWith(".pdf") ? "_blank" : undefined} rel={l.href.startsWith("http") || l.href.endsWith(".pdf") ? "noreferrer noopener" : undefined}>
                  <span className="contact-link__label">{l.label}</span>
                  <span className="contact-link__value">{l.value}</span>
                  <span className="contact-link__arrow" aria-hidden="true">&nearr;</span>
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="contact__bottom reveal">
          <span>{profile.name}</span>
          <span>{profile.location} &middot; 2026</span>
        </div>
      </div>
    </section>
  );
}