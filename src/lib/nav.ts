import type { Content } from "@/types/content";
import { dimensions } from "@/config/dimensions";
import { labs, labHref } from "@/config/labs";
export interface NavItem { label: string; href: string; kind: string; words: string }
export function navItems(c: Content): NavItem[] {
  return [
    { label: "Home", href: "/", kind: "Page", words: "start core" },
    ...dimensions.map((d) => ({ label: d.name, href: d.href, kind: "Dimension", words: `${d.purpose} dimension ${d.n}` })),
    { label: "Professional profile", href: "/professional", kind: "Page", words: "resume cv recruiter summary skills education" },
    { label: "Terminal", href: "/terminal", kind: "Page", words: "developer shell command line" },
    { label: "All laboratories", href: "/labs", kind: "Page", words: "ai lab graphics lab simulations" },
    { label: "Contact", href: "/#contact", kind: "Page", words: "email message hire" },
    ...c.projects.map((p) => ({ label: p.title, href: `/projects/${p.slug}`, kind: "Project", words: `${p.stack.join(" ")} ${p.summary}` })),
    ...labs.map((l) => ({ label: l.title, href: labHref(l), kind: l.group === "ai" ? "AI lab" : l.group === "graphics" ? "Graphics lab" : "Laboratory", words: l.blurb })),
  ];
}
export function searchNav(items: NavItem[], q: string): NavItem[] {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return items.slice(0, 11);
  return items
    .map((it) => {
      const l = it.label.toLowerCase(), w = `${it.kind} ${it.words}`.toLowerCase();
      let s = 0;
      for (const t of terms) { if (l.startsWith(t)) s += 6; else if (l.includes(t)) s += 4; else if (w.includes(t)) s += 1.5; else return { it, s: 0 }; }
      return { it, s };
    })
    .filter((r) => r.s > 0).sort((a, b) => b.s - a.s).map((r) => r.it).slice(0, 12);
}
/** Turns a spoken phrase such as "go to achievements" into a destination. */
export function voiceTarget(items: NavItem[], phrase: string): NavItem | null {
  const q = phrase.toLowerCase().replace(/\b(go|to|open|show|me|the|his|take|visit|please|dimension|laboratory|section)\b/g, " ").replace(/[^\p{L}\p{N} ]/gu, " ").trim();
  return q ? searchNav(items, q)[0] ?? null : null;
}
