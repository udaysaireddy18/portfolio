import type { Metadata } from "next";
import { getContent } from "@/services/content";
import { IdentityScene } from "@/components/portfolio/IdentityScene";
import { SkillOrbit } from "@/components/portfolio/SkillOrbit";
import { Icon } from "@/components/ui";
import { NextDimension } from "@/components/dimensions/NextDimension";
import Image from "next/image";
export const revalidate = 3600;
export const metadata: Metadata = { title: "Identity", description: "Biography, education and technical background of Medapati Uday Sai Reddy.", alternates: { canonical: "/identity" } };
export default async function Identity() {
  const c = await getContent(), p = c.profile;
  return (
    <>
      <IdentityScene profile={p} />
      <div className="solid relative">
        <nav className="bio-nav wrap" aria-label="About Uday">
          <a href="#about">About me</a><a href="#education">Education</a><a href="#skills">Skills</a>
        </nav>
        <section id="about" className="bio-section wrap rise" aria-labelledby="ambition">
          <div className="bio-grid">
            <article className="bio-vision">
              <p className="bio-label">About me</p>
              <h2 id="ambition" className="editorial">{p.intro}</h2>
              <ul>{c.interests.map(i => <li key={i}>{i}</li>)}</ul>
            </article>
            {p.currentlyLearning && <article className="bio-learning">
              <svg aria-hidden viewBox="0 0 200 104">
                {Array.from({ length: 24 }, (_, i) => <path key={i} d={`M-10 52 C35 ${-68+i*6} 48 ${180-i*5} 100 52 S165 ${-30+i*8} 210 52`} />)}
              </svg>
              <h3>Learning now</h3><p>{p.currentlyLearning}</p>
            </article>}
            <article className="bio-camera">
              <div className="bio-lens" aria-hidden />
              <h3>Behind the camera</h3><p>{p.tagline[1]}</p><a href="/perspective" className="mt-4 inline-flex items-center gap-2 text-accent">Explore Perspective <Icon name="arrow" size={16} /></a>
            </article>
          </div>
        </section>
        <section id="education" className="bio-section wrap" aria-labelledby="edu">
          <p className="bio-label">Education &amp; experience</p>
          <h2 id="edu" className="ach-heading">My <span>journey</span></h2>
          <div className="bio-path">
            {c.education.map((e,i) => (
              <details key={e.id} open={e.status === "current"} className="bio-stop" data-status={e.status}>
                <summary>
                  <span className="bio-date"><b aria-hidden>0{i+1}</b>{e.period}</span>
                  <span><strong>{e.degree}</strong><span className="block text-fg2">{e.field}</span><span className="block text-sm text-mute">{e.institution}</span></span>
                  <Icon name="plus" />
                </summary>
                <div className="bio-course">
                  <p>{e.summary}</p>
                  {e.details.map(t => <p key={t}>{t}</p>)}
                  {e.imageUrl && <Image src={e.imageUrl} alt={e.institution} width={360} height={240} />}
                </div>
              </details>
            ))}
          </div>
        </section>
        <section id="skills" className="bio-section wrap" aria-labelledby="tech">
          <p className="bio-label">Technical background</p>
          <h2 id="tech" className="ach-heading">Skills <span>&amp; tools</span></h2>
          <SkillOrbit groups={c.skills} />
        </section>
      </div>
      <NextDimension from="identity" />
    </>
  );
}
