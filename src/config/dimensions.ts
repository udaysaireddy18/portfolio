import type { DimensionId } from "@/types/content";
export interface Dimension { id: DimensionId; n: number; name: string; href: string; purpose: string; enter: string }
export const dimensions: Dimension[] = [
  { id: "identity", n: 1, name: "Identity", href: "/identity", purpose: "From a computer science diploma to a Python internship in Hyderabad and a B.Tech at Aditya University.", enter: "Meet Uday" },
  { id: "achievements", n: 2, name: "Achievements", href: "/achievements", purpose: "Certificates in cloud infrastructure, prompt engineering, agile software engineering and database management systems.", enter: "View credentials" },
  { id: "innovation", n: 3, name: "Innovation", href: "/innovation", purpose: "Follow a file through ShareX, from a private upload to a study session powered by AI.", enter: "Explore ShareX" },
  { id: "perspective", n: 4, name: "Perspective", href: "/perspective", purpose: "Step behind the lens. Change aperture, shutter speed and ISO to see how light shapes a frame.", enter: "Enter the gallery" },
  { id: "intelligence", n: 5, name: "Intelligence", href: "/intelligence", purpose: "Ask my portfolio a question or train a small neural network and watch its predictions change.", enter: "Talk to UDAY.AI" },
];
export const dimensionById = (id: string) => dimensions.find((d) => d.id === id)!;
