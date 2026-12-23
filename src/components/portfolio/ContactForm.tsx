"use client";
import { useEffect, useRef, useState } from "react";
import { Button, Field } from "@/components/ui";

const empty = { name: "", email: "", subject: "", message: "" };
export function ContactForm({ email }: { email: string }) {
  const [v, setV] = useState(empty), [err, setErr] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [fail, setFail] = useState("");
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
      setState("sent"); setV(empty);
    } catch { setFail("You appear to be offline."); setState("failed"); }
  };
  if (state === "sent") return <div role="status" className="border-t border-line pt-6"><p className="text-xl text-fg">Your message has been delivered.</p><p className="mt-2">Uday will reply by email.</p><Button className="mt-6" onClick={() => setState("idle")}>Send another</Button></div>;
  const bind = (k: keyof typeof empty) => ({ name: k, value: v[k], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { setV({ ...v, [k]: e.target.value }); if (err[k]) setErr({ ...err, [k]: "" }); } });
  return (
    <form ref={form} onSubmit={submit} noValidate className="space-y-5" aria-label="Contact">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Name" error={err.name}>{(p) => <input {...p} {...bind("name")} className="field" autoComplete="name" />}</Field>
        <Field label="Email" error={err.email}>{(p) => <input {...p} {...bind("email")} type="email" className="field" autoComplete="email" />}</Field>
      </div>
      <Field label="Subject" error={err.subject}>{(p) => <input {...p} {...bind("subject")} className="field" />}</Field>
      <Field label="Message" error={err.message}>{(p) => <textarea {...p} {...bind("message")} rows={5} className="field resize-y" />}</Field>
      <div aria-hidden className="absolute -left-[9999px]"><label>Company<input name="company" tabIndex={-1} autoComplete="off" /></label></div>
      {state === "failed" && <p role="alert" className="text-[var(--bad)]">{fail} You can also <a className="link" href={`mailto:${email}?subject=${encodeURIComponent(v.subject)}&body=${encodeURIComponent(v.message)}`}>send it by email</a>.</p>}
      <Button type="submit" solid disabled={state === "sending"}>{state === "sending" ? "Sending" : "Send message"}</Button>
    </form>
  );
}
