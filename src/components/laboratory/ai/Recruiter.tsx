"use client";
import Link from "next/link";
import { useState } from "react";
import { assess, type Report } from "@/lib/ai/recruiter";
import type { Content } from "@/types/content";
import { useUI } from "@/stores/ui";
import { Button, Field } from "@/components/ui";
const sample = "Software Development Intern\n\nRequired: JavaScript, HTML, CSS, Node.js and SQL. Understanding of data structures. Git and GitHub.\nNice to have: React, Docker, experience with Supabase or Firebase.\nCandidates pursuing a Bachelor's degree in Computer Science.";
export default function Recruiter({ content }: { content: Content }) {
  const [jd, setJd] = useState(""), [r, setR] = useState<Report | null>(null), [copied, setCopied] = useState(false);
  return (
    <div className="grid lg:grid-cols-[1fr_1.3fr]"><div className="border-line p-4 sm:p-7 lg:border-r"><Field label="Job description" hint="Read in your browser. It is not sent anywhere.">{(f) => <textarea {...f} rows={13} maxLength={12000} className="field resize-y" value={jd} onChange={(e) => setJd(e.target.value)} />}</Field><div className="mt-4 flex flex-wrap gap-2"><Button solid disabled={jd.trim().length < 20} onClick={() => setR(assess(jd, content))}>Compare</Button><Button onClick={() => { setJd(sample); setR(assess(sample, content)); }}>Use an example</Button></div></div>
      <div className="p-4 sm:p-7" aria-live="polite">{!r ? <p className="max-w-md font-display text-2xl leading-snug tracking-tight text-fg">Paste a description to see which requirements have evidence here, and which do not.</p> : !r.supported.length && !r.missing.length ? <p>No skill this tool recognises was found in the text. Try including the technical requirements.</p> : <>
        <h3 className="text-xl">Evidence on this site</h3>{r.supported.length ? <ul className="mb-8 mt-3">{r.supported.map((e) => <li key={e.skill} className="grid gap-x-6 border-t border-line py-3 sm:grid-cols-[11rem_1fr]"><span className="font-display text-fg">{e.skill}{!e.required && <span className="block text-sm text-mute">optional</span>}</span><span className="text-[0.9375rem]">{e.projects.length > 0 && <span className="block">Used in {e.projects.map((p, i) => <span key={p.href}>{i > 0 && ", "}<Link href={p.href} className="link text-fg">{p.title}</Link> <span className="text-mute">({p.status.toLowerCase()})</span></span>)}</span>}{e.certificates.length > 0 && <span className="block">Certificate: <Link href="/identity#certificates" className="link text-fg">{e.certificates.map((c) => c.title).join(", ")}</Link></span>}{!e.projects.length && !e.certificates.length && <span>Listed as a skill, without a project here that shows it.</span>}</span></li>)}</ul> : <p className="mb-8 mt-3">None of the recognised requirements.</p>}
        {r.missing.length > 0 && <><h3 className="text-xl">No evidence found</h3><p className="mb-8 mt-3 text-fg">{r.missing.map((e) => e.skill + (e.required ? "" : " (optional)")).join(", ")}<span className="mt-1 block text-[0.9375rem] text-fg2">This means it is not published here. It is worth asking Uday about.</span></p></>}
        {r.notes.map((n) => <p key={n} className="mb-3 border-l-2 border-line pl-4">{n}</p>)}
        <h3 className="mt-8 text-xl">Summary</h3><p className="mt-3">{r.summary}</p><div className="mt-5 flex flex-wrap gap-2"><Button sm onClick={async () => { try { await navigator.clipboard.writeText(r.summary); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { setCopied(false); } }}>{copied ? "Copied" : "Copy summary"}</Button><Button sm onClick={() => useUI.setState({ ai: true, aiPrompt: "What should an interviewer ask Uday about his projects?" })}>Ask UDAY.AI</Button><Link href="/#contact" className="btn btn-sm">Contact Uday</Link></div></>}</div></div>
  );
}
