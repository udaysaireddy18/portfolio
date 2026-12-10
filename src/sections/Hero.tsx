import "./hero.css";
import { profile } from "../data/portfolio";
import { scrollToSection } from "../utils/scrollToSection";

export function Hero() {
  return (
    <section className="hero" id="home" aria-label="Introduction">
      <div className="hero__paper" aria-hidden="true">
        <div className="hero__blob hero__blob--a" />
        <div className="hero__blob hero__blob--b" />
        <div className="hero__gridlines" />
      </div>

      <div className="container container--wide hero__inner">
        <div className="hero__top">
          <p className="hero__hello reveal">Hellooo! I am</p>
          <div className="hero__top-actions reveal">
            <a className="pill pill--ghost" href={profile.resume} target="_blank" rel="noreferrer noopener">RESUME</a>
            <button className="pill pill--solid" onClick={() => scrollToSection("contact")}>set up a chat</button>
          </div>
        </div>

        <div className="hero__stage">
          <div className="hero__copy">
            <h1 className="hero__name reveal" id="hero-title">
              <span className="hero__name-line">uday</span>
              <span className="hero__name-line hero__name-line--indent">sai reddy</span>
            </h1>

            <p className="hero__role reveal">
              a <span className="hero__script">software developer</span>
              <span className="hero__amp"> &amp; </span>
              <span className="hero__script">photographer</span>
            </p>

            <div className="hero__cta-row reveal">
              <button className="pill pill--solid pill--lg" onClick={() => scrollToSection("projects")}>Case Studies</button>
              <a className="pill pill--ghost pill--lg" href={profile.resume} target="_blank" rel="noreferrer noopener">RESUME</a>
            </div>
          </div>

          <div className="hero__visual reveal" aria-hidden="true">
            <div className="hero__frame">
              <div className="hero__frame-top">
                <span /><span /><span />
              </div>
              <div className="hero__portrait">
                <div className="hero__sun" />
                <div className="hero__mountain hero__mountain--back" />
                <div className="hero__mountain hero__mountain--front" />
                <div className="hero__avatar">
                  <div className="hero__avatar-head" />
                  <div className="hero__avatar-body" />
                </div>
                <div className="hero__camera-card">
                  <div className="hero__camera-lens" />
                  <div className="hero__camera-body" />
                </div>
                <div className="hero__code-card">&lt;/&gt;</div>
              </div>
            </div>
            <div className="hero__scribble hero__scribble--a">open to internships</div>
            <div className="hero__scribble hero__scribble--b">{profile.location}</div>
          </div>
        </div>

        <div className="hero__meta reveal">
          <span>{profile.year} B.Tech CSE</span>
          <span className="hero__meta-dot" />
          <span>{profile.university}</span>
          <span className="hero__meta-dot" />
          <span>{profile.brand}</span>
        </div>
      </div>
    </section>
  );
}