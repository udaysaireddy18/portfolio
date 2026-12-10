import { certifications } from "../data/portfolio";
import "./achievements.css";

export function Achievements() {
  return (
    <section className="section ach" id="achievements" aria-labelledby="ach-heading">
      <div className="container container--wide">
        <div className="ach__head reveal">
          <div>
            <p className="eyebrow">Proof</p>
            <h2 className="ach__title" id="ach-heading">Certifications &amp; <span className="serif">learning.</span></h2>
          </div>
          <p className="ach__note">Real certificates. Verifiable links where available.</p>
        </div>

        <div className="ach__grid">
          {certifications.map((c, i) => (
            <article className="ach-card reveal" key={c.id} style={{ ["--reveal-delay" as string]: `${i * 70}ms` }}>
              <div className="ach-card__top">
                <span className="ach-card__num">0{i + 1}</span>
                <span className="ach-card__year">{c.completionDate ? c.completionDate.slice(0,4) : "2026"}</span>
              </div>
              <h3 className="ach-card__title">{c.title}</h3>
              <p className="ach-card__issuer">{c.issuer}</p>
              <p className="ach-card__desc">{c.description}</p>
              <div className="ach-card__actions">
                {c.verificationUrl && <a className="ach-card__link" href={c.verificationUrl} target="_blank" rel="noreferrer noopener">Verify ?</a>}
                {c.certificatePdf && <a className="ach-card__link" href={c.certificatePdf} target="_blank" rel="noreferrer noopener">View PDF ?</a>}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}