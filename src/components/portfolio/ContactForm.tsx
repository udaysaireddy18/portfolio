"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, CheckCircle2, Loader2, Send, TriangleAlert } from "lucide-react";
import { profile } from "@/config/portfolio";

type Status = "idle" | "submitting" | "success" | "error";

export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [feedback, setFeedback] = useState("");
  const [errorField, setErrorField] = useState<string | null>(null);
  const startedAt = useRef<number>(Date.now());
  const formRef = useRef<HTMLFormElement>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") return;
    const form = event.currentTarget;
    const fd = new FormData(form);
    const payload = {
      name: String(fd.get("name") ?? "").trim(),
      email: String(fd.get("email") ?? "").trim(),
      subject: String(fd.get("subject") ?? "").trim(),
      message: String(fd.get("message") ?? "").trim(),
      website: String(fd.get("website") ?? ""),
      startedAt: startedAt.current,
    };

    // Fast client-side hints; the server performs the authoritative validation.
    if (payload.name.length < 2) return fail("Please enter your name.", "name");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) return fail("Please enter a valid email address.", "email");
    if (payload.subject.length < 2) return fail("Please add a subject.", "subject");
    if (payload.message.length < 10) return fail("Please write at least 10 characters.", "message");

    setStatus("submitting");
    setFeedback("");
    setErrorField(null);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        delivered?: boolean;
        message?: string;
        error?: string;
        mailto?: string;
        field?: string;
      };
      if (!response.ok || !data.ok) {
        return failServer(data.error || "The message could not be sent. Please try again or email Uday directly.", data.field ?? null);
      }
      setStatus("success");
      setFeedback(data.message || "Thank you — your message has been received.");
      if (data.delivered) {
        formRef.current?.reset();
        startedAt.current = Date.now();
      } else if (data.mailto) {
        // No server inbox configured: hand off to the visitor's mail app.
        window.setTimeout(() => {
          window.location.href = data.mailto as string;
        }, 400);
        formRef.current?.reset();
      }
    } catch {
      failServer(`Network error — please check your connection or email ${profile.email} directly.`, null);
    }

    function fail(message: string, field: string | null) {
      setStatus("error");
      setFeedback(message);
      setErrorField(field);
      if (field) {
        const el = formRef.current?.elements.namedItem(field);
        if (el instanceof HTMLElement) el.focus();
      }
    }

    function failServer(message: string, field: string | null) {
      setStatus("error");
      setFeedback(message);
      setErrorField(field);
    }
  }

  const invalid = (field: string) => (errorField === field ? "true" : undefined);

  return (
    <form ref={formRef} className="contact-form" onSubmit={onSubmit} noValidate aria-label="Contact Uday">
      <div className="contact-form-row">
        <div className="field">
          <label htmlFor="contact-name">Your name</label>
          <input id="contact-name" name="name" className="input" type="text" autoComplete="name" placeholder="Ada Lovelace" required maxLength={80} aria-invalid={invalid("name")} aria-describedby={errorField === "name" ? "contact-feedback" : undefined} />
        </div>
        <div className="field">
          <label htmlFor="contact-email">Email</label>
          <input id="contact-email" name="email" className="input" type="email" autoComplete="email" placeholder="you@example.com" required maxLength={160} aria-invalid={invalid("email")} aria-describedby={errorField === "email" ? "contact-feedback" : undefined} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="contact-subject">Subject</label>
        <input id="contact-subject" name="subject" className="input" type="text" placeholder="Internship, collaboration, or a hello" required maxLength={120} aria-invalid={invalid("subject")} aria-describedby={errorField === "subject" ? "contact-feedback" : undefined} />
      </div>
      <div className="field">
        <label htmlFor="contact-message">Message</label>
        <textarea id="contact-message" name="message" className="textarea" placeholder="Tell me what you are building or dreaming up…" required minLength={10} maxLength={4000} aria-invalid={invalid("message")} aria-describedby={errorField === "message" ? "contact-feedback" : undefined} />
      </div>
      {/* Honeypot — hidden from people and assistive tech, tempting to bots. */}
      <div className="hp-field" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="contact-form-actions">
        <button type="submit" className="btn btn-primary" disabled={status === "submitting"}>
          {status === "submitting" ? (
            <>
              <Loader2 size={15} className="spin" aria-hidden="true" /> Sending…
            </>
          ) : (
            <>
              <Send size={15} aria-hidden="true" /> Send message
            </>
          )}
        </button>
        <p className="contact-form-note">
          Prefer email? Write to{" "}
          <a href={`mailto:${profile.email}`} className="inline-link">{profile.email}</a>
          <ArrowUpRight size={12} aria-hidden="true" />
        </p>
      </div>

      <div id="contact-feedback" role="status" aria-live="polite" className={`contact-feedback ${status === "success" ? "is-success" : status === "error" ? "is-error" : ""}`}>
        {status === "success" && (
          <>
            <CheckCircle2 size={16} aria-hidden="true" /> <span>{feedback}</span>
          </>
        )}
        {status === "error" && (
          <>
            <TriangleAlert size={16} aria-hidden="true" /> <span>{feedback}</span>
          </>
        )}
      </div>
    </form>
  );
}
