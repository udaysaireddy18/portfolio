import { profile } from "../data/portfolio";
import "./marquee.css";

const items = [
  "Software Development",
  "Data & Databases",
  "Web Experiences",
  "Photography",
  "Python",
  "JavaScript",
  "AI-powered Apps",
  "Creative Problem Solving",
];

export function Marquee() {
  const row = [...items, ...items];
  return (
    <div className="mwrap" aria-hidden="true">
      <div className="mwrap__label">Things I do</div>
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