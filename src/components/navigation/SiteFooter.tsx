"use client";

import Link from "next/link";
import { ArrowUp, Mail, SunMoon } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/BrandIcons";
import { dimensions, profile } from "@/config/portfolio";
import { useApp } from "@/components/providers/AppProviders";
import { MODE_INFO, useModeSwitch } from "@/hooks/useModeSwitch";

export default function SiteFooter() {
  const { theme, toggleTheme, mode } = useApp();
  const { switchMode } = useModeSwitch();

  return (
    <footer className="site-footer">
      <div className="site-container">
        <div className="footer-top">
          <div className="footer-statement">
            <p className="eyebrow">End of transmission</p>
            <p className="footer-big">
              Still exploring <span className="serif-italic">the fifth dimension.</span>
            </p>
            <div className="footer-contact-line">
              <a href={`mailto:${profile.email}`} className="footer-email">{profile.email}</a>
              <span className="muted">·</span>
              <span className="muted">{profile.location}</span>
            </div>
          </div>

          <div className="footer-cols">
            <div className="footer-col">
              <p className="mono-label">Dimensions</p>
              <ul>
                {dimensions.map((d) => (
                  <li key={d.id}>
                    <Link href={d.route}>
                      <span className="footer-index">{d.number}</span> {d.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="footer-col">
              <p className="mono-label">Explore</p>
              <ul>
                <li><Link href="/labs">Interactive Labs</Link></li>
                <li><Link href="/innovation">Projects</Link></li>
                <li><Link href="/professional">Professional Profile</Link></li>
                <li><Link href="/terminal">Developer Terminal</Link></li>
                <li><Link href="/identity#resume">Resume</Link></li>
                <li><Link href="/admin">Admin</Link></li>
              </ul>
            </div>
            <div className="footer-col">
              <p className="mono-label">Connect</p>
              <ul>
                <li>
                  <a href={profile.github} target="_blank" rel="noopener noreferrer"><GithubIcon size={14} /> GitHub</a>
                </li>
                <li>
                  <a href={profile.linkedin} target="_blank" rel="noopener noreferrer"><LinkedinIcon size={14} /> LinkedIn</a>
                </li>
                <li>
                  <a href={`mailto:${profile.email}`}><Mail size={14} aria-hidden="true" /> Email</a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="footer-modes" aria-label="Switch experience mode">
          {MODE_INFO.map((m) => (
            <button key={m.id} type="button" className={`footer-mode-btn ${mode === m.id ? "is-active" : ""}`} onClick={() => switchMode(m.id)} aria-pressed={mode === m.id}>
              {m.name}
            </button>
          ))}
        </div>

        <div className="footer-wordmark" aria-hidden="true">
          THE FIFTH <span className="serif-italic">Dimension</span>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} {profile.fullName}. Built with Next.js, Three.js, Supabase & care.</p>
          <div className="footer-bottom-actions">
            <button type="button" className="footer-text-btn" onClick={toggleTheme}>
              <SunMoon size={14} aria-hidden="true" /> {theme === "dark" ? "Paper theme" : "Void theme"}
            </button>
            <a href="#top" className="footer-text-btn" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
              <ArrowUp size={14} aria-hidden="true" /> Back to top
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
