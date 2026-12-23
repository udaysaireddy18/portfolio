"use client";
import dynamic from "next/dynamic";
import type { Project } from "@/types/content";
import { useVisible } from "@/hooks";
const loading = () => <div className="grid h-80 place-items-center text-mute">Loading the demo</div>;
const map = {
  sharex: dynamic(() => import("./experiences/ShareXFlow"), { loading, ssr: false }),
  campus: dynamic(() => import("./experiences/Campus"), { loading, ssr: false }),
  saferoad: dynamic(() => import("./experiences/SafeRoad"), { loading, ssr: false }),
  matrix: dynamic(() => import("@/components/laboratory/os/OperatingSystem"), { loading, ssr: false }),
  bank: dynamic(() => import("./experiences/Bank"), { loading, ssr: false }),
  finance: dynamic(() => import("./experiences/Finance"), { loading, ssr: false }),
};
export function Experience({ id }: { id: NonNullable<Project["experience"]> }) {
  const [ref, near] = useVisible<HTMLDivElement>("400px", true);
  const C = map[id];
  return <div ref={ref} className="min-h-80 border border-line bg-bg1">{near ? <C /> : null}</div>;
}
