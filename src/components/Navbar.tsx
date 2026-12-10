import { profile } from "../data/portfolio";
import { scrollToSection } from "../utils/scrollToSection";
import { useEffect, useState } from "react";
import "./navbar.css";

const links = [
  { id: "projects", label: "Work" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const go = (id: string) => { setOpen(false); scrollToSection(id); };

  return (
    <header className={`nav ${scrolled ? "nav--scrolled" : ""}`}>
      <div className="nav__inner container container--wide">
        <a className="nav__brand" href="#home" onClick={(e) => { e.preventDefault(); go("home"); }}>
          <span className="nav__logo">Uday<span>.</span></span>
        </a>
        <nav className="nav__links" aria-label="Primary">
          {links.map((l) => (
            <a key={l.id} className="nav__link" href={`#${l.id}`} onClick={(e) => { e.preventDefault(); go(l.id); }}>{l.label}</a>
          ))}
        </nav>
        <div className="nav__right">
          <a className="nav__resume" href={profile.resume} target="_blank" rel="noreferrer noopener">Resume</a>
          <button className="nav__cta" onClick={() => go("contact")}>Set up a meet</button>
          <button className="nav__burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(v => !v)}>
            <span /><span />
          </button>
        </div>
      </div>
      {open && (
        <div className="nav__mobile">
          <div className="container container--wide nav__mobile-inner">
            {links.map((l) => <button key={l.id} className="nav__mobile-link" onClick={() => go(l.id)}>{l.label}</button>)}
            <a className="nav__mobile-link" href={profile.resume} target="_blank" rel="noreferrer noopener">Resume</a>
          </div>
        </div>
      )}
    </header>
  );
}