"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from "motion/react";
import type { Education } from "@/types/content";
import { useReduced } from "@/hooks";
import { cn } from "@/lib/utils";

/** The education path. A line is drawn as you scroll; each stop opens for detail. */
export function Timeline({ items }: { items: Education[] }) {
  const [open, setOpen] = useState<string | null>(items.at(-1)?.id ?? null);
  const ref = useRef<HTMLOListElement>(null), reduced = useReduced();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 55%"] });
  const line = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  const shift = useTransform(line, [0, 1], reduced ? ["0%", "0%"] : ["6%", "0%"]);
  return (
    <ol ref={ref} className="relative mt-12 pl-8 md:mt-20 md:pl-[25%]">
      <span aria-hidden className="absolute bottom-0 left-[5px] top-3 w-px bg-line md:left-[calc(25%-2.5rem)]" />
      <motion.span aria-hidden className="absolute bottom-0 left-[5px] top-3 w-px origin-top bg-fg md:left-[calc(25%-2.5rem)]" style={{ scaleY: reduced ? 1 : line }} />
      {items.map((e) => {
        const on = open === e.id;
        return (
          <motion.li key={e.id} style={{ x: shift }} className="relative pb-16 last:pb-0 md:pb-24">
            <span aria-hidden className={cn("absolute -left-8 top-3 size-[11px] rounded-full border md:-left-[calc(2.5rem+5px)]", e.status === "current" ? "border-accent bg-accent" : "border-fg bg-bg")} />
            <p className="tech mb-3 text-fg2 md:absolute md:right-[calc(100%+4.5rem)] md:top-2 md:mb-0 md:w-44 md:text-right">{e.period}</p>
            <h3 className="text-[clamp(1.9rem,4.4vw,4rem)]"><button type="button" aria-expanded={on} aria-controls={`edu-${e.id}`} onClick={() => setOpen(on ? null : e.id)} className="text-left tracking-[inherit] hover:text-accent">{e.degree}, {e.field}</button></h3>
            <p className="mt-3 text-lg text-fg2">{e.institution}</p>
            <AnimatePresence initial={false}>
              {on && (
                <motion.div id={`edu-${e.id}`} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: reduced ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                  <div className="grid gap-6 pt-6 md:grid-cols-[1fr_auto]"><div className="max-w-[56ch]"><p>{e.summary}</p><ul className="mt-4 space-y-2">{e.details.map((d) => <li key={d} className="border-l border-line pl-4">{d}</li>)}</ul></div>
                    {e.imageUrl && <Image src={e.imageUrl} alt={e.institution} width={360} height={240} className="object-cover" />}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.li>
        );
      })}
    </ol>
  );
}
