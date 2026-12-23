"use client";
import Link from "next/link";
import { useUI } from "@/stores/ui";
import { dimensions } from "@/config/dimensions";
import { labs, labHref } from "@/config/labs";
import { Magnetic } from "@/components/animations/Magnetic";
export function HeroActions() {
  const last = useUI((s) => (s.ready ? s.lastPath : null)), set = useUI((s) => s.set);
  const name = last && (dimensions.find((d) => d.href === last)?.name ?? labs.find((l) => labHref(l) === last)?.title);
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-3">
      <Magnetic><a href="#dimensions" className="btn btn-solid">Explore dimensions</a></Magnetic>
      <a href="#work" className="btn">View my work</a>
      <button type="button" className="link min-h-11 px-2 font-display text-[0.9375rem]" onClick={() => set({ ai: true })}>Ask Uday AI</button>
      {name && <Link href={last} className="link inline-flex min-h-11 items-center px-2 font-display text-[0.9375rem]">Continue: {name}</Link>}
    </div>
  );
}
