import { profile } from "../data/portfolio";
import "./marquee.css";

const items = [
  "C", "C++", "Python", "HTML", "CSS", "JavaScript", "MySQL", "Supabase", "Firebase", "Git", "GitHub", "Vercel", "Adobe Premiere Pro"
];

export function Marquee() {
  const row = [...items, ...items, ...items];
  return (
    <div className="mwrap" aria-label="Tech stack">
      <div className="mwrap__label">TECHSTACK</div>
      <div className="marq">
        <div className="marq__track">
          {row.map((t, i) => (
            <span className="marq__item" key={`${t}-${i}`}>
              <span className="marq__star">*</span>
              {t}
            </span>
          ))}
        </div>
      </div>
      <div className="mwrap__name">{profile.nameUpper}</div>
    </div>
  );
}