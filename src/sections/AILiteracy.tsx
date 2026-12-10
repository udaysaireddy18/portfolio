import "./ai-literacy.css";

const cols = [
  { title: "Generative AI", items: ["Used AI to accelerate prototyping and content drafts", "Explored prompt patterns for coding and learning workflows", "Use AI as a helper, not a replacement for understanding"] },
  { title: "Build & Learn AI", items: ["ShareX uses AI-powered study assistance features", "Experimenting with practical AI integrations in student projects", "Focused on useful, understandable AI product experiences"] },
  { title: "Responsible Use", items: ["Verify outputs before using them", "Keep real project/content claims accurate", "Prefer transparent, human-reviewed work"] },
];

export function AILiteracy() {
  return (
    <section className="section ai" id="ai-literacy" aria-labelledby="ai-heading">
      <div className="container container--wide">
        <div className="ai__head reveal">
          <p className="eyebrow">AI literacy</p>
          <h2 className="ai__title" id="ai-heading">Using AI <span className="serif">thoughtfully.</span></h2>
        </div>
        <div className="ai__grid">
          {cols.map((c, i) => (
            <article className="ai-card reveal" key={c.title} style={{ ["--reveal-delay" as string]: `${i * 80}ms` }}>
              <h3 className="ai-card__title">{c.title}</h3>
              <ul className="ai-card__list">
                {c.items.map((it) => <li key={it}>{it}</li>)}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}