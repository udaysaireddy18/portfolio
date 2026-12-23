import type { ReactNode } from "react";
import type { DimensionId } from "@/types/content";
import { dimensionById } from "@/config/dimensions";
import { SceneFade } from "./SceneFade";
export function DimHero({ id, children }: { id: DimensionId; children: ReactNode }) {
  const d = dimensionById(id);
  return (
    <section className="dim-hero wrap relative flex min-h-[100svh] flex-col justify-end pb-12 pt-[46svh] md:justify-center md:pt-24" aria-labelledby="dim-title">
      <SceneFade />
      <h1 id="dim-title" className="hero-type blend text-[min(15.5vw,11rem)] md:text-[min(10.5vw,12rem)]">{d.name}</h1>
      <div className="page-in mt-7 max-w-[34rem] text-lg md:mt-10">{children}</div>
    </section>
  );
}
