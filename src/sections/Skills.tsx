import { skillCategories } from "../data/portfolio";
import "./skills.css";

export function Skills() {
  return (
    <section className="section skills" id="skills" aria-labelledby="skills-heading">
      <div className="container container--wide">
        <div className="skills__head reveal">
          <p className="eyebrow">Stuff I&rsquo;m good at</p>
          <h2 className="skills__title" id="skills-heading">My <span className="serif">tech stack.</span></h2>
          <p className="skills__sub">Tools and technologies I use to build, learn, and ship real projects.</p>
        </div>
        <div className="skills__grid">
          {skillCategories.map((cat, i) => (
            <div className="skill-card reveal" key={cat.id} style={{ ["--reveal-delay" as string]: `${i * 60}ms` }}>
              <div className="skill-card__top">
                <span className="skill-card__num">0{i + 1}</span>
                <h3 className="skill-card__title">{cat.title}</h3>
              </div>
              <div className="skill-card__tags">
                {cat.skills.map((s) => (
                  <span className="skill-card__tag" key={s.name}>{s.name}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}