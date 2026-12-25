import type { Metadata } from "next";
import { LabIndex } from "@/components/laboratory/LabIndex";
export const metadata: Metadata = { title: "Laboratories", description: "Thirty working simulations across computer science, machine learning and computer graphics.", alternates: { canonical: "/labs" } };
export default function Labs() {
  return (
    <div className="wrap pb-28 pt-32 md:pt-44">
      <h1 className="hero-type text-[min(14vw,10rem)]">Laboratories</h1>
      <p className="mt-6 max-w-[52ch] text-lg">Each one is a working simulation that loads only when you open it.</p>
      <section id="computer-science" className="mt-20 scroll-mt-20"><h2 className="mb-7 text-3xl">Computer science</h2><LabIndex group="engineering" compact /></section>
      <section className="mt-20" id="ai"><h2 className="mb-7 text-3xl">AI lab</h2><LabIndex group="ai" compact /></section>
      <section className="mt-20" id="graphics"><h2 className="mb-7 text-3xl">Graphics lab</h2><LabIndex group="graphics" compact /></section>
    </div>
  );
}
