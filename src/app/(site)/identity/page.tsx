import type { Metadata } from "next";
import { getContent } from "@/services/content";
import { DimHero } from "@/components/dimensions/DimHero";
import { NextDimension } from "@/components/dimensions/NextDimension";
import { Timeline } from "@/components/portfolio/Timeline";
import { Certificates } from "@/components/portfolio/Certificates";
import { Portrait } from "@/components/portfolio/Portrait";
export const revalidate = 3600;
export const metadata: Metadata = { title: "Identity", description: "Biography, education, certificates and technical background of Medapati Uday Sai Reddy.", alternates: { canonical: "/identity" } };
export default async function Identity() {
  const c = await getContent(), p = c.profile;
  return (
    <>
      <DimHero id="identity"><p>{p.intro}</p><a className="btn mt-7" href="/api/resume">Download résumé (PDF)</a></DimHero>
      <div className="solid relative">
        <section className="wrap grid gap-12 border-t border-line py-20 md:grid-cols-12 md:py-32" aria-labelledby="ambition">
          <div className="md:col-span-5"><Portrait url={p.portraitUrl} name={p.fullName} /></div>
          <div className="space-y-12 md:col-span-6 md:col-start-7">
            <div><h2 id="ambition" className="text-xl">Where I am heading</h2><p className="editorial rise mt-4 text-[clamp(1.7rem,2.9vw,2.75rem)] text-fg">{p.ambitions}</p></div>
            {p.currentlyLearning && <div><h2 className="text-xl">Learning now</h2><p className="mt-3 text-lg">{p.currentlyLearning}.</p></div>}
            <div><h2 className="text-xl">Behind the camera</h2><p className="mt-3 text-lg">{p.photographyInterest}</p></div>
            <div><h2 className="text-xl">Interests</h2><p className="mt-3 text-lg">{c.interests.join(", ")}.</p></div>
          </div>
        </section>
        <section id="education" className="scroll-mt-16 border-t border-line py-20 md:py-32" aria-labelledby="edu"><div className="wrap"><h2 id="edu" className="text-[clamp(2.25rem,5vw,4.5rem)]">Education</h2><Timeline items={c.education} /></div></section>
        <section id="skills" className="scroll-mt-16 border-t border-line py-20 md:py-32" aria-labelledby="tech">
          <div className="wrap grid gap-10 lg:grid-cols-12">
            <h2 id="tech" className="text-[clamp(2.25rem,5vw,4.5rem)] lg:col-span-5">Technical background</h2>
            <dl className="lg:col-span-7">{c.skills.map((s) => <div key={s.id} className="grid gap-2 border-b border-line py-5 first:pt-0 sm:grid-cols-[14rem_1fr]"><dt className="text-mute">{s.name}</dt><dd className="font-display text-xl text-fg">{s.skills.join(", ")}</dd></div>)}</dl>
          </div>
        </section>
        <section id="certificates" className="scroll-mt-16 border-t border-line py-20 md:py-32" aria-labelledby="certs"><div className="wrap"><h2 id="certs" className="text-[clamp(2.25rem,5vw,4.5rem)]">Certificates</h2><Certificates items={c.certificates} /></div></section>
      </div>
      <NextDimension from="identity" />
    </>
  );
}
