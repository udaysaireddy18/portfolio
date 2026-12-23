"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { Atom, Boxes, Brain, Cpu, FlaskConical, Layers, Sparkles } from "lucide-react";

type TabId = "engineering" | "ai" | "graphics";

const TABS: { id: TabId; label: string; short: string; icon: typeof Cpu; blurb: string }[] = [
  {
    id: "engineering",
    label: "Engineering",
    short: "Engineering",
    icon: Cpu,
    blurb: "Algorithms, data structures, operating systems, computer architecture, relational databases and distributed systems.",
  },
  {
    id: "ai",
    label: "AI",
    short: "AI Lab",
    icon: Brain,
    blurb: "Train a small neural network, poke at classical machine learning, inspect attention and see how retrieval grounds UDAY.AI.",
  },
  {
    id: "graphics",
    label: "Computer Graphics",
    short: "Graphics",
    icon: Boxes,
    blurb: "A CPU ray tracer, escape-time fractals and a rasterization pipeline — every pixel computed in your browser.",
  },
];

function LabLoading({ name }: { name: string }) {
  return (
    <div className="lab-card lab-loading" role="status" aria-live="polite">
      <span className="core-loading-orb" aria-hidden="true" />
      <span className="mono-label">Loading {name} lab.</span>
    </div>
  );
}

const SortingLab = dynamic(() => import("./engineering/SortingLab"), { loading: () => <LabLoading name="Sorting" /> });
const DataStructuresLab = dynamic(() => import("./engineering/DataStructuresLab"), { loading: () => <LabLoading name="Data structures" /> });
const GraphLab = dynamic(() => import("./engineering/GraphLab"), { loading: () => <LabLoading name="Graph" /> });
const OSLab = dynamic(() => import("./engineering/OSLab"), { loading: () => <LabLoading name="Operating systems" /> });
const ArchitectureLab = dynamic(() => import("./engineering/ArchitectureLab"), { loading: () => <LabLoading name="Architecture" /> });
const DatabaseLab = dynamic(() => import("./engineering/DatabaseLab"), { loading: () => <LabLoading name="Database" /> });
const DistributedLab = dynamic(() => import("./engineering/DistributedLab"), { loading: () => <LabLoading name="Distributed systems" /> });

const NeuralLab = dynamic(() => import("./ai/NeuralLab"), { loading: () => <LabLoading name="Neural network" /> });
const ClassicalLab = dynamic(() => import("./ai/ClassicalLab"), { loading: () => <LabLoading name="Classical ML" /> });
const AttentionLab = dynamic(() => import("./ai/AttentionLab"), { loading: () => <LabLoading name="Attention" /> });
const SearchLab = dynamic(() => import("./ai/SearchLab"), { loading: () => <LabLoading name="Retrieval" /> });
const RecruiterLab = dynamic(() => import("./ai/RecruiterLab"), { loading: () => <LabLoading name="Recruiter assistant" /> });
const VisionLab = dynamic(() => import("./ai/VisionLab"), { loading: () => <LabLoading name="Vision" /> });

const RayTracerLab = dynamic(() => import("./graphics/RayTracerLab"), { loading: () => <LabLoading name="Ray tracer" /> });
const FractalLab = dynamic(() => import("./graphics/FractalLab"), { loading: () => <LabLoading name="Fractal" /> });
const RasterizerLab = dynamic(() => import("./graphics/RasterizerLab"), { loading: () => <LabLoading name="Rasterizer" /> });

interface LabEntry {
  id: string;
  title: string;
  Component: React.ComponentType;
}

const LABS: Record<TabId, LabEntry[]> = {
  engineering: [
    { id: "sorting", title: "Sorting & binary search", Component: SortingLab },
    { id: "data-structures", title: "Data structures", Component: DataStructuresLab },
    { id: "graphs", title: "Graph traversal & shortest paths", Component: GraphLab },
    { id: "operating-systems", title: "CPU scheduling & page replacement", Component: OSLab },
    { id: "architecture", title: "CPU & logic gates", Component: ArchitectureLab },
    { id: "databases", title: "Relational queries", Component: DatabaseLab },
    { id: "distributed-systems", title: "Consistent hashing", Component: DistributedLab },
  ],
  ai: [
    { id: "neural-network", title: "Neural network playground", Component: NeuralLab },
    { id: "classical-ml", title: "Classical machine learning", Component: ClassicalLab },
    { id: "attention", title: "Transformer attention", Component: AttentionLab },
    { id: "retrieval", title: "Semantic & lexical search", Component: SearchLab },
    { id: "recruiter", title: "Recruiter assistant", Component: RecruiterLab },
    { id: "vision", title: "Computer vision (optional)", Component: VisionLab },
  ],
  graphics: [
    { id: "raytracer", title: "Ray tracer", Component: RayTracerLab },
    { id: "fractals", title: "Fractals", Component: FractalLab },
    { id: "rasterizer", title: "Rasterizer", Component: RasterizerLab },
  ],
};

