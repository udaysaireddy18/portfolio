import type { Metadata } from "next";
import Link from "next/link";
import { getContent } from "@/services/content";
import { Status } from "@/components/portfolio/ProjectRow";
import { ContactForm } from "@/components/portfolio/ContactForm";
import { ContactLinks } from "@/components/portfolio/ContactLinks";
import { formatDate } from "@/lib/utils";
export const revalidate = 3600;
export const metadata: Metadata = { title: "Professional profile", description: "Uday Sai Reddy on one page: education, skills, projects with their real status, certificates and contact.", alternates: { canonical: "/professional" } };
const Block = ({ id, title, children }: { id: string; title: string; children: React.ReactNode }) => <section aria-labelledby={id} className="grid gap-6 border-t border-line py-12 md:grid-cols-[14rem_1fr]"><h2 id={id} className="text-2xl">{title}</h2><div className="min-w-0">{children}</div></section>;
export default async function Professional() {
  const c = await getContent(), p = c.profile, edu = [...c.education].sort((a, b) => Number(b.status === "current") - Number(a.status === "current"));
  return (
    <div className="solid min-h-dvh pb-16 pt-28 sm:pt-32"><div className="wrap max-w-6xl">
      <header className="pb-14"><h1 className="text-[clamp(2.4rem,6.4vw,5.25rem)] leading-[0.98]">{p.fullName}</h1><p className="mt-5 font-display text-xl text-fg">{p.roles.join(", ")}. {p.location}.</p><p className="mt-5 max-w-2xl text-lg">{p.intro}</p><div className="mt-8 flex flex-wrap gap-3"><a className="btn btn-solid" href="/api/resume">Download résumé (PDF)</a><a className="btn" href={`mailto:${p.email}`}>Email</a><a className="btn" href={p.github}>GitHub</a><a className="btn" href={p.linkedin}>LinkedIn</a></div></header>
      <Block id="pe" title="Education"><ul className="space-y-6">{edu.map((e) => <li key={e.id}><h3 className="text-lg">{e.degree}, {e.field}</h3><p>{e.institution}</p><p className="text-mute">{e.period}</p></li>)}</ul></Block>
      <Block id="ps" title="Skills"><dl className="space-y-3">{c.skills.map((s) => <div key={s.id} className="grid gap-x-6 sm:grid-cols-[13rem_1fr]"><dt className="text-mute">{s.name}</dt><dd className="text-fg">{s.skills.join(", ")}</dd></div>)}</dl></Block>
      <Block id="pp" title="Projects"><ul className="divide-y divide-line">{c.projects.map((x) => <li key={x.slug} className="py-6 first:pt-0"><div className="flex flex-wrap items-baseline justify-between gap-x-6"><h3 className="text-xl"><Link href={`/projects/${x.slug}`} className="hover:underline hover:decoration-accent hover:underline-offset-4">{x.title}</Link></h3><Status status={x.status} /></div><p className="mt-2 max-w-2xl">{x.summary}</p><p className="mt-2 text-[0.9375rem] text-mute">{x.stack.join(", ")}</p><p className="mt-1 flex flex-wrap gap-x-5"><Link className="link inline-flex min-h-9 items-center" href={`/projects/${x.slug}`}>Case study<span className="sr-only">: {x.title}</span></Link>{x.github && <a className="link inline-flex min-h-9 items-center" href={x.github}>Source<span className="sr-only">: {x.title}</span></a>}{x.demo && <a className="link inline-flex min-h-9 items-center" href={x.demo}>Live app<span className="sr-only">: {x.title}</span></a>}</p></li>)}</ul></Block>
      <Block id="pc" title="Certificates"><ul className="space-y-3">{c.certificates.map((x) => <li key={x.id} className="flex flex-wrap justify-between gap-x-6"><span><span className="text-fg">{x.title}</span>, {x.issuer}{x.via && ` through ${x.via}`}{x.date && `, ${formatDate(x.date)}`}</span>{x.verifyUrl && <a className="link" href={x.verifyUrl}>Verify<span className="sr-only"> {x.title}</span></a>}</li>)}</ul></Block>
      <Block id="contact" title="Contact"><div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]"><ContactForm email={p.email} /><ContactLinks profile={p} /></div></Block>
    </div></div>
  );
}
