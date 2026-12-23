import Link from "next/link";
import { getContent } from "@/services/content";
import { site } from "@/config/site";
import { HomeStage } from "@/components/dimensions/HomeStage";
import { CoreNav } from "@/components/dimensions/CoreNav";
import { HeroActions } from "@/components/dimensions/HeroActions";
import { ArchitectureDiagram } from "@/components/portfolio/ArchitectureDiagram";
import { ProjectRow, Status } from "@/components/portfolio/ProjectRow";
import { ContactForm } from "@/components/portfolio/ContactForm";
import { ContactLinks } from "@/components/portfolio/ContactLinks";

export const revalidate = 3600;
export const metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const { profile, projects } = await getContent();
  const [first, ...rest] = profile.fullName.toUpperCase().split(" ");
  const lead = projects.find((p) => p.featured)!;
  const others = projects.filter((p) => p.featured && p.slug !== lead.slug);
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
      <section id="work" aria-labelledby="work-h" className="relative py-24 md:py-40">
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
          <ul className="mt-20 border-t border-line md:mt-32">{others.map((p) => <ProjectRow key={p.slug} p={p} />)}</ul>
          <Link href="/projects" className="link mt-8 inline-flex min-h-11 items-center font-display">All projects</Link>
        </div>
      </section>
      <section id="contact" aria-labelledby="contact-h" className="relative flex min-h-[100svh] items-end pb-16 pt-[62svh] md:items-center md:py-28">
        <div className="wrap max-md:bg-[color-mix(in_srgb,var(--bg)_88%,transparent)] max-md:py-10">
          <h2 id="contact-h" className="hero-type max-w-[11ch] text-[clamp(2.75rem,6.6vw,6.75rem)]">Let’s build something worth remembering.</h2>
          <div className="mt-12 grid max-w-3xl gap-12 md:grid-cols-[1.5fr_1fr]"><ContactForm email={profile.email} /><ContactLinks profile={profile} /></div>
        </div>
      </section>
    </>
  );
}
