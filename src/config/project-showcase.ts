import type { Project } from "@/types/content";

export interface ProjectShowcase {
  /** Short label over the cover. */
  kicker: string;
  /** One-line caption layered over the cover image. */
  caption: string;
  /** Project screenshot in /public, or null to draw a gradient cover. */
  cover: string | null;
  coverAlt: string;
  /** Two accent colours used for the cover treatment. */
  tone: [string, string];
  /** Selected stack entries shown as chips on the cover. */
  highlights: string[];
}

export const projectShowcase: Record<string, ProjectShowcase> = {
  sharex: {
    kicker: "File sharing + AI study tools",
    caption:
      "Share course files through private links, receive them in an inbox and study them with summaries, questions and semantic search.",
    cover: "/projects/sharex-cover.webp",
    coverAlt: "ShareX home page with the headline Share Files. Share Knowledge.",
    tone: ["#8de8ff", "#3b82f6"],
    highlights: ["Node.js", "Express", "Supabase", "PostgreSQL", "Groq"],
  },
  coloursflux: {
    kicker: "Offline-first festival companion",
    caption:
      "The schedule, campus map, stalls and notices for Colours 2K27 — still there when the signal drops.",
    cover: "/projects/coloursflux-cover.webp",
    coverAlt:
      "ColoursFlux home page showing the headline Feel the Flow. Live the Colours. and the festival countdown.",
    tone: ["#e9d5ff", "#a855f7"],
    highlights: ["JavaScript", "Service Worker", "IndexedDB", "Supabase"],
  },
};

export function showcaseFor(project: Project): ProjectShowcase {
  return (
    projectShowcase[project.slug] ?? {
      kicker: "Project",
      caption: project.summary,
      cover: project.screenshots[0]?.url ?? null,
      coverAlt: project.screenshots[0]?.alt ?? "",
      tone: ["#8de8ff", "#6366f1"],
      highlights: project.stack.slice(0, 4),
    }
  );
}
