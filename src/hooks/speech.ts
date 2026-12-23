"use client";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
interface Rec { lang: string; interimResults: boolean; start(): void; stop(): void; abort(): void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null; onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null }
type Ctor = new () => Rec;
const ctor = () => { const w = window as unknown as { SpeechRecognition?: Ctor; webkitSpeechRecognition?: Ctor }; return w.SpeechRecognition ?? w.webkitSpeechRecognition; };
/** Browser speech recognition. In Chrome, audio is sent to the browser vendor. */
export function useSpeech(lang: string, onText: (t: string, final: boolean) => void) {
  const supported = useSyncExternalStore(() => () => {}, () => !!ctor(), () => false);
  const [listening, set] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const rec = useRef<Rec | null>(null);
  const cb = useRef(onText);
  useEffect(() => { cb.current = onText; });
  useEffect(() => () => rec.current?.abort(), []);
  const toggle = useCallback(() => {
    if (rec.current) { rec.current.stop(); return; }
    const C = ctor(); if (!C) return;
    const r = new C(); r.lang = lang; r.interimResults = true; rec.current = r; setError(null); set(true);
    r.onresult = (e) => { const last = e.results[e.results.length - 1]; cb.current(last[0].transcript, last.isFinal); };
    r.onerror = (e) => setError(e.error === "not-allowed" ? "Microphone access was not allowed." : e.error === "no-speech" ? "No speech was heard." : "Voice input stopped.");
    r.onend = () => { rec.current = null; set(false); };
    try { r.start(); } catch { rec.current = null; set(false); }
  }, [lang]);
  return { supported, listening, error, toggle };
}
