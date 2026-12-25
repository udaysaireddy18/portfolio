import Link from "next/link";
import { getContent } from "@/services/content";
import { site } from "@/config/site";
import { HomeStage } from "@/components/dimensions/HomeStage";
import { CoreNav } from "@/components/dimensions/CoreNav";
import { HeroActions } from "@/components/dimensions/HeroActions";
import { ArchitectureDiagram } from "@/components/portfolio/ArchitectureDiagram";
import { Status } from "@/components/portfolio/ProjectRow";
import { ContactForm } from "@/components/portfolio/ContactForm";
import { ContactLinks } from "@/components/portfolio/ContactLinks";

export const revalidate = 3600;
export const metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const { profile, projects } = await getContent();
  const [first, ...rest] = profile.fullName.toUpperCase().split(" ");
  const lead = projects[0];
  const ld = { "@context": "https://schema.org", "@type": "Person", name: profile.fullName, url: site.url, email: `mailto:${profile.email}`, jobTitle: "Computer Science Student", affiliation: { "@type": "CollegeOrUniversity", name: "Aditya University" }, address: { "@type": "PostalAddress", addressRegion: "Andhra Pradesh", addressCountry: "IN" }, sameAs: [profile.github, profile.linkedin], knowsAbout: ["Software development", "Photography", "Artificial intelligence"] };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <HomeStage />
      <section id="hero" aria-labelledby="name" className="wrap relative flex min-h-[100svh] flex-col justify-between pb-7 pt-24 md:pb-10 md:pt-32">
        <p className="editorial text-[clamp(1.6rem,3vw,3rem)] text-fg">{profile.tagline.map((t) => <span key={t} className="block">{t}</span>)}</p>
        <div>
          <h1 id="name" className="hero-type blend lit -ml-[0.05em] text-[min(12.9vw,13.5rem)] uppercase sm:text-[min(11.2vw,13.5rem)]"><span className="block">{first}</span><span className="block">{rest.join(" ")}</span></h1>
          <div className="lit-late mt-6 flex flex-col gap-6 transition-opacity duration-1000 md:mt-8 md:flex-row md:items-end md:justify-between">
            <p className="font-display text-lg leading-snug text-fg">{profile.roles.join(" / ")}<span className="block text-mute">{site.name}</span></p>
            <HeroActions />
          </div>
        </div>
      </section>
      <CoreNav />
      {lead && <section id="work" aria-labelledby="work-h" className="relative py-24 md:py-40">
        <div className="wrap">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-5">
              <Status status={lead.status} />
              <h2 id="work-h" className="hero-type mt-4 text-[clamp(3.5rem,9vw,9rem)]"><Link href={`/projects/${lead.slug}`}>{lead.title}</Link></h2>
              <p className="mt-6 max-w-[46ch] text-lg">{lead.summary}</p>
              <div className="mt-8 flex flex-wrap gap-3"><Link className="btn btn-solid" href={`/projects/${lead.slug}`}>Read the case study</Link>{lead.github && <a className="btn" href={lead.github}>Source on GitHub</a>}</div>
            </div>
            <div className="rise lg:col-span-7"><ArchitectureDiagram arch={lead.architecture} title={lead.title} /></div>
          </div>
        </div>
      </section>}
      <section id="contact" aria-labelledby="contact-h" className="contact-scene">
        <div className="wrap contact-layout">
          <div className="contact-intro">
            <p className="bio-label">Contact &nbsp; / &nbsp; {profile.location}</p>
            <h2 id="contact-h">Let’s Build Something <em>Together.</em></h2>
            <p>Have an idea, project, collaboration, or simply want to connect? Feel free to reach out.</p>
            <svg className="contact-flight" viewBox="0 0 500 185" aria-hidden>
              <defs>
                <linearGradient id="wing" x2="1" y2="1">
                  <stop stopColor="#fff"/><stop offset=".42" stopColor="#95eaff"/><stop offset="1" stopColor="#6267ff"/>
                </linearGradient>
              </defs>
              <path d="M-8 121C102 226 242 36 149 36S131 210 337 98" fill="none" stroke="var(--accent)" strokeWidth="1.7" strokeDasharray="4 8"/>
              <g strokeLinejoin="round">
                <path d="M284 67L464 9L347 91Z" fill="url(#wing)" stroke="#dbfaff"/>
                <path d="M347 91L464 9L355 141Z" fill="#5268b1"/>
                <path d="M355 141L369 99L407 112Z" fill="#243069"/>
                <path d="M363 96L464 9L430 139Z" fill="url(#wing)" stroke="#ceecff"/>
              </g>
            </svg>
            <ContactLinks profile={profile} />
          </div>
          <div className="contact-panel">
            <ContactForm email={profile.email} />
          </div>
        </div>
      </section>
    </>
  );
}
