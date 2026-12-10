import { useEffect, useState } from "react";
import { profile } from "../data/portfolio";
import { scrollToSection } from "../utils/scrollToSection";
import "./navbar.css";

const links = [
  { label: "Work", id: "projects" },
  { label: "Know me", id: "about" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const go = (id: string) => { setOpen(false); scrollToSection(id); };

  return (
    <header className={`nav ${scrolled ? "nav--scrolled" : ""}`}>
      <div className="nav__inner container container--wide">
        <a className="nav__brand" href="#home" aria-label="Home" onClick={(e) => { e.preventDefault(); go("home"); }}>
          <span className="nav__logo">Uday<span>.</span></span>
        </a>

        <nav className="nav__links" aria-label="Primary">
          {links.map((l) => (
            <button key={l.id} className="nav__link" onClick={() => go(l.id)}>{l.label}</button>
          ))}
          <a className="nav__link" href={profile.resume} target="_blank" rel="noreferrer noopener">RESUME</a>
        </nav>

        <div className="nav__right">
          <a className="nav__resume" href={profile.resume} target="_blank" rel="noreferrer noopener">RESUME</a>
          <button className="nav__cta" onClick={() => go("contact")}>set up a chat</button>
          <button className={`nav__burger ${open ? "is-open" : ""}`} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
            <span /><span />
          </button>
        </div>
      </div>

      {open && (
        <div className="nav__mobile">
          <div className="container container--wide nav__mobile-inner">
            {links.map((l) => (
              <button key={l.id} className="nav__mobile-link" onClick={() => go(l.id)}>{l.label}</button>
            ))}
            <a className="nav__mobile-link" href={profile.resume} target="_blank" rel="noreferrer noopener" onClick={() => setOpen(false)}>RESUME</a>
            <button className="nav__mobile-link" onClick={() => go("contact")}>set up a chat</button>
          </div>
        </div>
      )}
    </header>
  );
}