import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getContent } from "@/services/content";
import { site } from "@/config/site";
import { Status } from "@/components/portfolio/ProjectRow";
import { ArchitectureDiagram } from "@/components/portfolio/ArchitectureDiagram";
import { Experience } from "@/components/portfolio/Experience";
import { ShareButton } from "@/components/portfolio/ShareButton";
export const revalidate = 3600;
export async function generateStaticParams() { return (await getContent()).projects.map((p) => ({ slug: p.slug })); }
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params, p = (await getContent()).projects.find((x) => x.slug === slug);
  return p ? { title: p.title, description: p.summary, alternates: { canonical: `/projects/${slug}` }, openGraph: { title: p.title, description: p.summary, url: `/projects/${slug}` } } : {};
}
function Row({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="grid gap-5 border-t border-line py-12 md:grid-cols-12 md:py-16"><h2 className="text-2xl md:col-span-4">{title}</h2><div className="md:col-span-8">{children}</div></section>;
}
export default async function ProjectPage({ params }: Props) {
  const { slug } = await params, { projects } = await getContent(), i = projects.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const p = projects[i], next = projects[(i + 1) % projects.length];
  const ld = { "@context": "https://schema.org", "@type": "CreativeWork", name: p.title, description: p.summary, url: `${site.url}/projects/${slug}`, creativeWorkStatus: p.status, author: { "@type": "Person", name: "Medapati Uday Sai Reddy", url: site.url }, ...(p.github && { codeRepository: p.github }) };
  return (
    <article className="wrap pb-10 pt-32 md:pt-44">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <header>
        <Status status={p.status} />
        <h1 className="hero-type mt-5 text-[clamp(2.75rem,9.5vw,10rem)]">{p.title}</h1>
        <div className="mt-8 grid gap-8 md:grid-cols-12"><p className="text-xl text-fg md:col-span-7">{p.summary}</p>
          <div className="md:col-span-4 md:col-start-9"><p className="text-mute">{p.statusNote}</p><div className="mt-4 flex flex-wrap gap-3">{p.demo && <a className="btn btn-solid" href={p.demo}>Open the app</a>}{p.github && <a className="btn" href={p.github}>Source on GitHub</a>}<ShareButton title={p.title} /></div></div></div>
      </header>
      {p.experience && <section className="my-16 md:my-24" aria-labelledby="try"><h2 id="try" className="text-2xl">Try it</h2><p className="mb-6 mt-2 max-w-[65ch] text-mute">{p.experienceNote}</p><Experience id={p.experience} /></section>}
      <Row title="The problem"><p className="editorial text-[clamp(1.6rem,2.6vw,2.4rem)] text-fg">{p.problem}</p></Row>
      <Row title="The approach"><p className="max-w-[62ch] text-lg">{p.solution}</p></Row>
      <Row title="My contribution"><p className="max-w-[62ch] text-lg">{p.contribution}</p></Row>
      <section className="border-t border-line py-12 md:py-16"><h2 className="mb-8 text-2xl">Architecture</h2><ArchitectureDiagram arch={p.architecture} title={p.title} /></section>
      <Row title="Technology"><p className="font-display text-xl leading-relaxed text-fg">{p.stack.join(", ")}</p></Row>
      {p.database.length > 0 && <Row title="Database structure"><div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">{p.database.map((t) => <div key={t.name}><h3 className="tech border-b border-line pb-2 text-fg">{t.name}</h3><ul className="tech mt-2 space-y-1 text-fg2">{t.columns.map((c) => <li key={c}>{c}</li>)}</ul>{t.note && <p className="mt-2 text-sm text-mute">{t.note}</p>}</div>)}</div></Row>}
      {p.screenshots.length > 0 && <Row title="Screenshots"><div className="space-y-6">{p.screenshots.map((s) => <Image key={s.url} src={s.url} alt={s.alt} width={1600} height={1000} className="h-auto w-full border border-line" />)}</div></Row>}
      {p.challenges.length > 0 && <Row title="Challenges"><div className="space-y-9">{p.challenges.map((c) => <div key={c.title}><h3 className="text-xl">{c.title}</h3><p className="mt-2 max-w-[62ch]">{c.body}</p></div>)}</div></Row>}
      {p.lessons.length > 0 && <Row title="Lessons"><ul className="max-w-[62ch] space-y-4 text-lg">{p.lessons.map((l) => <li key={l}>{l}</li>)}</ul></Row>}
      {p.future.length > 0 && <Row title="Next steps"><ul className="space-y-2">{p.future.map((f) => <li key={f}>{f}</li>)}</ul></Row>}
      <Link href={`/projects/${next.slug}`} className="group block border-t border-line py-16 md:py-24"><span className="text-mute">Next project</span><span className="hero-type block text-[clamp(2.25rem,7vw,7rem)] transition-transform duration-700 group-hover:translate-x-3">{next.title}</span></Link>
    </article>
  );
}
