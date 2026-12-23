import Link from "next/link";
import type { Profile } from "@/types/content";
import { dimensions } from "@/config/dimensions";
export function Footer({ profile }: { profile: Profile }) {
  return (
    <footer className="solid relative z-[1] border-t border-line">
      <div className="wrap flex flex-col gap-8 py-10 text-[0.9375rem] md:flex-row md:justify-between">
        <p className="max-w-xs">{profile.fullName}<br /><span className="text-mute">{profile.location}</span></p>
        <nav aria-label="Footer"><ul className="flex flex-wrap gap-x-6">{dimensions.map((d) => <li key={d.id}><Link className="inline-flex min-h-11 items-center hover:text-fg" href={d.href}>{d.name}</Link></li>)}<li><Link className="inline-flex min-h-11 items-center hover:text-fg" href="/labs">Laboratories</Link></li></ul></nav>
        <ul className="flex flex-wrap gap-x-6"><li><a className="inline-flex min-h-11 items-center hover:text-fg" href={profile.github}>GitHub</a></li><li><a className="inline-flex min-h-11 items-center hover:text-fg" href={profile.linkedin}>LinkedIn</a></li><li><a className="inline-flex min-h-11 items-center hover:text-fg" href={`mailto:${profile.email}`}>Email</a></li></ul>
      </div>
    </footer>
  );
}
