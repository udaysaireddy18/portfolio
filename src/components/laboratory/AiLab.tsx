"use client";
import dynamic from "next/dynamic";
import type { Content } from "@/types/content";
const loading = () => <div className="grid h-96 place-items-center text-mute" role="status">Loading the laboratory</div>;
const map: Record<string, React.ComponentType> = {
  "neural-network": dynamic(() => import("./ai/NeuralNetwork"), { loading, ssr: false }), "machine-learning": dynamic(() => import("./ai/MachineLearning"), { loading, ssr: false }), "computer-vision": dynamic(() => import("./ai/Vision"), { loading, ssr: false }),
  transformer: dynamic(() => import("./ai/Transformer"), { loading, ssr: false }), "semantic-search": dynamic(() => import("./ai/SemanticSearch"), { loading, ssr: false }),
};
const Recruiter = dynamic(() => import("./ai/Recruiter"), { loading, ssr: false });
export function AiLab({ slug, content }: { slug: string; content: Content | null }) { if (content) return <Recruiter content={content} />; const C = map[slug]; return <C />; }
