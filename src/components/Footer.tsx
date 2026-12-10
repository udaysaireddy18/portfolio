import { profile } from "../data/portfolio";
import "./footer.css";

export function Footer() {
  return (
    <footer className="footer">
      <div className="container container--wide footer__inner">
        <div className="footer__brand">
          <div className="footer__logo">Uday<span>.</span></div>
          <p className="footer__tag">Building with code. Capturing with creativity.</p>
        </div>
        <div className="footer__right">
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <p>&copy; 2026 {profile.name}</p>
        </div>
      </div>
    </footer>
  );
}