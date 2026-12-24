import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { labs } from "@/config/labs";
import { LabFrame } from "@/components/laboratory/LabFrame";
import { EngineeringLab } from "@/components/laboratory/EngineeringLab";
const list = labs.filter((l) => l.group === "engineering");
export const dynamicParams = false;
export const generateStaticParams = () => list.map((l) => ({ lab: l.slug }));
type P = { params: Promise<{ lab: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { lab } = await params, l = list.find((x) => x.slug === lab); return l ? { title: l.title, description: l.blurb, alternates: { canonical: `/labs/engineering/${lab}` } } : {}; }
export default async function Page({ params }: P) { const { lab } = await params, l = list.find((x) => x.slug === lab); if (!l) notFound(); return <LabFrame lab={l}><EngineeringLab slug={l.slug} /></LabFrame>; }
