"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Content } from "@/types/content";
import { complete, execute, type Out } from "@/lib/terminal";
import { useUI } from "@/stores/ui";
import { useSwitchMode } from "@/components/navigation/useSwitchMode";
import { Button } from "@/components/ui";
interface Line { cmd: string; out: Out }
export function Terminal({ content }: { content: Content }) {
  const [lines, setLines] = useState<Line[]>([]), [v, setV] = useState(""), [past, setPast] = useState<string[]>([]), [at, setAt] = useState(-1), [options, setOptions] = useState<string[]>([]), input = useRef<HTMLInputElement>(null), box = useRef<HTMLDivElement>(null), router = useRouter(), switchMode = useSwitchMode();
  useEffect(() => { box.current?.scrollTo({ top: box.current.scrollHeight }); }, [lines, options]);
  const run = (cmd: string) => {
    const out = execute(cmd, content), e = out.effect; setV(""); setAt(-1); setOptions([]); if (cmd.trim()) setPast((p) => [cmd, ...p.filter((x) => x !== cmd)].slice(0, 50)); if (e && "clear" in e) return setLines([]); setLines((l) => [...l, { cmd, out }].slice(-120));
    if (!e) return; if ("go" in e) router.push(e.go); else if ("theme" in e) useUI.setState({ theme: e.theme }); else if ("quality" in e) useUI.setState({ quality: e.quality, qualityChosen: true }); else if ("mode" in e) switchMode(e.mode); else if ("ask" in e) useUI.setState({ ai: true, aiPrompt: e.ask }); else if ("download" in e) location.assign(e.download);
  };
  const key = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Tab" && v.trim() && !e.shiftKey) { const r = complete(v, content); if (r.line !== v || r.options.length) { e.preventDefault(); setV(r.line); setOptions(r.options); } } else if (e.key === "ArrowUp") { e.preventDefault(); const n = Math.min(past.length - 1, at + 1); if (n >= 0) { setAt(n); setV(past[n]); } } else if (e.key === "ArrowDown") { e.preventDefault(); const n = at - 1; setAt(Math.max(-1, n)); setV(n >= 0 ? past[n] : ""); } else if (e.key === "l" && e.ctrlKey) { e.preventDefault(); setLines([]); }
  };
  return (
    <div className="border border-line bg-bg1"><div ref={box} data-lenis-prevent className="tech h-[min(62svh,40rem)] overflow-y-auto p-4 leading-6 sm:p-6" onClick={() => { if (!getSelection()?.toString()) input.current?.focus({ preventScroll: true }); }}>
      <p>THE FIFTH DIMENSION. A simulated terminal over this portfolio. It cannot run programs.</p><p className="mb-4">Type <span className="text-accent">help</span> to begin.</p>
      <div role="log" aria-label="Output">{lines.map((l, i) => <div key={i} className="mb-4"><p><span className="text-accent" aria-hidden>guest@uday:~$ </span><span className="text-fg">{l.cmd}</span></p>{l.out.text && <pre className={`whitespace-pre-wrap break-words font-[inherit] ${l.out.bad ? "text-[var(--warn)]" : ""}`}>{l.out.text}</pre>}{!!l.out.links?.length && <p className="flex flex-wrap gap-x-5">{l.out.links.map((x) => x.href.startsWith("/") ? <Link key={x.href + x.label} href={x.href} className="link text-fg">{x.label}</Link> : <a key={x.href + x.label} href={x.href} className="link text-fg">{x.label}</a>)}</p>}</div>)}</div>
      <form className="flex items-baseline gap-2" onSubmit={(e) => { e.preventDefault(); run(v); }}><label htmlFor="cmd" className="shrink-0 text-accent"><span className="sr-only">Command</span><span aria-hidden>guest@uday:~$</span></label><input id="cmd" ref={input} value={v} onChange={(e) => { setV(e.target.value); setOptions([]); }} onKeyDown={key} autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} className="min-w-0 flex-1 bg-transparent text-fg caret-[var(--accent)] outline-none" /></form>{options.length > 0 && <p className="text-mute" role="status">{options.join("  ")}</p>}</div>
      <div className="scroll-x no-bar flex gap-2 border-t border-line p-3" aria-label="Common commands">{["help", "about", "projects", "project sharex", "skills", "labs", "certificates", "resume", "contact", "clear"].map((c) => <Button key={c} sm className="shrink-0 font-mono" onClick={() => run(c)}>{c}</Button>)}</div></div>
  );
}
