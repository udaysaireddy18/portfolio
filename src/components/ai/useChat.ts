"use client";
import { create } from "zustand";
import { core } from "@/stores/core";
import type { Lang } from "@/lib/ai/local";
export interface Message { role: "user" | "assistant"; text: string; sources?: { title: string; href: string }[]; actions?: { label: string; href: string }[]; mode?: "model" | "local"; note?: string; error?: string }
interface Chat { messages: Message[]; busy: boolean; lang: Lang; save: boolean; set: (p: Partial<Pick<Chat, "lang" | "save">>) => void; ask: (q: string) => Promise<void>; stop: () => void; clear: () => void }
let abort: AbortController | null = null, conversation: string | null = null;
/** One conversation, shared by the side panel and the Intelligence page. It lives in memory only. */
export const useChat = create<Chat>()((set, get) => ({
  messages: [], busy: false, lang: "en", save: false, set: (p) => set(p), stop: () => abort?.abort(), clear: () => { abort?.abort(); conversation = null; set({ messages: [], busy: false }); },
  ask: async (q) => {
    const text = q.trim().slice(0, 1000); if (!text || get().busy) return;
    const history = get().messages.filter((m) => m.text && !m.error).slice(-8).map(({ role, text: t }) => ({ role, text: t.slice(0, 2400) })), patch = (f: (m: Message) => Message) => set((s) => ({ messages: s.messages.map((m, i) => (i === s.messages.length - 1 ? f(m) : m)) }));
    set((s) => ({ busy: true, messages: [...s.messages, { role: "user", text }, { role: "assistant", text: "" }] })); abort = new AbortController(); core.activity = 0.6; if (get().save) conversation ??= crypto.randomUUID();
    try {
      const r = await fetch("/api/chat", { method: "POST", signal: abort.signal, headers: { "content-type": "application/json" }, body: JSON.stringify({ message: text, history, lang: get().lang, save: get().save, ...(get().save && conversation ? { conversation } : {}) }) });
      if (!r.ok || !r.body) { const e = await r.json().catch(() => null); throw new Error(e?.error ?? "The assistant is not available right now."); }
      const rd = r.body.pipeThrough(new TextDecoderStream()).getReader(); let buf = "";
      for (;;) { const { done, value } = await rd.read(); if (done) break; buf += value; const l = buf.split("\n"); buf = l.pop()!; for (const x of l) { if (!x) continue; const e = JSON.parse(x); core.activity = 1; if (e.type === "meta") patch((m) => ({ ...m, mode: e.mode, sources: e.sources, note: e.note })); else if (e.type === "text") patch((m) => ({ ...m, text: m.text + e.text })); else if (e.type === "action") patch((m) => ({ ...m, actions: [...(m.actions ?? []), { label: e.label, href: e.href }] })); else if (e.type === "error") patch((m) => ({ ...m, error: e.error })); } }
    } catch (e) { const stopped = e instanceof Error && e.name === "AbortError"; patch((m) => ({ ...m, error: stopped ? (m.text ? undefined : "Stopped.") : navigator.onLine ? (e instanceof Error ? e.message : "The assistant is not available right now.") : "You are offline. The assistant needs a connection." })); }
    core.activity = 0; set({ busy: false });
  },
}));
