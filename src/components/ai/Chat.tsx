"use client";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useChat, type Message } from "./useChat";
import { useSpeech } from "@/hooks/speech";
import { useUI } from "@/stores/ui";
import { Button, Icon } from "@/components/ui";
import { cn } from "@/lib/utils";
const langs = [["en", "English", "en-IN"], ["te", "తెలుగు", "te-IN"], ["hi", "हिन्दी", "hi-IN"]] as const;
const starters = { en: ["What has Uday built?", "How does ShareX store files?", "Where does he study?", "Show me the graph laboratory"], te: ["ఉదయ్ ప్రాజెక్టులు ఏమిటి?", "అతను ఎక్కడ చదువుతున్నారు?", "ఎలా సంప్రదించాలి?"], hi: ["उदय के प्रोजेक्ट कौन से हैं?", "वे कहाँ पढ़ते हैं?", "संपर्क कैसे करें?"] };
export function Chat({ tall }: { tall?: boolean }) {
  const c = useChat(), [q, setQ] = useState(""), box = useRef<HTMLDivElement>(null), stick = useRef(true), voice = langs.find((l) => l[0] === c.lang)![2];
  const speech = useSpeech(voice, (t, final) => { setQ(t); if (final) { setQ(""); void useChat.getState().ask(t); } }), prompt = useUI((s) => s.aiPrompt);
  useEffect(() => { if (prompt) { useUI.setState({ aiPrompt: null }); void useChat.getState().ask(prompt); } }, [prompt]);
  const [store, setStore] = useState(false); useEffect(() => { let on = true; fetch("/api/chat").then((r) => r.json()).then((x) => { if (on) setStore(!!x.storage); }).catch(() => {}); return () => { on = false; }; }, []);
  useEffect(() => { if (stick.current) box.current?.scrollTo({ top: box.current.scrollHeight }); }, [c.messages]);
  useEffect(() => () => { if ("speechSynthesis" in window) speechSynthesis.cancel(); }, []);
  const go = () => { if (q.trim() && !c.busy) { stick.current = true; void c.ask(q); setQ(""); } };
  return (
    <div className={cn("flex min-h-0 flex-col", tall ? "h-[min(46rem,82svh)]" : "h-full")}>
      <div ref={box} data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-7" onScroll={(e) => { const t = e.currentTarget; stick.current = t.scrollHeight - t.scrollTop - t.clientHeight < 60; }}>
        {!c.messages.length ? <div><p className="font-display text-2xl leading-tight tracking-tight text-fg sm:text-3xl">I am an AI guide to this portfolio, not Uday himself.</p><p className="mt-3 max-w-lg">I answer from what is published here, show where it came from, and say so when I do not know.</p><ul className="mt-7 space-y-1">{starters[c.lang].map((s) => <li key={s}><button type="button" lang={c.lang} onClick={() => void c.ask(s)} className="group flex min-h-11 w-full items-center justify-between gap-4 border-b border-line text-left text-fg hover:border-fg">{s}<Icon name="arrow" className="text-mute group-hover:text-fg" /></button></li>)}</ul></div>
          : <div className="space-y-8" role="log" aria-label="Conversation" aria-live="off">{c.messages.map((m, i) => <div key={i}>{m.role === "user" ? <p className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap break-words bg-fg px-4 py-2.5 text-bg">{m.text}</p> : <Answer m={m} busy={c.busy && i === c.messages.length - 1} voice={voice} />}</div>)}</div>}
        <p className="sr-only" role="status">{c.busy ? "Answering" : c.messages.at(-1)?.role === "assistant" ? c.messages.at(-1)!.text : ""}</p>
      </div>
      <div className="border-t border-line p-4 sm:px-7">
        <form className="flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); go(); }}><label htmlFor={tall ? "ask-page" : "ask-dock"} className="sr-only">Ask about the portfolio</label><textarea id={tall ? "ask-page" : "ask-dock"} rows={1} maxLength={1000} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); go(); } }} placeholder={speech.listening ? "Listening" : "Ask about the portfolio"} className="field max-h-32 min-h-11 resize-none" style={{ fieldSizing: "content" } as React.CSSProperties} />
          {speech.supported && <Button aria-label={speech.listening ? "Stop listening" : "Ask by voice"} aria-pressed={speech.listening} title="Your browser's maker may process the audio" onClick={speech.toggle} className="px-3"><Icon name={speech.listening ? "stop" : "mic"} /></Button>}{c.busy ? <Button aria-label="Stop the answer" onClick={c.stop} className="px-3"><Icon name="stop" /></Button> : <Button solid type="submit" aria-label="Send" disabled={!q.trim()} className="px-3"><Icon name="send" /></Button>}</form>
        {speech.error && <p role="alert" className="mt-2 text-sm text-[var(--warn)]">{speech.error}</p>}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-5 gap-y-1 text-sm"><div role="group" aria-label="Language" className="flex gap-4">{langs.map(([id, n]) => <button key={id} type="button" lang={id} aria-pressed={c.lang === id} onClick={() => c.set({ lang: id })} className={cn("min-h-8", c.lang === id ? "text-fg underline decoration-accent underline-offset-4" : "text-mute hover:text-fg")}>{n}</button>)}</div>
          <div className="flex items-center gap-4">{store && <label className="flex min-h-8 cursor-pointer items-center gap-2" title="Off by default. When on, this conversation is stored so Uday can improve the answers."><input type="checkbox" checked={c.save} onChange={(e) => c.set({ save: e.target.checked })} className="size-4 accent-[var(--accent)]" />Let Uday keep this chat</label>}{c.messages.length > 0 && <button type="button" onClick={c.clear} className="min-h-8 text-mute hover:text-fg">Clear</button>}</div></div>
      </div>
    </div>
  );
}
const subscribe = () => () => {};
function Answer({ m, busy, voice }: { m: Message; busy: boolean; voice: string }) {
  const [on, setOn] = useState(false), can = useSyncExternalStore(subscribe, () => "speechSynthesis" in window, () => false), used = m.mode === "model" ? (m.sources ?? []).map((s, i) => ({ ...s, n: i + 1 })).filter((s) => m.text.includes(`[${s.n}]`)) : (m.sources ?? []).map((s, i) => ({ ...s, n: i + 1 }));
  const speak = () => { if (on) { speechSynthesis.cancel(); setOn(false); return; } const u = new SpeechSynthesisUtterance(m.text.replace(/\[\d+\]/g, "")); u.lang = /[\u0C00-\u0C7F]/.test(m.text) ? "te-IN" : /[\u0900-\u097F]/.test(m.text) ? "hi-IN" : voice.startsWith("en") ? voice : "en-IN"; const v = speechSynthesis.getVoices().find((x) => x.lang.replace("_", "-").startsWith(u.lang.slice(0, 2))); if (v) u.voice = v; u.onend = u.onerror = () => setOn(false); speechSynthesis.cancel(); speechSynthesis.speak(u); setOn(true); };
  return (
    <div className="max-w-[42rem]">{m.note && <p className="mb-3 text-sm text-[var(--warn)]">{m.note}</p>}<p className="whitespace-pre-wrap break-words text-[1.0625rem] leading-relaxed text-fg">{m.text}{busy && <span aria-hidden className="caret" />}</p>{m.error && <p role="alert" className="mt-2 text-[var(--bad)]">{m.error}</p>}
      {!!m.actions?.length && <div className="mt-4 flex flex-wrap gap-2">{m.actions.map((a) => <Link key={a.href} href={a.href} onClick={() => useUI.setState({ ai: false })} className="btn btn-sm">{a.label}<Icon name="arrow" size={15} /></Link>)}</div>}
      {!busy && m.text && <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-mute">{used.length > 0 && <span>From: {used.map((s, i) => <span key={s.n}>{i > 0 && ", "}<Link href={s.href} className="link text-fg2">{m.mode === "model" && `[${s.n}] `}{s.title}</Link></span>)}</span>}{can && <button type="button" onClick={speak} className="inline-flex min-h-8 items-center gap-1.5 hover:text-fg"><Icon name={on ? "stop" : "sound"} size={15} />{on ? "Stop" : "Read aloud"}</button>}<span>{m.mode === "local" ? "Found by search, not written by a language model" : m.mode === "model" ? "Written by AI. Check important facts." : ""}</span></div>}</div>
  );
}
