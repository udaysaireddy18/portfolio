import { profile } from "../data/portfolio";
import "./skills.css";

const groups = [
  {
    title: "Build",
    items: ["C", "C++", "Python", "JavaScript", "HTML", "CSS"],
  },
  {
    title: "Data & Backend",
    items: ["MySQL", "Supabase", "Firebase", "Data Analytics"],
  },
  {
    title: "Tools",
    items: ["Git", "GitHub", "VS Code", "Vercel", "Render"],
  },
  {
    title: "Creative",
    items: ["Photography", "Adobe Premiere Pro", "Visual storytelling"],
  },
];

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
          {groups.map((cat, i) => (
            <div className="skill-card reveal" key={cat.title} style={{ ["--reveal-delay" as string]: `${i * 60}ms` }}>
              <div className="skill-card__top">
                <span className="skill-card__num">0{i + 1}</span>
                <h3 className="skill-card__title">{cat.title}</h3>
              </div>
              <div className="skill-card__tags">
                {cat.items.map((s) => (
                  <span className="skill-card__tag" key={s}>{s}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="skills__foot reveal">
          <p className="skills__foot-note">Also learning: better product thinking, cleaner UI, and real-world software delivery.</p>
          <a className="projects__all" href={profile.resume} target="_blank" rel="noreferrer noopener">Resume &rarr;</a>
        </div>
      </div>
    </section>
  );
}