const VALID_TABS: TabId[] = ["engineering", "ai", "graphics"];

function parseTab(value: string | null): TabId {
  return VALID_TABS.includes(value as TabId) ? (value as TabId) : "engineering";
}

export default function LabsWorkbench() {
  const searchParams = useSearchParams();
  const initial = parseTab(searchParams.get("tab"));
  const [tab, setTab] = useState<TabId>(initial);

  const selectTab = useCallback((next: TabId, updateUrl = true) => {
    setTab(next);
    if (updateUrl) {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", next);
      window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
    }
  }, []);

  // Keep the tab in sync when the query string changes (e.g. a link from another page).
  useEffect(() => {
    const next = parseTab(searchParams.get("tab"));
    if (next !== tab) setTab(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Deep links like /labs?tab=ai#attention scroll to their lab once it has mounted.
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (!hash) return;
    if (!LABS[tab].some((l) => l.id === hash)) return;
    const timer = window.setTimeout(() => {
      document.getElementById(hash)?.scrollIntoView({ block: "start" });
    }, 180);
    return () => window.clearTimeout(timer);
  }, [tab]);

  const meta = useMemo(() => TABS.find((t) => t.id === tab) ?? TABS[0], [tab]);
  const labs = LABS[tab];

  const onTabKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft" && event.key !== "Home" && event.key !== "End") return;
    event.preventDefault();
    const index = TABS.findIndex((t) => t.id === tab);
    let nextIndex = index;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % TABS.length;
    if (event.key === "ArrowLeft") nextIndex = (index - 1 + TABS.length) % TABS.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = TABS.length - 1;
    selectTab(TABS[nextIndex].id);
    const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>("[role='tab']");
    buttons[nextIndex]?.focus();
  };

  return (
    <div className="labs-workbench">
      <div className="labs-tabs-wrap">
        <div className="labs-tabs" role="tablist" aria-label="Laboratory tracks" onKeyDown={onTabKeyDown}>
          {TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                id={`labs-tab-${t.id}`}
                aria-selected={tab === t.id}
                aria-controls={`labs-panel-${t.id}`}
                tabIndex={tab === t.id ? 0 : -1}
                className={`labs-tab ${tab === t.id ? "is-active" : ""}`}
                onClick={() => selectTab(t.id)}
              >
                <span className="labs-tab-icon" aria-hidden="true">
                  <Icon size={17} />
                </span>
                <span className="labs-tab-text">
                  <strong>{t.label}</strong>
                  <small>{LABS[t.id].length} labs</small>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        className="labs-panel"
        id={`labs-panel-${tab}`}
        role="tabpanel"
        aria-labelledby={`labs-tab-${tab}`}
      >
        <div className="labs-panel-intro">
          <p className="eyebrow">
            <FlaskConical size={13} aria-hidden="true" /> {meta.short} track
          </p>
          <p>{meta.blurb}</p>
          <span className="labs-panel-note mono-label">
            <Atom size={12} aria-hidden="true" /> Educational simulations · deterministic sample data
          </span>
        </div>

        {labs.map(({ id, Component }) => (
          <section id={id} key={id} className="lab-block" aria-label={`${id.replace(/-/g, " ")} lab`}>
            <Component />
          </section>
        ))}

        <p className="labs-disclaimer">
          <Sparkles size={14} aria-hidden="true" />
          Every lab on this page runs locally in your browser with synthetic teaching data. They are educational
          simulations built to make computer-science ideas visible — not claims about production systems or measured
          benchmarks.{" "}
          <a href="#labs-top" className="inline-link">
            <Layers size={12} aria-hidden="true" /> Back to tracks
          </a>
        </p>
      </div>
    </div>
  );
}
