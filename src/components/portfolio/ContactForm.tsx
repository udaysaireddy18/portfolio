"use client";
import { useEffect, useRef, useState } from "react";
import { Button, Field, Icon } from "@/components/ui";

const empty = { name: "", email: "", subject: "", message: "" };
export function ContactForm({ email }: { email: string }) {
  const [v, setV] = useState(empty), [err, setErr] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [fail, setFail] = useState("");
  const draftSubject = useRef("");
  const opened = useRef(0), form = useRef<HTMLFormElement>(null);
  useEffect(() => { opened.current = Date.now(); }, []);
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trap = String(new FormData(e.currentTarget).get("company") ?? "");
    // Validation code loads on first submit; it is not needed to read the page.
    const { contactSchema, fieldErrors } = await import("@/lib/validation/contact");
    const r = contactSchema.safeParse(v);
    if (!r.success) { const m = fieldErrors(r.error); setErr(m); form.current?.querySelector<HTMLElement>(`[name="${Object.keys(m)[0]}"]`)?.focus(); return; }
    setErr({}); setState("sending");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...r.data, company: trap, elapsed: Date.now() - opened.current }) });
      const body = (await res.json().catch(() => ({}))) as { error?: string; fields?: Record<string, string> };
      if (!res.ok) { if (body.fields) setErr(body.fields); setFail(body.error ?? "The message could not be sent."); setState("failed"); return; }
      draftSubject.current = ""; setState("sent"); setV(empty);
    } catch { setFail("You appear to be offline."); setState("failed"); }
  };
  if (state === "sent") return (
    <div role="status" className="contact-success">
      <Icon name="check" size={44} />
      <h3>Message received.</h3>
      <p>Thanks for reaching out. I’ll reply by email.</p>
      <Button className="mt-6" onClick={() => setState("idle")}>Send another message</Button>
    </div>
  );
  const topics = ["Project idea", "Job opportunity", "Photography", "Just saying hi"];
  const bind = (k: keyof typeof empty) => ({ name: k, value: v[k], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { setV({ ...v, [k]: e.target.value }); if (err[k]) setErr({ ...err, [k]: "" }); } });
  return (
    <form ref={form} onSubmit={submit} noValidate className="space-y-5" aria-label="Contact">
      <div className="contact-topics">
        <p>What’s on your mind?</p>
        <div role="group" aria-label="Suggested subjects">
          {topics.map(topic =>
            <button key={topic} type="button" aria-pressed={v.subject === topic} onClick={() => {
              if (!topics.includes(v.subject)) draftSubject.current = v.subject;
              setV({ ...v, subject: v.subject === topic ? draftSubject.current : topic });
              setErr({ ...err, subject: "" });
            }}>{topic}</button>)}
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Name" error={err.name}>{(p) => <input {...p} {...bind("name")} className="field" autoComplete="name" placeholder="Your name" />}</Field>
        <Field label="Email" error={err.email}>{(p) => <input {...p} {...bind("email")} type="email" className="field" autoComplete="email" placeholder="you@example.com" />}</Field>
      </div>
      <Field label="Subject" error={err.subject}>{(p) => <input {...p} {...bind("subject")} placeholder="Choose a topic or write your own" className="field" />}</Field>
      <Field label="Message" error={err.message}>{(p) => <textarea {...p} {...bind("message")} rows={4} placeholder="Tell me a little more…" className="field resize-y" />}</Field>
      <div aria-hidden className="absolute -left-[9999px]"><label>Company<input name="company" tabIndex={-1} autoComplete="off" /></label></div>
      {state === "failed" && <p role="alert" className="text-[var(--bad)]">{fail} You can also <a className="link" href={`mailto:${email}?subject=${encodeURIComponent(v.subject)}&body=${encodeURIComponent(v.message)}`}>send it by email</a>.</p>}
      <Button type="submit" solid disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send message"} <Icon name="send" size={18} /></Button>
    </form>
  );
}
