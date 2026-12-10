import { profile } from "../data/portfolio";
import { Doodle } from "../components/Doodle";
import "./contact.css";

const links = [
  { label: "LinkedIn", value: "uday-sai-reddy-medapati", href: "https://www.linkedin.com/in/uday-sai-reddy-medapati-b09328425/" },
  { label: "GitHub", value: "@udaysaireddy18", href: "https://github.com/udaysaireddy18" },
  { label: "Resume", value: "Download PDF", href: profile.resume },
  { label: "Email", value: profile.email, href: `mailto:${profile.email}` },
];

export function Contact() {
  return (
    <section className="section contact" id="contact" aria-labelledby="contact-heading">
      <div className="container container--wide">
        <div className="contact__card reveal">
          <div className="contact__left">
            <p className="eyebrow">Still here?</p>
            <h2 className="contact__title" id="contact-heading">
              Let&rsquo;s build
              <span className="contact__serif"> something real.</span>
            </h2>
            <p className="contact__lead">
              Open to internships, projects, and collaborations. If you have an idea or an opportunity, I&rsquo;d love to hear it.
            </p>
            <div className="contact__actions">
              <a className="pill pill--solid pill--lg" href={`mailto:${profile.email}`}>Say hello</a>
              <a className="pill pill--ghost pill--lg" href={profile.resume} target="_blank" rel="noreferrer noopener">RESUME</a>
            </div>
            <p className="contact__note">crafted with care by Uday.</p>
          </div>

          <div className="contact__right">
            <div className="contact__links">
              {links.map((l) => (
                <a key={l.label} className="contact-link" href={l.href} target={l.href.startsWith("http") || l.href.endsWith(".pdf") ? "_blank" : undefined} rel={l.href.startsWith("http") || l.href.endsWith(".pdf") ? "noreferrer noopener" : undefined}>
                  <span className="contact-link__label">{l.label}</span>
                  <span className="contact-link__value">{l.value}</span>
                  <span className="contact-link__arrow" aria-hidden="true">&nearr;</span>
                </a>
              ))}
            </div>
            <Doodle />
          </div>
        </div>

        <div className="contact__bottom reveal">
          <span>Built this portfolio with real work, real learning.</span>
          <span>{profile.location} &middot; 2026</span>
        </div>
      </div>
    </section>
  );
}