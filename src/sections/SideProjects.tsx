import "./side-projects.css";

const items = [
  { title: "Portfolio rebuilds", text: "Iterating on this portfolio to learn layout, motion, and product storytelling by building in public." },
  { title: "Photography & editing", text: "Capturing moments and editing visuals - the same eye for detail influences my UI and product work." },
  { title: "Next experiments", text: "More small tools and case studies are coming as I keep learning and shipping." },
];

export function SideProjects() {
  return (
    <section className="section side" id="side-projects" aria-labelledby="side-heading">
      <div className="container container--wide">
        <div className="side__head reveal">
          <p className="eyebrow">Side projects</p>
          <h2 className="side__title" id="side-heading">Small builds, <span className="serif">real learning.</span></h2>
        </div>
        <div className="side__grid">
          {items.map((it, i) => (
            <article className="side-card reveal" key={it.title} style={{ ["--reveal-delay" as string]: `${i * 80}ms` }}>
              <p className="side-card__num">0{i+1}</p>
              <h3 className="side-card__title">{it.title}</h3>
              <p className="side-card__text">{it.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}