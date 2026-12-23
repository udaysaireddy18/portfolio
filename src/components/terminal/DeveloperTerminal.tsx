"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, CornerDownLeft, Terminal as TerminalIcon } from "lucide-react";
import { certifications, education, photographyCategories, profile, projects, samplePhotos, skillCategories } from "@/config/portfolio";
import { useApp } from "@/components/providers/AppProviders";
import { MODE_INFO, useModeSwitch } from "@/hooks/useModeSwitch";
import { QUALITY_LABELS, QUALITY_ORDER, type QualityLevel } from "@/lib/quality";
import type { ModeId } from "@/types/content";

const HISTORY_KEY = "fifth-dim:terminal-history";
const MAX_HISTORY = 80;

const TRACKS = ["engineering", "ai", "graphics"] as const;
const THEMES = ["dark", "paper"] as const;

interface TermLine {
  id: number;
  kind: "input" | "output" | "error" | "muted" | "system";
  content: ReactNode;
}

type LineDraft = { kind: TermLine["kind"]; content: ReactNode };

const QUICK_COMMANDS = ["help", "about", "projects", "skills", "contact", "ai Who is Uday?", "lab ai", "theme"];

const HELP_GROUPS: { title: string; items: [string, string][] }[] = [
  {
    title: "Navigate",
    items: [
      ["about", "Who Uday is, in a paragraph"],
      ["education", "Academic timeline"],
      ["skills", "Toolkit, listed plainly"],
      ["projects", "All projects with honest statuses"],
      ["open <slug>", "Open a project case study or site route"],
      ["certificates", "Listed credentials and pending fields"],
      ["photography", "Gallery status and categories"],
      ["resume", "Open the one-page PDF resume"],
      ["contact", "Email, location and availability"],
      ["github", "Open GitHub profile in a new tab"],
      ["linkedin", "Open LinkedIn profile in a new tab"],
    ],
  },
  {
    title: "Tools & appearance",
    items: [
      ["ai [question]", "Open UDAY.AI, optionally with a question"],
      ["lab [track]", "Open labs: engineering | ai | graphics"],
      ["theme [dark|paper]", "Switch theme (no argument toggles)"],
      ["mode <mode>", "immersive | professional | developer | gallery"],
      ["quality <level>", "ultra | high | medium | low | lite"],
    ],
  },
  {
    title: "Session",
    items: [
      ["replay", "Replay the opening sequence"],
      ["history", "Show recent commands from this browser"],
      ["clear", "Clear the terminal output"],
      ["exit", "Return to the immersive portfolio"],
    ],
  },
];

function isModeId(value: string): value is ModeId {
  return MODE_INFO.some((m) => m.id === value);
}

