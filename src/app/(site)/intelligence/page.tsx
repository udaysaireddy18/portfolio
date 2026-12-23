import type { Metadata } from "next";
import { DimHero } from "@/components/dimensions/DimHero";
import { NextDimension } from "@/components/dimensions/NextDimension";
import { LabIndex } from "@/components/laboratory/LabIndex";
import { Chat } from "@/components/ai/Chat";
export const metadata: Metadata = { title: "Intelligence", description: "UDAY.AI, an AI guide that answers from this portfolio in English, Telugu and Hindi, and an AI laboratory that runs in your browser.", alternates: { canonical: "/intelligence" } };
export default function Intelligence() {
  return (
    <>
      <DimHero id="intelligence"><p>An assistant that shows its sources, and a laboratory where the models are small enough to look inside.</p></DimHero>
      <section id="ask" aria-labelledby="ask-title" className="solid relative scroll-mt-16 py-16 md:py-28"><div className="wrap grid gap-10 lg:grid-cols-[1fr_1.9fr]"><div><h2 id="ask-title" className="text-[clamp(2.25rem,5vw,4.5rem)]">UDAY.AI</h2><p className="mt-5 max-w-sm">Ask in English, Telugu or Hindi. Answers come from the pages of this site, with links to where each one was found.</p><p className="mt-4 max-w-sm text-mute">Nothing you type is stored unless you allow it.</p></div><div className="border border-line bg-bg1"><Chat tall /></div></div></section>
      <section className="solid relative pb-20 md:pb-32" aria-labelledby="ai-labs"><div className="wrap"><h2 id="ai-labs" className="mb-10 text-[clamp(2.25rem,5vw,4.5rem)]">AI laboratory</h2><LabIndex group="ai" /></div></section>
      <NextDimension from="intelligence" />
    </>
  );
}
