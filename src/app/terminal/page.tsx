import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Command, Terminal as TerminalIcon } from "lucide-react";
import DeveloperTerminal from "@/components/terminal/DeveloperTerminal";

export const metadata: Metadata = {
  title: "Developer Terminal — A simulated shell for the portfolio",
  description:
    "Explore The Fifth Dimension from a simulated developer shell: about, education, skills, projects, labs, theme and mode commands. A navigation interface — nothing executes on a server.",
  alternates: { canonical: "/terminal" },
};

export default function TerminalPage() {
  return (
    <>
      <section className="dim-hero terminal-hero" aria-labelledby="terminal-page-title">
        <div className="site-container">
          <div className="dim-hero-copy">
            <p className="eyebrow">
              <TerminalIcon size={13} aria-hidden="true" /> Developer mode
            </p>
            <h1 className="dim-hero-title" id="terminal-page-title">
              Talk to the portfolio <br />
              <span className="serif-italic">like a shell.</span>
            </h1>
            <p className="dim-hero-lead">
              A simulated developer shell that navigates this site. Commands open real pages, switch themes and modes,
              and ask UDAY.AI questions — they never run anything on a server.
            </p>
            <div className="dim-hero-actions">
              <a href="#terminal" className="btn btn-primary">
                <TerminalIcon size={15} aria-hidden="true" /> Start typing
              </a>
              <Link href="/labs" className="btn btn-ghost">
                Prefer visual demos? Open labs <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
            <dl className="dim-hero-facts">
              <div>
                <dt className="mono-label">Commands</dt>
                <dd>help · about · projects · skills · education</dd>
              </div>
              <div>
                <dt className="mono-label">Tools</dt>
                <dd>ai · lab · theme · mode · quality · replay</dd>
              </div>
              <div>
                <dt className="mono-label">History</dt>
                <dd>↑ / ↓ recall · stored only in this browser</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="dim-section terminal-section" id="terminal" aria-label="Developer terminal">
        <div className="site-container">
          <DeveloperTerminal />
          <p className="terminal-palette-hint">
            <Command size={13} aria-hidden="true" /> Tip: press <kbd>Ctrl</kbd> / <kbd>⌘</kbd> + <kbd>K</kbd> on any
            page to open the command palette, or type <code>help</code> above for every command.
          </p>
        </div>
      </section>
    </>
  );
}
