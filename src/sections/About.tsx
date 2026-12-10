import { profile } from "../data/portfolio";
import "./about.css";

export function About() {
  return (
    <section className="section about" id="about" aria-labelledby="about-heading">
      <div className="container container--wide">
        <div className="about__grid">
          <div className="about__visual reveal">
            <div className="about__img-card">
              <div className="about__img">
                <div className="about__portrait">
                  <div className="about__portrait-sun" />
                  <div className="about__portrait-hill" />
                  <div className="about__portrait-person">
                    <div className="about__p-head" />
                    <div className="about__p-body" />
                  </div>
                  <div className="about__portrait-code">{"{ }"}</div>
                </div>
              </div>
              <div className="about__tape about__tape--tl" />
              <div className="about__tape about__tape--br" />
            </div>
            <p className="about__hand">that&rsquo;s me, probably debugging ?</p>
          </div>

          <div className="about__content reveal">
            <p className="eyebrow">Know me</p>
            <h2 className="about__title" id="about-heading">A bit about <span className="serif">me.</span></h2>
            <p className="about__lead">
              I&rsquo;m {profile.name}, a {profile.year} B.Tech CSE student at {profile.university}.
            </p>
            <p className="about__text">{profile.about[0]}</p>
            <p className="about__text">{profile.about[1]}</p>

            <div className="about__facts">
              <div className="about__fact">
                <span className="about__fact-label">Currently</span>
                <span className="about__fact-value">{profile.degree}</span>
              </div>
              <div className="about__fact">
                <span className="about__fact-label">University</span>
                <span className="about__fact-value">{profile.university}</span>
              </div>
              <div className="about__fact">
                <span className="about__fact-label">Focus</span>
                <span className="about__fact-value">Software, Data, Photography</span>
              </div>
              <div className="about__fact">
                <span className="about__fact-label">Location</span>
                <span className="about__fact-value">{profile.location}</span>
              </div>
            </div>

            <div className="about__sig">
              <span className="about__sig-name">Uday Sai Reddy</span>
              <span className="about__sig-role">Developer / Creator</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}