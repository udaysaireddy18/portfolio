import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { labs } from "@/config/labs";
import { LabFrame } from "@/components/laboratory/LabFrame";
import { AiLab } from "@/components/laboratory/AiLab";
import { getContent } from "@/services/content";
const list = labs.filter((l) => l.group === "ai");
export const dynamicParams = false;
export const generateStaticParams = () => list.map((l) => ({ lab: l.slug }));
type P = { params: Promise<{ lab: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { lab } = await params, l = list.find((x) => x.slug === lab); return l ? { title: l.title, description: l.blurb, alternates: { canonical: `/labs/ai/${lab}` } } : {}; }
export default async function Page({ params }: P) { const { lab } = await params, l = list.find((x) => x.slug === lab); if (!l) notFound(); return <LabFrame lab={l}><AiLab slug={l.slug} content={l.slug === "recruiter" ? await getContent() : null} /></LabFrame>; }
