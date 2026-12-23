"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Bot,
  Brain,
  Camera,
  Code2,
  Command,
  Cpu,
  Download,
  ExternalLink,
  FlaskConical,
  FolderKanban,
  Home,
  Layers,
  Mail,
  Monitor,
  Moon,
  Palette,
  RotateCcw,
  Search,
  Sun,
  Terminal,
  User,
} from "lucide-react";
import type { ComponentType } from "react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/BrandIcons";
import { profile, projects } from "@/config/portfolio";
import { useApp } from "@/components/providers/AppProviders";
import { useModeSwitch } from "@/hooks/useModeSwitch";
import { QUALITY_ORDER, QUALITY_LABELS, type QualityLevel } from "@/lib/quality";

type PaletteIcon = ComponentType<{ size?: number | string; className?: string; "aria-hidden"?: boolean | "true" | "false" }>;

interface PaletteItem {
  id: string;
  group: string;
  title: string;
  subtitle?: string;
  keywords: string;
  icon: PaletteIcon;
  run: () => void;
}

export default function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const { toggleTheme, setQuality, quality } = useApp();
  const { switchMode } = useModeSwitch();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [portalReady, setPortalReady] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<Element | null>(null);

  useEffect(() => setPortalReady(true), []);

  const close = useCallback(() => {
    onClose();
    setQuery("");
    setActive(0);
    if (previousFocus.current instanceof HTMLElement) previousFocus.current.focus();
  }, [onClose]);

  const openAi = useCallback((prompt?: string) => {
    window.dispatchEvent(new CustomEvent("uday:ai-open", { detail: { prompt } }));
  }, []);

  const items = useMemo<PaletteItem[]>(() => {
    const go = (href: string) => () => {
      router.push(href);
    };
    const list: PaletteItem[] = [
      { id: "page-home", group: "Navigate", title: "Home — THE FIFTH DIMENSION", subtitle: "The CORE, dimensions, featured work and contact", keywords: "home core hero start fifth dimension", icon: Home, run: go("/") },
      { id: "page-identity", group: "Navigate", title: "01 — Identity", subtitle: "Biography, education, certificates, resume", keywords: "about me biography education profile resume", icon: User, run: go("/identity") },
      { id: "page-engineering", group: "Navigate", title: "02 — Engineering", subtitle: "Algorithms, data structures, OS, architecture, DBMS", keywords: "engineering computer science labs algorithms", icon: Cpu, run: go("/engineering") },
      { id: "page-innovation", group: "Navigate", title: "03 — Innovation", subtitle: "Projects, case studies and architecture", keywords: "projects innovation work portfolio", icon: Layers, run: go("/innovation") },
      { id: "page-perspective", group: "Navigate", title: "04 — Perspective", subtitle: "Photography gallery, camera model and simulator", keywords: "photography photos camera gallery", icon: Camera, run: go("/perspective") },
      { id: "page-intelligence", group: "Navigate", title: "05 — Intelligence", subtitle: "UDAY.AI, RAG architecture and AI lab", keywords: "ai artificial intelligence uday.ai assistant rag", icon: Brain, run: go("/intelligence") },
      { id: "page-labs", group: "Navigate", title: "Interactive Labs", subtitle: "Engineering, AI and computer graphics laboratories", keywords: "labs simulations playground graphics ai", icon: FlaskConical, run: go("/labs") },
      { id: "page-professional", group: "Navigate", title: "Professional Mode", subtitle: "Fast, conventional portfolio for recruiters", keywords: "professional resume recruiter cv clean", icon: Monitor, run: () => switchMode("professional") },
      { id: "page-terminal", group: "Navigate", title: "Developer Terminal", subtitle: "Keyboard-driven simulated shell", keywords: "terminal shell developer cli commands", icon: Terminal, run: () => switchMode("developer") },
      { id: "page-admin", group: "Navigate", title: "Admin Dashboard", subtitle: "Private content management", keywords: "admin dashboard manage content login", icon: BookOpen, run: go("/admin") },
    ];

    projects.forEach((p) => {
      list.push({
        id: `project-${p.slug}`,
        group: "Projects",
        title: `${p.title}`,
        subtitle: `${p.status} · ${p.tagline}`,
        keywords: `${p.title} ${p.category} ${p.stack.join(" ")} ${p.status} ${p.summary}`,
        icon: FolderKanban,
        run: go(`/projects/${p.slug}`),
      });
    });

    list.push(
      { id: "ai-open", group: "Actions", title: "Ask UDAY.AI", subtitle: "Open the portfolio assistant", keywords: "ai chat ask assistant", icon: Bot, run: () => openAi() },
      { id: "ai-sharex", group: "Actions", title: "Ask UDAY.AI: Explain ShareX", subtitle: "Grounded project explanation", keywords: "ai sharex project explain", icon: Bot, run: () => openAi("Explain ShareX.") },
      { id: "mode-immersive", group: "Modes", title: "Switch to Immersive mode", subtitle: "Full cinematic 3D experience", keywords: "mode immersive 3d", icon: Layers, run: () => switchMode("immersive") },
      { id: "mode-professional", group: "Modes", title: "Switch to Professional mode", subtitle: "Clean, fast, conventional layout", keywords: "mode professional clean recruiter", icon: Monitor, run: () => switchMode("professional") },
      { id: "mode-developer", group: "Modes", title: "Switch to Developer mode", subtitle: "Terminal-first experience", keywords: "mode developer terminal", icon: Terminal, run: () => switchMode("developer") },
      { id: "mode-gallery", group: "Modes", title: "Switch to Gallery mode", subtitle: "Photography-focused presentation", keywords: "mode gallery photography", icon: Camera, run: () => switchMode("gallery") },
      { id: "theme", group: "Actions", title: "Toggle Void / Paper theme", subtitle: "Switch between dark and editorial light themes", keywords: "theme light dark paper void appearance", icon: Moon, run: toggleTheme },
      { id: "copy-email", group: "Actions", title: "Copy email address", subtitle: profile.email, keywords: "copy email contact mail", icon: Mail, run: () => { void navigator.clipboard?.writeText(profile.email).catch(() => undefined); } },
      { id: "resume", group: "Actions", title: "Download resume", subtitle: "PDF · opens in a new tab", keywords: "resume cv download pdf", icon: Download, run: () => window.open(profile.resume, "_blank", "noopener,noreferrer") },
      { id: "github", group: "Actions", title: "Open GitHub profile", subtitle: "@udaysaireddy18", keywords: "github code repositories", icon: GithubIcon, run: () => window.open(profile.github, "_blank", "noopener,noreferrer") },
      { id: "linkedin", group: "Actions", title: "Open LinkedIn profile", subtitle: "Uday Sai Reddy Medapati", keywords: "linkedin professional network", icon: LinkedinIcon, run: () => window.open(profile.linkedin, "_blank", "noopener,noreferrer") },
      { id: "replay-intro", group: "Actions", title: "Replay opening sequence", subtitle: "Watch the particle monogram again", keywords: "replay intro opening animation", icon: RotateCcw, run: () => { try { window.localStorage.removeItem("fifth-dim:intro-seen"); } catch { /* ignore */ } if (pathname === "/") window.dispatchEvent(new CustomEvent("fifth-dim:replay-intro", { detail: { replay: true } })); else router.push("/?replay=1"); } },
    );

    QUALITY_ORDER.forEach((level: QualityLevel) => {
      list.push({
        id: `quality-${level}`,
        group: "Rendering quality",
        title: `Quality: ${level[0].toUpperCase()}${level.slice(1)}${level === quality ? " (current)" : ""}`,
        subtitle: QUALITY_LABELS[level],
        keywords: `quality graphics rendering performance ${level}`,
        icon: level === "lite" ? Moon : level === "ultra" ? Sun : Palette,
        run: () => setQuality(level),
      });
    });

    return list;
  }, [pathname, quality, router, openAi, switchMode, setQuality, toggleTheme]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      const order = ["Navigate", "Actions", "Projects"];
      return [...items]
        .sort((a, b) => {
          const ga = order.indexOf(a.group);
          const gb = order.indexOf(b.group);
          return (ga === -1 ? 99 : ga) - (gb === -1 ? 99 : gb);
        })
        .slice(0, 11);
    }
    const tokens = q.split(/\s+/).filter(Boolean);
    return items
      .map((item) => {
        const title = item.title.toLowerCase();
        const hay = `${title} ${item.subtitle ?? ""} ${item.keywords} ${item.group}`.toLowerCase();
        let score = 0;
        for (const token of tokens) {
          if (!hay.includes(token)) return { item, score: -1 };
          if (title.startsWith(token)) score += 6;
          else if (title.includes(token)) score += 4;
          else if (item.keywords.toLowerCase().includes(token)) score += 2;
          else score += 1;
        }
        if (title.includes(q)) score += 3;
        return { item, score };
      })
      .filter((r) => r.score >= 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 14)
      .map((r) => r.item);
  }, [items, query]);

  useEffect(() => {
    if (!open) return;
    previousFocus.current = document.activeElement;
    document.body.classList.add("overlay-open");
    const t = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => {
      window.clearTimeout(t);
      document.body.classList.remove("overlay-open");
    };
  }, [open]);

  useEffect(() => {
    setActive(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) return;
    const id = `palette-item-${active}`;
    document.getElementById(id)?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const execute = useCallback(
    (item: PaletteItem | undefined) => {
      if (!item) return;
      close();
      // Let the dialog close before navigating / mutating scroll.
      window.setTimeout(() => item.run(), 10);
    },
    [close],
  );

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (results.length ? (a + 1) % results.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (results.length ? (a - 1 + results.length) % results.length : 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      execute(results[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    }
  };

  if (!open || !portalReady) return null;

  let lastGroup = "";

  return createPortal(
    <div className="palette-backdrop" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div
        className="palette"
        role="dialog"
        aria-modal="true"
        aria-label="Command palette — search the portfolio"
        onKeyDown={onKeyDown}
      >
        <div className="palette-input-row">
          <Search size={18} aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages, projects, labs, actions…"
            aria-label="Search commands"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-results"
            aria-activedescendant={results[active] ? `palette-item-${active}` : undefined}
            autoComplete="off"
            spellCheck={false}
          />
          <kbd>ESC</kbd>
        </div>
        <div className="palette-results" id="palette-results" role="listbox" ref={listRef}>
          {results.length === 0 && (
            <div className="palette-empty">
              <p>No commands match “{query}”.</p>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => openAi(query)}>
                Ask UDAY.AI instead <ArrowRight aria-hidden="true" />
              </button>
            </div>
          )}
          {results.map((item, i) => {
            const Icon = item.icon;
            const showGroup = item.group !== lastGroup;
            lastGroup = item.group;
            return (
              <div key={item.id}>
                {showGroup && <p className="palette-group">{item.group}</p>}
                <button
                  type="button"
                  id={`palette-item-${i}`}
                  role="option"
                  aria-selected={i === active}
                  className={`palette-item ${i === active ? "is-active" : ""}`}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => execute(item)}
                >
                  <span className="palette-item-icon">
                    <Icon size={16} aria-hidden="true" />
                  </span>
                  <span className="palette-item-text">
                    <span className="palette-item-title">{item.title}</span>
                    {item.subtitle && <span className="palette-item-sub">{item.subtitle}</span>}
                  </span>
                  <ArrowRight size={14} className="palette-item-arrow" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
        <div className="palette-footer">
          <span><kbd>↑</kbd><kbd>↓</kbd> navigate</span>
          <span><kbd>↵</kbd> select</span>
          <span><kbd>esc</kbd> close</span>
          <span className="palette-brand"><Command size={12} aria-hidden="true" /> THE FIFTH DIMENSION</span>
        </div>
      </div>
    </div>,
    document.body,
  );
}
