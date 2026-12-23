"use client";
import dynamic from "next/dynamic";
const loading = () => <div className="grid h-96 place-items-center text-mute" role="status">Loading the laboratory</div>;
const map: Record<string, React.ComponentType> = {
  algorithms: dynamic(() => import("./engineering/Algorithms"), { loading, ssr: false }), "data-structures": dynamic(() => import("./engineering/DataStructures"), { loading, ssr: false }), "graph-algorithms": dynamic(() => import("./engineering/GraphLab"), { loading, ssr: false }),
  "operating-system": dynamic(() => import("./os/OperatingSystem"), { loading, ssr: false }), "computer-architecture": dynamic(() => import("./engineering/Architecture"), { loading, ssr: false }), database: dynamic(() => import("./engineering/DatabaseLab"), { loading, ssr: false }), "distributed-systems": dynamic(() => import("./engineering/Distributed"), { loading, ssr: false }),
};
export function EngineeringLab({ slug }: { slug: string }) { const C = map[slug]; return <C />; }
