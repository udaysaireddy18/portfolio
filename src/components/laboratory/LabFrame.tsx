import Link from "next/link";
import type { ReactNode } from "react";
import { labs, labHref, type LabMeta } from "@/config/labs";
import { labNotes } from "@/config/lab-notes";
import { Icon } from "@/components/ui";
/** Shared page frame for every laboratory: title, the tool itself, then the idea behind it. */
export function LabFrame({ lab, children, wide }: { lab: LabMeta; children: ReactNode; wide?: boolean }) {
  const list = labs.filter((l) => l.group === lab.group), i = list.indexOf(lab), next = list[(i + 1) % list.length], note = labNotes[lab.slug];
  const home = lab.group === "engineering" ? ["/engineering", "Engineering"] : ["/labs", "Laboratories"];
  return (
    <div className="solid page-in min-h-dvh pb-24 pt-28 sm:pt-32">
      <div className="wrap"><Link href={home[0]} className="link inline-flex min-h-9 items-center gap-2 text-mute"><Icon name="left" size={16} />{home[1]}</Link><h1 className="mt-5 max-w-4xl text-[clamp(2.4rem,6vw,5rem)] leading-[0.98]">{lab.title}</h1><p className="mt-5 max-w-2xl text-lg">{lab.blurb}</p></div>
      <div className={wide ? "mt-10" : "wrap mt-10"}><div className="border border-line bg-bg1">{children}</div></div>
      {note && <div className="wrap mt-14 grid gap-10 md:grid-cols-2"><div><h2 className="mb-3 text-2xl">The idea</h2><p className="max-w-prose">{note.idea}</p></div>{note.limits && <div><h2 className="mb-3 text-2xl">What this leaves out</h2><p className="max-w-prose">{note.limits}</p></div>}</div>}
      <div className="wrap mt-20 border-t border-line pt-8"><Link href={labHref(next)} className="group flex items-center justify-between gap-6"><span><span className="block text-mute">Next</span><span className="font-display text-3xl tracking-tight text-fg sm:text-5xl">{next.title}</span></span><Icon name="arrow" size={32} className="transition-transform group-hover:translate-x-2" /></Link></div>
    </div>
  );
}
