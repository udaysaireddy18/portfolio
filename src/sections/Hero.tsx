import { profile } from "../data/portfolio";
import { scrollToSection } from "../utils/scrollToSection";
import "./hero.css";

export function Hero() {
  return (
    <section className="hero" id="home" aria-label="Introduction">
      <div className="hero__bg" aria-hidden="true">
        <div className="hero__blob hero__blob--a" />
        <div className="hero__blob hero__blob--b" />
        <div className="hero__grid" />
        <div className="hero__sticker hero__sticker--code">
          <span>{"<build />"}</span>
        </div>
        <div className="hero__sticker hero__sticker--cam">
          <span>photo</span>
        </div>
        <div className="hero__photo-card">
          <div className="hero__photo-inner">
            <div className="hero__photo-top">
              <span />
              <span />
              <span />
            </div>
            <div className="hero__photo-art">
              <div className="hero__photo-circle" />
              <div className="hero__photo-lines">
                <i /><i /><i />
              </div>
              <div className="hero__photo-caption">uday.dev</div>
            </div>
          </div>
          <p className="hero__photo-note">currently building + learning</p>
        </div>
      </div>

      <div className="hero__inner container container--wide">
        <div className="hero__topbar">
          <p className="hero__hello reveal">Hellooo! I am</p>
          <div className="hero__top-actions reveal">
            <a className="pill pill--ghost" href={profile.resume} target="_blank" rel="noreferrer noopener">Resume</a>
            <button className="pill pill--solid" onClick={() => scrollToSection("contact")}>Let&rsquo;s talk</button>
          </div>
        </div>

        <div className="hero__name-wrap">
          <h1 className="hero__name reveal" id="hero-title">
            <span className="hero__name-first">uday</span>
            <span className="hero__name-last">sai reddy</span>
          </h1>
          <div className="hero__badge reveal">
            <span className="hero__badge-star">*</span>
            <span>open to internships</span>
          </div>
        </div>

        <div className="hero__bottom">
          <p className="hero__role reveal">
            a <span className="hero__role-script">software developer</span>
            <span className="hero__role-amp"> &amp; </span>
            <span className="hero__role-script">photographer</span>
          </p>

          <div className="hero__cta-row reveal">
            <button className="pill pill--solid pill--lg" onClick={() => scrollToSection("projects")}>Case Studies</button>
            <a className="pill pill--ghost pill--lg" href={profile.resume} target="_blank" rel="noreferrer noopener">Resume</a>
            <a className="hero__mini-link" href={`mailto:${profile.email}`}>{profile.email}</a>
          </div>

          <div className="hero__meta reveal">
            <span>{profile.year} B.Tech CSE</span>
            <span className="hero__meta-dot" />
            <span>{profile.university}</span>
            <span className="hero__meta-dot" />
            <span>{profile.location}</span>
          </div>
        </div>
      </div>
    </section>
  );
}