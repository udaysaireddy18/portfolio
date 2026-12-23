"use client";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { searchNav, voiceTarget, type NavItem } from "@/lib/nav";
import { useUI } from "@/stores/ui";
import { useSpeech } from "@/hooks/speech";
import { Dialog, Icon } from "@/components/ui";
import { cn } from "@/lib/utils";
import { useSwitchMode } from "./useSwitchMode";

export default function Palette({ items }: { items: NavItem[] }) {
  const { set, theme } = useUI();
  const router = useRouter();
  const switchMode = useSwitchMode();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const close = () => set({ palette: false });
  const actions = useMemo(() => [
    { label: "Ask Uday AI", words: "assistant chat question", run: () => set({ ai: true, aiPrompt: q || null }) },
    { label: theme === "void" ? "Switch to the light theme" : "Switch to the dark theme", words: "theme pearl void appearance", run: () => set({ theme: theme === "void" ? "pearl" : "void" }) },
    { label: "Professional mode", words: "mode fast simple", run: () => switchMode("professional") },
    { label: "Developer mode", words: "mode terminal", run: () => switchMode("developer") },
    { label: "Gallery mode", words: "mode photography", run: () => switchMode("gallery") },
    { label: "Immersive mode", words: "mode 3d", run: () => switchMode("immersive") },
    { label: "Download résumé", words: "resume cv pdf", run: () => { location.href = "/api/resume"; } },
  ], [q, set, switchMode, theme]);
  const rows = useMemo(() => {
    const nav = searchNav(items, q).map((i) => ({ label: i.label, kind: i.kind, run: () => router.push(i.href) }));
    const t = q.toLowerCase().trim();
    const act = actions.filter((a) => t && `${a.label} ${a.words}`.toLowerCase().includes(t)).map((a) => ({ label: a.label, kind: "Action", run: a.run }));
    const all = [...act, ...nav];
    return all.length ? all : [{ label: `Ask Uday AI: “${q}”`, kind: "Assistant", run: () => set({ ai: true, aiPrompt: q }) }];
  }, [items, q, actions, router, set]);
  const go = (i: number) => { const r = rows[i]; if (r) { close(); r.run(); } };
  const speech = useSpeech("en-IN", (t, final) => {
    setQ(t); setSel(0);
    if (final) { const hit = voiceTarget(items, t); if (hit) { close(); router.push(hit.href); } }
  });
  return (
    <Dialog open onClose={close} label="Search and commands" className="mt-[10vh] w-[min(40rem,calc(100vw-2rem))] border border-line">
      <div className="flex items-center gap-3 border-b border-line px-4">
        <Icon name="search" className="text-mute" />
        <input autoFocus value={q} onChange={(e) => { setQ(e.target.value); setSel(0); }} role="combobox" aria-expanded aria-controls="palette-list" aria-activedescendant={`pal-${sel}`} aria-label="Search pages, projects and laboratories"
          placeholder={speech.listening ? "Listening" : "Search pages, projects, laboratories"} className="h-14 w-full min-w-0 bg-transparent text-base outline-none placeholder:text-mute"
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => (s + 1) % rows.length); }
            if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => (s - 1 + rows.length) % rows.length); }
            if (e.key === "Enter") { e.preventDefault(); go(sel); }
          }} />
        {speech.supported && <button type="button" onClick={speech.toggle} aria-pressed={speech.listening} aria-label="Voice command" className={cn("grid size-11 shrink-0 place-items-center", speech.listening ? "text-accent" : "text-mute hover:text-fg")}><Icon name="mic" /></button>}
      </div>
      {speech.error && <p role="status" className="px-4 pt-3 text-sm text-mute">{speech.error}</p>}
      <ul id="palette-list" role="listbox" aria-label="Results" className="max-h-[55vh] overflow-y-auto py-2">
        {rows.map((r, i) => (
          <li key={r.kind + r.label} id={`pal-${i}`} role="option" aria-selected={i === sel} onMouseMove={() => setSel(i)} onClick={() => go(i)}
            className={cn("flex min-h-11 cursor-pointer items-center justify-between gap-4 px-4", i === sel ? "bg-bg2 text-fg" : "")}>
            <span className="truncate">{r.label}</span><span className="shrink-0 text-sm text-mute">{r.kind}</span>
          </li>
        ))}
      </ul>
    </Dialog>
  );
}
