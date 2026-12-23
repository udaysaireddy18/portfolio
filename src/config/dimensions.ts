import type { DimensionId } from "@/types/content";
export interface Dimension { id: DimensionId; n: number; name: string; href: string; purpose: string; enter: string }
export const dimensions: Dimension[] = [
  { id: "identity", n: 1, name: "Identity", href: "/identity", purpose: "Who I am, where I studied, and what I am working towards.", enter: "Meet Uday" },
  { id: "engineering", n: 2, name: "Engineering", href: "/engineering", purpose: "Seven working laboratories, from sorting algorithms to distributed consensus.", enter: "Open the laboratories" },
  { id: "innovation", n: 3, name: "Innovation", href: "/innovation", purpose: "Projects, how they are built, and how far along each one really is.", enter: "See the projects" },
  { id: "perspective", n: 4, name: "Perspective", href: "/perspective", purpose: "A photography gallery, and a camera you can take apart by its settings.", enter: "Enter the gallery" },
  { id: "intelligence", n: 5, name: "Intelligence", href: "/intelligence", purpose: "An assistant that answers from my portfolio, and an AI lab that trains in front of you.", enter: "Talk to UDAY.AI" },
];
export const dimensionById = (id: string) => dimensions.find((d) => d.id === id)!;
