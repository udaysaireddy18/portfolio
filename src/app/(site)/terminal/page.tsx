import type { Metadata } from "next";
import { Terminal } from "@/components/terminal/Terminal";
import { getContent } from "@/services/content";
export const revalidate = 3600;
export const metadata: Metadata = { title: "Terminal", description: "Read the portfolio from a simulated command line.", alternates: { canonical: "/terminal" } };
export default async function Page() { return <div className="solid page-in min-h-dvh pb-24 pt-28 sm:pt-32"><div className="wrap"><h1 className="mb-8 text-[clamp(2.4rem,6vw,5rem)] leading-none">Terminal</h1><Terminal content={await getContent()} /></div></div>; }
