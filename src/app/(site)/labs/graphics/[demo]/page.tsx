import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { labs } from "@/config/labs";
import { LabFrame } from "@/components/laboratory/LabFrame";
import { GraphicsLab } from "@/components/laboratory/GraphicsLab";
const list = labs.filter((l) => l.group === "graphics");
export const dynamicParams = false;
export const generateStaticParams = () => list.map((l) => ({ demo: l.slug }));
type P = { params: Promise<{ demo: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { demo } = await params, l = list.find((x) => x.slug === demo); return l ? { title: l.title, description: l.blurb, alternates: { canonical: `/labs/graphics/${demo}` } } : {}; }
export default async function Page({ params }: P) { const { demo } = await params, l = list.find((x) => x.slug === demo); if (!l) notFound(); return <LabFrame lab={l}><GraphicsLab key={l.slug} slug={l.slug} title={l.title} /></LabFrame>; }
