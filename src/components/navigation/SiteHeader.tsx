"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Brain, Check, ChevronDown, Command, Menu, Search, Sparkles, SunMoon, X } from "lucide-react";
import { dimensions } from "@/config/portfolio";
import { useApp } from "@/components/providers/AppProviders";
import { MODE_INFO, useModeSwitch } from "@/hooks/useModeSwitch";
import { QUALITY_LABELS, QUALITY_ORDER, type QualityLevel } from "@/lib/quality";
import CommandPalette from "@/components/navigation/CommandPalette";

const isMac = () => typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

export default function SiteHeader() {
  const pathname = usePathname();
  const { mode, toggleTheme, theme, quality, setQuality, suggestedQuality } = useApp();
  const { switchMode } = useModeSwitch();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [modeOpen, setModeOpen] = useState(false);
  const [mac, setMac] = useState(false);
  const modeRef = useRef<HTMLDivElement>(null);

  const closePalette = useCallback(() => setPaletteOpen(false), []);

  useEffect(() => {
    setMac(isMac());
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setModeOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!modeOpen) return;
    const onDown = (e: MouseEvent) => {
      if (modeRef.current && !modeRef.current.contains(e.target as Node)) setModeOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setModeOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [modeOpen]);

  useEffect(() => {
    document.body.classList.toggle("overlay-open", mobileOpen);
    return () => document.body.classList.remove("overlay-open");
  }, [mobileOpen]);

  const openAi = (prompt?: string) => {
    setMobileOpen(false);
    window.dispatchEvent(new CustomEvent("uday:ai-open", { detail: { prompt } }));
  };

  const isActive = (route: string, id: string) =>
    pathname === route || (id === "innovation" && pathname.startsWith("/projects"));

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to main content
      </a>
      <header className={`site-header ${scrolled ? "is-scrolled" : ""}`} data-mode={mode}>
        <div className="site-header-inner site-container">
          <Link href="/" className="brand" aria-label="THE FIFTH DIMENSION — home">
            <span className="brand-mark" aria-hidden="true">
              U
            </span>
            <span className="brand-text">
              <span className="brand-name">THE FIFTH DIMENSION</span>
              <span className="brand-sub">MEDAPATI UDAY SAI REDDY</span>
            </span>
          </Link>

          <nav className="desktop-nav" aria-label="The five dimensions">
            {dimensions.map((dim) => (
              <Link
                key={dim.id}
                href={dim.route}
                className={`desktop-nav-link ${isActive(dim.route, dim.id) ? "is-active" : ""}`}
                aria-current={isActive(dim.route, dim.id) ? "page" : undefined}
              >
                <span className="desktop-nav-num">{dim.number}</span>
                {dim.name}
              </Link>
            ))}
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="palette-trigger"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open command palette and search"
              aria-haspopup="dialog"
            >
              <Search size={15} aria-hidden="true" />
              <span className="palette-trigger-label">Search</span>
              <kbd>{mac ? "⌘" : "Ctrl"} K</kbd>
            </button>

            <div className="mode-menu-wrap" ref={modeRef}>
              <button
                type="button"
                className="mode-trigger"
                aria-haspopup="menu"
                aria-expanded={modeOpen}
                onClick={() => setModeOpen((o) => !o)}
              >
                <span className="status-dot" aria-hidden="true" />
                <span className="mode-trigger-label">{mode}</span>
                <ChevronDown size={14} aria-hidden="true" />
              </button>
              {modeOpen && (
                <div className="mode-menu" role="menu" aria-label="Experience mode and display settings">
                  <p className="mode-menu-heading mono-label">Experience mode</p>
                  {MODE_INFO.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={mode === m.id}
                      className={`mode-menu-item ${mode === m.id ? "is-active" : ""}`}
                      onClick={() => {
                        setModeOpen(false);
                        switchMode(m.id);
                      }}
                    >
                      <span>
                        <strong>{m.name}</strong>
                        <small>{m.description}</small>
                      </span>
                      {mode === m.id && <Check size={15} aria-hidden="true" />}
                    </button>
                  ))}
                  <div className="mode-menu-divider" />
                  <button type="button" role="menuitem" className="mode-menu-row" onClick={toggleTheme}>
                    <span><SunMoon size={15} aria-hidden="true" /> {theme === "dark" ? "Switch to Paper theme" : "Switch to Void theme"}</span>
                    <span className="mono-label">{theme}</span>
                  </button>
                  <label className="mode-menu-row mode-menu-quality">
                    <span><Command size={15} aria-hidden="true" /> Render quality</span>
                    <select
                      value={quality}
                      onChange={(e) => setQuality(e.target.value as QualityLevel)}
                      aria-label="Rendering quality"
                      className="quality-select"
                    >
                      {QUALITY_ORDER.map((q) => (
                        <option key={q} value={q}>
                          {q} {q === suggestedQuality ? "(suggested)" : ""}
                        </option>
                      ))}
                    </select>
                  </label>
                  <p className="mode-menu-note">{QUALITY_LABELS[quality]}</p>
                  <button type="button" role="menuitem" className="mode-menu-row" onClick={() => { setModeOpen(false); setMobileOpen(false); setPaletteOpen(true); }}>
                    <span><Sparkles size={15} aria-hidden="true" /> All commands</span>
                    <kbd>{mac ? "⌘" : "Ctrl"} K</kbd>
                  </button>
                </div>
              )}
            </div>

            <button type="button" className="btn btn-accent btn-sm header-ai-btn" onClick={() => openAi()}>
              <Brain size={15} aria-hidden="true" />
              <span>Ask UDAY.AI</span>
            </button>

            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              onClick={() => setMobileOpen((o) => !o)}
            >
              {mobileOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div id="mobile-nav" className="mobile-drawer" role="dialog" aria-modal="true" aria-label="Navigation">
          <div className="mobile-drawer-inner">
            <p className="eyebrow">The five dimensions</p>
            <nav className="mobile-nav" aria-label="Dimensions">
              {dimensions.map((dim) => (
                <Link key={dim.id} href={dim.route} className={`mobile-nav-link ${isActive(dim.route, dim.id) ? "is-active" : ""}`}>
                  <span className="mobile-nav-num">{dim.number}</span>
                  <span className="mobile-nav-text">
                    <strong>{dim.name}</strong>
                    <small>{dim.tagline}</small>
                  </span>
                </Link>
              ))}
            </nav>
            <div className="mobile-drawer-extra">
              <Link href="/labs" className="mobile-extra-link">Interactive Labs</Link>
              <Link href="/professional" className="mobile-extra-link">Professional profile</Link>
              <Link href="/terminal" className="mobile-extra-link">Developer terminal</Link>
              <Link href="/admin" className="mobile-extra-link">Admin</Link>
            </div>
            <p className="eyebrow">Experience mode</p>
            <div className="mobile-modes">
              {MODE_INFO.map((m) => (
                <button key={m.id} type="button" className={`mobile-mode-btn ${mode === m.id ? "is-active" : ""}`} onClick={() => { setMobileOpen(false); switchMode(m.id); }}>
                  {m.name}
                </button>
              ))}
            </div>
            <div className="mobile-drawer-actions">
              <button type="button" className="btn btn-accent" onClick={() => openAi()}>
                <Brain size={16} aria-hidden="true" /> Ask UDAY.AI
              </button>
              <button type="button" className="btn btn-ghost" onClick={toggleTheme}>
                <SunMoon size={16} aria-hidden="true" /> {theme === "dark" ? "Paper theme" : "Void theme"}
              </button>
            </div>
          </div>
        </div>
      )}

      <CommandPalette open={paletteOpen} onClose={closePalette} />
    </>
  );
}