export default function DeveloperTerminal() {
  const router = useRouter();
  const { theme, setTheme, toggleTheme, quality, setQuality } = useApp();
  const { switchMode } = useModeSwitch();

  const idRef = useRef(0);
  const nextId = () => ++idRef.current;

  const [lines, setLines] = useState<TermLine[]>(() => [
    {
      id: ++idRef.current,
      kind: "system",
      content: (
        <>
          <strong>THE FIFTH DIMENSION</strong> · simulated developer shell
        </>
      ),
    },
    {
      id: ++idRef.current,
      kind: "muted",
      content: "This terminal is a navigation and reading interface for the portfolio — it does not execute anything on a server.",
    },
    {
      id: ++idRef.current,
      kind: "output",
      content: (
        <>
          Signed in as <strong>visitor</strong> · Type <code>help</code> to list commands, or tap a chip below.
        </>
      ),
    },
  ]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const histIndexRef = useRef(-1);
  const draftRef = useRef("");
  const outputRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(HISTORY_KEY);
      if (!raw) return;
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) setHistory(parsed.filter((v): v is string => typeof v === "string").slice(-MAX_HISTORY));
    } catch {
      /* storage may be unavailable */
    }
  }, []);

  useEffect(() => {
    const el = outputRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  const pushLines = useCallback((drafts: LineDraft[]) => {
    if (drafts.length === 0) return;
    setLines((prev) => [...prev, ...drafts.map((d) => ({ id: nextId(), ...d }))]);
  }, []);

  const remember = useCallback((command: string) => {
    setHistory((prev) => {
      const next = prev[prev.length - 1] === command ? prev : [...prev, command].slice(-MAX_HISTORY);
      try {
        window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const run = useCallback(
    (raw: string) => {
      const command = raw.trim();
      if (!command) return;

      if (command.toLowerCase() === "clear" || command.toLowerCase() === "cls") {
        setLines([]);
        return;
      }

      remember(command);
      pushLines([{ kind: "input", content: command }]);

      const [first, ...args] = command.split(/\s+/);
      const cmd = first.toLowerCase();
      const arg = args[0]?.toLowerCase() ?? "";
      const rest = command.slice(first.length).trim();
      const out: LineDraft[] = [];

      switch (cmd) {
        case "help": {
          out.push({ kind: "muted", content: "Available commands — type any of them below." });
          for (const group of HELP_GROUPS) {
            out.push({
              kind: "output",
              content: (
                <div className="term-group">
                  <span className="mono-label">{group.title}</span>
                  <ul className="term-rows">
                    {group.items.map(([name, purpose]) => (
                      <li key={name}>
                        <code>{name}</code>
                        <span>{purpose}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ),
            });
          }
          out.push({
            kind: "muted",
            content: "Use ↑ / ↓ to recall commands. Ctrl/Cmd + K opens the command palette on any page.",
          });
          break;
        }

        case "about": {
          out.push({ kind: "output", content: profile.intro });
          out.push({ kind: "output", content: profile.shortBio });
          out.push({
            kind: "output",
            content: (
              <>
                {profile.availability}{" "}
                <Link href="/identity" className="term-link">
                  Open the Identity dimension <ArrowUpRight size={12} aria-hidden="true" />
                </Link>
              </>
            ),
          });
          break;
        }

        case "education": {
          out.push({
            kind: "output",
            content: (
              <div className="term-group">
                <span className="mono-label">Education timeline</span>
                <ul className="term-rows">
                  {education.map((item) => (
                    <li key={item.id}>
                      <strong>{item.degree}</strong>
                      <span>
                        {item.institution} · {item.period} · {item.status === "current" ? "currently studying" : "completed"}
                      </span>
                    </li>
                  ))}
                </ul>
                <Link href="/identity#education" className="term-link">
                  See the timeline <ArrowUpRight size={12} aria-hidden="true" />
                </Link>
              </div>
            ),
          });
          break;
        }

        case "skills": {
          out.push({
            kind: "output",
            content: (
              <div className="term-group">
                <span className="mono-label">Toolkit · no percentage scores</span>
                <ul className="term-rows">
                  {skillCategories.map((cat) => (
                    <li key={cat.id}>
                      <strong>{cat.title}</strong>
                      <span>{cat.skills.join(", ")}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/identity#skills" className="term-link">
                  Full skills section <ArrowUpRight size={12} aria-hidden="true" />
                </Link>
              </div>
            ),
          });
          break;
        }

        case "projects": {
          out.push({
            kind: "output",
            content: (
              <div className="term-group">
                <span className="mono-label">Projects · {projects.length} entries</span>
                <ul className="term-rows">
                  {projects.map((p) => (
                    <li key={p.slug}>
                      <code>open {p.slug}</code>
                      <span>
                        <strong>{p.title}</strong> — {p.status} · {p.tagline}
                      </span>
                    </li>
                  ))}
                </ul>
                <Link href="/innovation" className="term-link">
                  Open the Innovation exhibition <ArrowUpRight size={12} aria-hidden="true" />
                </Link>
              </div>
            ),
          });
          break;
        }

        case "open": {
          if (!arg) {
            out.push({
              kind: "muted",
              content: (
                <>
                  Usage: <code>open &lt;slug&gt;</code> — slugs: {projects.map((p) => p.slug).join(", ")}. Routes: identity,
                  engineering, innovation, perspective, intelligence, labs, professional, privacy.
                </>
              ),
            });
            break;
          }
          const project = projects.find((p) => p.slug === arg);
          if (project) {
            out.push({ kind: "system", content: `Opening case study: ${project.title} (${project.status})…` });
            pushLines(out);
            router.push(`/projects/${project.slug}`);
            return;
          }
          const routes: Record<string, string> = {
            home: "/",
            identity: "/identity",
            engineering: "/engineering",
            innovation: "/innovation",
            perspective: "/perspective",
            intelligence: "/intelligence",
            labs: "/labs",
            professional: "/professional",
            privacy: "/privacy",
            terminal: "/terminal",
          };
          const target = routes[arg];
          if (target) {
            out.push({ kind: "system", content: `Opening ${target}…` });
            pushLines(out);
            router.push(target);
            return;
          }
          out.push({
            kind: "error",
            content: (
              <>
                No project or route named &ldquo;{arg}&rdquo;. Try <code>projects</code> to list case studies.
              </>
            ),
          });
          break;
        }

        case "certificates": {
          out.push({
            kind: "output",
            content: (
              <div className="term-group">
                <span className="mono-label">Listed certifications</span>
                <ul className="term-rows">
                  {certifications.map((c) => (
                    <li key={c.id}>
                      <strong>{c.title}</strong>
                      <span>
                        {c.issuer} · issued: {c.issuedAt ?? "pending confirmation"} · credential ID:{" "}
                        {c.credentialId ?? "pending confirmation"}
                      </span>
                    </li>
                  ))}
                </ul>
                <Link href="/identity#certifications" className="term-link">
                  Credentials section <ArrowUpRight size={12} aria-hidden="true" />
                </Link>
              </div>
            ),
          });
          break;
        }

        case "photography":
        case "photos": {
          out.push({
            kind: "output",
            content: (
              <div className="term-group">
                <span className="mono-label">Perspective · photography</span>
                <p>
                  Categories: {photographyCategories.join(", ")}.
                </p>
                <p>
                  Gallery status: awaiting original uploads. {samplePhotos.length} procedural plates are shown and clearly
                  marked as samples — not personal photographs.
                </p>
                <Link href="/perspective#gallery" className="term-link">
                  Open the gallery <ArrowUpRight size={12} aria-hidden="true" />
                </Link>
              </div>
            ),
          });
          break;
        }

        case "resume":
        case "cv": {
          window.open(profile.resume, "_blank", "noopener,noreferrer");
          out.push({
            kind: "system",
            content: (
              <>
                Opened resume PDF in a new tab.{" "}
                <a href={profile.resume} target="_blank" rel="noopener noreferrer" className="term-link">
                  {profile.resume} <ArrowUpRight size={12} aria-hidden="true" />
                </a>
              </>
            ),
          });
          break;
        }

        case "contact": {
          out.push({
            kind: "output",
            content: (
              <div className="term-group">
                <span className="mono-label">Contact</span>
                <ul className="term-rows">
                  <li>
                    <strong>Email</strong>
                    <span>
                      <a href={`mailto:${profile.email}`} className="term-link">{profile.email}</a>
                    </span>
                  </li>
                  <li>
                    <strong>Location</strong>
                    <span>{profile.location}</span>
                  </li>
                  <li>
                    <strong>Status</strong>
                    <span>{profile.availability}</span>
                  </li>
                </ul>
                <Link href="/#contact" className="term-link">
                  Contact form <ArrowUpRight size={12} aria-hidden="true" />
                </Link>
              </div>
            ),
          });
          break;
        }

        case "github": {
          window.open(profile.github, "_blank", "noopener,noreferrer");
          out.push({
            kind: "system",
            content: (
              <>
                Opened GitHub profile.{" "}
                <a href={profile.github} target="_blank" rel="noopener noreferrer" className="term-link">
                  {profile.github} <ArrowUpRight size={12} aria-hidden="true" />
                </a>
              </>
            ),
          });
          break;
        }

        case "linkedin": {
          window.open(profile.linkedin, "_blank", "noopener,noreferrer");
          out.push({
            kind: "system",
            content: (
              <>
                Opened LinkedIn profile.{" "}
                <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="term-link">
                  LinkedIn <ArrowUpRight size={12} aria-hidden="true" />
                </a>
              </>
            ),
          });
          break;
        }

        case "ai": {
          const question = rest.trim();
          window.dispatchEvent(new CustomEvent("uday:ai-open", { detail: question ? { prompt: question } : {} }));
          out.push({
            kind: "system",
            content: question
              ? `Opening UDAY.AI with: “${question}”. Answers come only from the approved knowledge base.`
              : "Opening UDAY.AI… Ask about education, projects or skills.",
          });
          break;
        }

        case "lab":
        case "labs": {
          const track = arg && (TRACKS as readonly string[]).includes(arg) ? arg : "";
          if (arg && !track) {
            out.push({ kind: "error", content: `Unknown lab track “${arg}”. Use: engineering, ai or graphics.` });
            break;
          }
          out.push({ kind: "system", content: `Opening interactive labs${track ? ` (${track} track)` : ""}…` });
          pushLines(out);
          router.push(track ? `/labs?tab=${track}` : "/labs");
          return;
        }

        case "theme": {
          if (!arg) {
            toggleTheme();
            out.push({ kind: "system", content: `Theme toggled to ${theme === "dark" ? "Paper" : "Void"}.` });
          } else if ((THEMES as readonly string[]).includes(arg)) {
            setTheme(arg as "dark" | "paper");
            out.push({ kind: "system", content: `Theme set to ${arg === "dark" ? "Void (dark)" : "Paper (light)"}.` });
          } else {
            out.push({ kind: "error", content: `Unknown theme “${arg}”. Use dark or paper.` });
          }
          break;
        }

        case "mode": {
          if (!arg) {
            out.push({
              kind: "output",
              content: (
                <div className="term-group">
                  <span className="mono-label">Experience modes</span>
                  <ul className="term-rows">
                    {MODE_INFO.map((m) => (
                      <li key={m.id}>
                        <code>mode {m.id}</code>
                        <span>{m.description}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ),
            });
          } else if (isModeId(arg)) {
            out.push({ kind: "system", content: `Switching to ${arg} mode…` });
            pushLines(out);
            switchMode(arg);
            return;
          } else {
            out.push({ kind: "error", content: `Unknown mode “${arg}”. Use immersive, professional, developer or gallery.` });
          }
          break;
        }

        case "quality": {
          if (!arg) {
            out.push({
              kind: "output",
              content: (
                <div className="term-group">
                  <span className="mono-label">Render quality · current: {quality}</span>
                  <ul className="term-rows">
                    {QUALITY_ORDER.map((q) => (
                      <li key={q}>
                        <code>quality {q}</code>
                        <span>{QUALITY_LABELS[q]}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ),
            });
          } else if ((QUALITY_ORDER as readonly string[]).includes(arg)) {
            setQuality(arg as QualityLevel);
            out.push({ kind: "system", content: `Render quality set to ${arg}. ${QUALITY_LABELS[arg as QualityLevel]}` });
          } else {
            out.push({ kind: "error", content: `Unknown quality “${arg}”. Use ultra, high, medium, low or lite.` });
          }
          break;
        }

        case "replay": {
          try {
            window.localStorage.removeItem("fifth-dim:intro-seen");
          } catch {
            /* ignore */
          }
          out.push({ kind: "system", content: "Replaying the opening sequence…" });
          pushLines(out);
          router.push("/?replay=1");
          return;
        }

        case "history": {
          const recent = history.filter((h) => h.toLowerCase() !== "history").slice(-20);
          out.push({
            kind: "output",
            content:
              recent.length === 0 ? (
                "No earlier commands yet."
              ) : (
                <div className="term-group">
                  <span className="mono-label">Recent commands</span>
                  <ol className="term-rows term-history-list">
                    {recent.map((h, i) => (
                      <li key={`${h}-${i}`}>
                        <span className="mono-label">{String(i + 1).padStart(2, "0")}</span>
                        <code>{h}</code>
                      </li>
                    ))}
                  </ol>
                </div>
              ),
          });
          break;
        }

        case "exit":
        case "logout": {
          out.push({ kind: "system", content: "Closing session. Returning to the immersive portfolio…" });
          pushLines(out);
          switchMode("immersive");
          return;
        }

        case "whoami": {
          out.push({ kind: "output", content: "visitor — exploring The Fifth Dimension. Type `about` to meet Uday." });
          break;
        }

        default: {
          out.push({
            kind: "error",
            content: (
              <>
                Command not found: <code>{first}</code>. Type <code>help</code> for the list of commands.
              </>
            ),
          });
        }
      }

      pushLines(out);
    },
    [history, pushLines, quality, remember, router, setQuality, setTheme, switchMode, theme, toggleTheme],
  );

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const value = input;
    setInput("");
    histIndexRef.current = -1;
    draftRef.current = "";
    run(value);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowUp") {
      if (history.length === 0) return;
      event.preventDefault();
      if (histIndexRef.current === -1) {
        draftRef.current = input;
        histIndexRef.current = history.length - 1;
      } else if (histIndexRef.current > 0) {
        histIndexRef.current -= 1;
      }
      setInput(history[histIndexRef.current] ?? "");
    } else if (event.key === "ArrowDown") {
      if (histIndexRef.current === -1) return;
      event.preventDefault();
      if (histIndexRef.current < history.length - 1) {
        histIndexRef.current += 1;
        setInput(history[histIndexRef.current] ?? "");
      } else {
        histIndexRef.current = -1;
        setInput(draftRef.current);
      }
    } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "l") {
      event.preventDefault();
      setLines([]);
    }
  };

  return (
    <section className="terminal" aria-labelledby="terminal-title">
      <div className="terminal-window">
        <div className="terminal-bar">
          <span className="terminal-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <p className="terminal-bar-title mono-label">
            <TerminalIcon size={12} aria-hidden="true" /> uday@fifth-dim: ~ — developer mode
          </p>
          <span className="terminal-bar-mode mono-label">simulated shell</span>
        </div>

        <h2 id="terminal-title" className="sr-only">
          Developer terminal
        </h2>

        <div
          className="terminal-output"
          ref={outputRef}
          role="log"
          aria-live="polite"
          aria-label="Terminal output"
          tabIndex={0}
          onClick={() => {
            if (!window.getSelection()?.toString()) document.getElementById("terminal-input")?.focus();
          }}
        >
          {lines.map((line) => (
            <div className={`terminal-line is-${line.kind}`} key={line.id}>
              {line.kind === "input" ? (
                <>
                  <span className="terminal-prompt-inline mono-label" aria-hidden="true">
                    uday@fifth-dim:~$
                  </span>
                  <span className="terminal-input-echo">{line.content}</span>
                </>
              ) : (
                <div className="terminal-line-body">{line.content}</div>
              )}
            </div>
          ))}
        </div>

        <form className="terminal-form" onSubmit={onSubmit} aria-label="Run a terminal command">
          <label htmlFor="terminal-input" className="terminal-prompt mono-label">
            uday@fifth-dim:~$
          </label>
          <input
            id="terminal-input"
            className="terminal-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="type a command — try help"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-describedby="terminal-hint"
          />
          <button type="submit" className="btn btn-accent btn-sm terminal-run" aria-label="Run command">
            <CornerDownLeft size={14} aria-hidden="true" /> Run
          </button>
        </form>

        <div className="terminal-quick" aria-label="Quick commands">
          <span className="mono-label">Try</span>
          {QUICK_COMMANDS.map((cmd) => (
            <button
              key={cmd}
              type="button"
              className="chip-btn"
              onClick={() => {
                run(cmd);
                document.getElementById("terminal-input")?.focus();
              }}
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>

      <p id="terminal-hint" className="terminal-hint">
        This shell is a navigation aid, not a real system console. Command history is kept only in this browser.{" "}
        <Link href="/labs" className="inline-link">
          Prefer visual demos? Open the labs <ArrowUpRight size={12} aria-hidden="true" />
        </Link>
      </p>
    </section>
  );
}
