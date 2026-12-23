"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Bot,
  Loader2,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { promptLocales, suggestedPrompts } from "@/lib/ai/knowledge";
import { profile } from "@/config/portfolio";
import type { Locale } from "@/types/content";

interface Source {
  title: string;
  href: string;
}

interface UiMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  mode?: "local" | "gemini" | "openai";
  model?: string;
  sources?: Source[];
  notice?: string;
  streaming?: boolean;
  error?: boolean;
}

interface PendingPrompt {
  prompt: string;
  nonce: number;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

const GREETINGS: Record<Locale, string> = {
  en: "I'm UDAY.AI, an AI assistant for this portfolio. Ask me about Uday's education, skills, projects, photography or how to get in touch.",
  te: "నేను UDAY.AI — ఈ పోర్ట్‌ఫోలియో కోసం AI సహాయకుడిని. ఉదయ్ విద్య, నైపుణ్యాలు, ప్రాజెక్టులు, ఫోటోగ్రఫీ లేదా సంప్రదింపు వివరాల గురించి అడగండి.",
  hi: "मैं UDAY.AI हूँ — इस पोर्टफोलियो के लिए एक AI सहायक। उदय की शिक्षा, कौशल, प्रोजेक्ट, फोटोग्राफी या संपर्क के बारे में पूछें।",
};

const PLACEHOLDERS: Record<Locale, string> = {
  en: "Ask about education, projects, skills…",
  te: "విద్య, ప్రాజెక్టులు, నైపుణ్యాల గురించి అడగండి…",
  hi: "शिक्षा, प्रोजेक्ट, कौशल के बारे में पूछें…",
};

const LOCALE_OPTIONS: { id: Locale; label: string }[] = [
  { id: "en", label: "EN" },
  { id: "te", label: "తెలుగు" },
  { id: "hi", label: "हिंदी" },
];

function modeLabel(mode?: UiMessage["mode"]): string {
  if (mode === "gemini") return "Gemini · grounded";
  if (mode === "openai") return "OpenAI · grounded";
  return "Local guide";
}

let idCounter = 0;
const nextId = () => `m${++idCounter}`;

export default function AIDockPanel({
  open,
  onClose,
  pending,
  onPendingConsumed,
}: {
  open: boolean;
  onClose: () => void;
  pending: PendingPrompt | null;
  onPendingConsumed: () => void;
}) {
  const [locale, setLocale] = useState<Locale>("en");
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [ttsOn, setTtsOn] = useState(false);
  const [speechSupported, setSpeechSupported] = useState({ stt: false, tts: false });

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const messagesRef = useRef<UiMessage[]>([]);
  const busyRef = useRef(false);
  const ttsRef = useRef(false);
  const localeRef = useRef<Locale>("en");
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  messagesRef.current = messages;
  ttsRef.current = ttsOn;
  localeRef.current = locale;

  useEffect(() => {
    const w = window as unknown as { SpeechRecognition?: SpeechRecognitionCtor; webkitSpeechRecognition?: SpeechRecognitionCtor };
    setSpeechSupported({
      stt: Boolean(w.SpeechRecognition || w.webkitSpeechRecognition),
      tts: typeof window.speechSynthesis !== "undefined",
    });
    return () => {
      recognitionRef.current?.stop();
      abortRef.current?.abort();
      if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel();
    };
  }, []);

  const speak = useCallback((text: string, lang: Locale) => {
    if (!("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text.replace(/\[\d+\]/g, "").slice(0, 1200));
      utterance.lang = lang === "te" ? "te-IN" : lang === "hi" ? "hi-IN" : "en-IN";
      utterance.rate = 1;
      const voices = window.speechSynthesis.getVoices();
      const match = voices.find((v) => v.lang.toLowerCase().startsWith(utterance.lang.toLowerCase().slice(0, 2)));
      if (match) utterance.voice = match;
      window.speechSynthesis.speak(utterance);
    } catch {
      /* speech synthesis is optional */
    }
  }, []);

  const ask = useCallback(
    async (raw: string) => {
      const question = raw.trim().slice(0, 800);
      if (!question || busyRef.current) return;
      busyRef.current = true;
      setBusy(true);
      setVoiceError(null);
      const history: { role: "user" | "assistant"; content: string }[] = messagesRef.current
        .filter((m) => !m.error && m.content.trim() && m.role)
        .slice(-8)
        .map((m) => ({ role: m.role, content: m.content }));
      const userMessage: UiMessage = { id: nextId(), role: "user", content: question };
      const assistantId = nextId();
      setMessages((prev) => [...prev, userMessage, { id: assistantId, role: "assistant", content: "", streaming: true }]);
      setInput("");

      const controller = new AbortController();
      abortRef.current = controller;
      let fullText = "";
      let finished = false;

      const patchAssistant = (patch: Partial<UiMessage>) => {
        setMessages((prev) => prev.map((m) => (m.id === assistantId ? { ...m, ...patch } : m)));
      };

      try {
        const response = await fetch("/api/ai/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            messages: [...history, { role: "user", content: question }],
            locale: localeRef.current,
          }),
        });
        if (!response.ok) {
          const data = (await response.json().catch(() => ({}))) as { error?: string };
          throw new Error(data.error || `Request failed (${response.status})`);
        }
        if (!response.body) throw new Error("Streaming is not supported by this browser.");
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        const handleLine = (line: string) => {
          if (!line.trim()) return;
          let event: { type?: string; [key: string]: unknown };
          try {
            event = JSON.parse(line) as { type?: string };
          } catch {
            return;
          }
          if (event.type === "meta") {
            patchAssistant({
              mode: event.mode as UiMessage["mode"],
              model: typeof event.model === "string" ? event.model : undefined,
              sources: Array.isArray(event.sources) ? (event.sources as Source[]) : [],
              notice: typeof event.notice === "string" ? event.notice : undefined,
            });
          } else if (event.type === "delta" && typeof event.text === "string") {
            fullText += event.text;
            const snapshot = fullText;
            setMessages((prev) => prev.map((m) => (m.id === assistantId ? { ...m, content: snapshot } : m)));
          } else if (event.type === "done") {
            finished = true;
            patchAssistant({ streaming: false });
          } else if (event.type === "error" && typeof event.message === "string") {
            fullText += `\n${event.message}`;
            patchAssistant({ streaming: false, content: fullText });
          }
        };

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          let index = buffer.indexOf("\n");
          while (index >= 0) {
            handleLine(buffer.slice(0, index));
            buffer = buffer.slice(index + 1);
            index = buffer.indexOf("\n");
          }
        }
        if (buffer.trim()) handleLine(buffer);
        if (!finished) patchAssistant({ streaming: false });
        if (ttsRef.current && fullText.trim()) speak(fullText, localeRef.current);
      } catch (error) {
        const aborted = error instanceof DOMException && error.name === "AbortError";
        const message = aborted
          ? "Response stopped."
          : error instanceof Error
            ? error.message
            : "Something went wrong while contacting the portfolio assistant.";
        const fallback = fullText
          ? `${fullText}\n\n[${message}]`
          : `I couldn't reach the assistant service (${message}). You can still explore the portfolio or email Uday at ${profile.email}.`;
        patchAssistant({ content: fallback, streaming: false, error: true });
      } finally {
        busyRef.current = false;
        setBusy(false);
        abortRef.current = null;
      }
    },
    [speak],
  );

  // React to "Ask UDAY.AI" triggers from anywhere in the site.
  useEffect(() => {
    if (!open || !pending) return;
    const prompt = pending.prompt;
    onPendingConsumed();
    const timer = window.setTimeout(() => {
      void ask(prompt);
      inputRef.current?.focus();
    }, 80);
    return () => window.clearTimeout(timer);
  }, [open, pending, onPendingConsumed, ask]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 80);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, open]);

  const stopGeneration = () => {
    abortRef.current?.abort();
  };

  const clearChat = () => {
    abortRef.current?.abort();
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    setMessages([]);
    busyRef.current = false;
    setBusy(false);
  };

  const toggleTts = () => {
    setTtsOn((prev) => {
      const next = !prev;
      if (!next && window.speechSynthesis) window.speechSynthesis.cancel();
      return next;
    });
  };

  const startListening = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const w = window as unknown as { SpeechRecognition?: SpeechRecognitionCtor; webkitSpeechRecognition?: SpeechRecognitionCtor };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) {
      setVoiceError("Voice input isn't supported in this browser. You can still type your question.");
      return;
    }
    try {
      const recognition = new Ctor();
      recognition.lang = locale === "te" ? "te-IN" : locale === "hi" ? "hi-IN" : "en-IN";
      recognition.interimResults = false;
      recognition.continuous = false;
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript ?? "";
        if (transcript) setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      };
      recognition.onerror = (event) => {
        const map: Record<string, string> = {
          "not-allowed": "Microphone permission was denied. Voice input is optional — type instead.",
          "service-not-allowed": "Speech recognition is not allowed in this browser.",
          "no-speech": "No speech was detected. Try again.",
        };
        setVoiceError(map[event.error ?? ""] ?? "Voice input stopped unexpectedly.");
        setListening(false);
      };
      recognition.onend = () => setListening(false);
      recognitionRef.current = recognition;
      recognition.start();
      setListening(true);
      setVoiceError(null);
    } catch {
      setVoiceError("Voice input could not start. Check microphone permissions and try again.");
      setListening(false);
    }
  };

  const activeSuggestions = suggestedPrompts.slice(0, 4).map((p) => promptLocales[p]?.[locale] ?? p);
  const welcome = messages.length === 0;

  if (!open) return null;

  return (
    <section className="ai-panel" role="dialog" aria-modal="false" aria-label="UDAY.AI portfolio assistant">
      <header className="ai-panel-head">
        <div className="ai-panel-id">
          <span className="ai-panel-orb" aria-hidden="true">
            <Sparkles size={15} />
          </span>
          <div>
            <p className="ai-panel-title">
              UDAY.AI <span className="ai-panel-tag">AI assistant</span>
            </p>
            <p className="ai-panel-sub">Answers only from Uday&apos;s approved knowledge base</p>
          </div>
        </div>
        <div className="ai-panel-head-actions">
          <div className="ai-locale" role="group" aria-label="Response language">
            {LOCALE_OPTIONS.map((l) => (
              <button
                key={l.id}
                type="button"
                className={locale === l.id ? "is-active" : ""}
                aria-pressed={locale === l.id}
                onClick={() => setLocale(l.id)}
              >
                {l.label}
              </button>
            ))}
          </div>
          <button type="button" className="icon-btn ai-head-btn" onClick={onClose} aria-label="Close UDAY.AI">
            <X aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="ai-messages" ref={scrollRef} aria-live="polite" aria-relevant="additions text" tabIndex={-1}>
        {welcome && (
          <div className="ai-bubble ai-bubble-assistant">
            <span className="ai-bubble-avatar" aria-hidden="true"><Bot size={15} /></span>
            <div>
              <p>{GREETINGS[locale]}</p>
              <p className="ai-disclosure">
                I&apos;m an AI assistant, not Uday. Without an AI provider key the site answers with a local retrieval guide — clearly labelled below.
              </p>
            </div>
          </div>
        )}

        {messages.map((m) => (
          <div key={m.id} className={`ai-bubble ${m.role === "user" ? "ai-bubble-user" : "ai-bubble-assistant"}`}>
            {m.role === "assistant" && (
              <span className="ai-bubble-avatar" aria-hidden="true"><Bot size={15} /></span>
            )}
            <div className="ai-bubble-body">
              {m.role === "assistant" && m.content === "" && m.streaming && (
                <p className="ai-thinking"><Loader2 size={14} className="spin" aria-hidden="true" /> Searching approved knowledge…</p>
              )}
              {m.content && <p className="ai-bubble-text">{m.content}</p>}
              {m.role === "assistant" && !m.streaming && m.content && (
                <div className="ai-bubble-meta">
                  <span className={`ai-mode-chip ${m.mode === "local" ? "is-local" : "is-live"}`}>
                    {modeLabel(m.mode)}
                    {m.mode !== "local" && m.model ? ` · ${m.model}` : ""}
                  </span>
                  {m.notice && <span className="ai-notice">{m.notice}</span>}
                </div>
              )}
              {m.sources && m.sources.length > 0 && (
                <div className="ai-sources">
                  <span className="mono-label">Sources</span>
                  <div className="ai-source-list">
                    {m.sources.map((s) => (
                      <Link key={s.href + s.title} href={s.href} className="ai-source-chip" onClick={onClose}>
                        {s.title} <ArrowUpRight size={12} aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}

        {welcome && (
          <div className="ai-suggestions">
            {activeSuggestions.map((p) => (
              <button key={p} type="button" className="ai-suggestion" onClick={() => void ask(p)}>
                {p}
              </button>
            ))}
          </div>
        )}
      </div>

      {voiceError && <p className="ai-voice-error" role="status">{voiceError}</p>}

      <div className="ai-toolbar">
        <button
          type="button"
          className={`ai-tool-btn ${ttsOn ? "is-active" : ""}`}
          onClick={toggleTts}
          disabled={!speechSupported.tts}
          aria-pressed={ttsOn}
          title={speechSupported.tts ? "Read responses aloud (optional)" : "Speech synthesis is not supported in this browser"}
        >
          {ttsOn ? <Volume2 size={14} aria-hidden="true" /> : <VolumeX size={14} aria-hidden="true" />}
          {ttsOn ? "Voice replies on" : "Voice replies off"}
        </button>
        <span className="ai-toolbar-spacer" />
        {busy && (
          <button type="button" className="ai-tool-btn" onClick={stopGeneration}>
            <Square size={12} aria-hidden="true" /> Stop
          </button>
        )}
        <button type="button" className="ai-tool-btn" onClick={clearChat} disabled={messages.length === 0}>
          <Trash2 size={14} aria-hidden="true" /> Clear
        </button>
      </div>

      <form
        className="ai-form"
        onSubmit={(e) => {
          e.preventDefault();
          void ask(input);
        }}
      >
        <label htmlFor="ai-input" className="sr-only">Ask UDAY.AI a question</label>
        <textarea
          id="ai-input"
          ref={inputRef}
          className="ai-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void ask(input);
            }
          }}
          placeholder={PLACEHOLDERS[locale]}
          rows={1}
          maxLength={800}
          disabled={busy}
        />
        <button
          type="button"
          className={`ai-icon-btn ${listening ? "is-listening" : ""}`}
          onClick={startListening}
          disabled={!speechSupported.stt || busy}
          aria-pressed={listening}
          aria-label={listening ? "Stop voice input" : "Start voice input (optional, uses your browser)"}
          title={speechSupported.stt ? "Voice input — processed by your browser's speech service" : "Voice input isn't supported in this browser"}
        >
          {listening ? <MicOff size={16} aria-hidden="true" /> : <Mic size={16} aria-hidden="true" />}
        </button>
        <button type="submit" className="ai-send-btn" disabled={busy || !input.trim()} aria-label="Send question">
          {busy ? <Loader2 size={16} className="spin" aria-hidden="true" /> : <Send size={16} aria-hidden="true" />}
        </button>
      </form>
      <p className="ai-footnote">
        Conversations stay in this browser tab and are not saved. Never share sensitive personal data.{" "}
        <button
          type="button"
          className="ai-footnote-link"
          onClick={() => {
            setMessages([]);
            setInput("Tell me about Uday.");
            inputRef.current?.focus();
          }}
        >
          Reset
        </button>
      </p>
    </section>
  );
}
