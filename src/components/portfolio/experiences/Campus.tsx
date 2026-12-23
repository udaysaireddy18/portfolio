"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import { useMemo, useRef, useState } from "react";
import { CatmullRomCurve3, Vector3, type Mesh } from "three";
import { runGraph, type GEdge, type GNode } from "@/lib/algorithms/graph";
import { Button, Select, Tabs } from "@/components/ui";
import { useReduced, useVisible } from "@/hooks";
interface Place extends GNode { name: string; w: number; d: number; h: number }
const places: Place[] = ([["gate", "Main gate", 0, 9, 2.6, 0.7, 0.9], ["admin", "Administration", 0, 4.2, 3.4, 1.6, 1.9], ["library", "Library", -5, 2, 2.4, 2.4, 1.5], ["cse", "Computer Science", 4.8, 2, 3.2, 2, 2.4], ["labs", "Laboratories", 7.2, -2.8, 2, 3, 1.3], ["canteen", "Canteen", -7, -2.8, 2.6, 2, 0.8], ["hall", "Auditorium", 0, -2.6, 3, 2.4, 1.7], ["ground", "Sports ground", -2.8, -7.6, 5, 2.6, 0.08], ["hostel", "Hostel", 5.2, -7.6, 3.4, 1.5, 2.9]] as const).map(([id, name, x, y, w, d, h]) => ({ id, name, x, y, w, d, h }));
const links: [string, string, boolean][] = [["gate", "admin", true], ["admin", "library", true], ["admin", "cse", true], ["admin", "hall", false], ["library", "canteen", true], ["library", "hall", true], ["cse", "hall", true], ["cse", "labs", true], ["labs", "hostel", true], ["canteen", "ground", true], ["hall", "ground", false], ["hall", "hostel", true]];
const by = Object.fromEntries(places.map((p) => [p.id, p]));
const metres = (a: string, b: string) => Math.round(Math.hypot(by[a].x - by[b].x, by[a].y - by[b].y) * 20);
export default function Campus() {
  const [from, setFrom] = useState("gate"), [to, setTo] = useState("hostel"), [free, setFree] = useState(false), [view, setView] = useState<"3d" | "list">("3d"), reduced = useReduced(), [ref, vis] = useVisible<HTMLDivElement>();
  const edges: GEdge[] = useMemo(() => links.filter((l) => !free || l[2]).map(([a, b]) => ({ a, b, w: metres(a, b) })), [free]);
  const end = runGraph("astar", places, edges, from, to).at(-1)!, path = end.path, len = path.length ? end.dist[to] : 0, opts = places.map((p) => ({ id: p.id, name: p.name }));
  return (
    <div className="grid lg:grid-cols-[1fr_19rem]"><div ref={ref} className="min-w-0 border-line lg:border-r"><Tabs label="View" value={view} onChange={setView} tabs={[{ id: "3d", name: "3D campus" }, { id: "list", name: "Directions" }]} />
      {view === "3d" ? <div className="h-[26rem] touch-pan-y sm:h-[34rem]" role="img" aria-label={`Miniature campus with a route from ${by[from].name} to ${by[to].name}`}><Canvas frameloop={vis ? "always" : "never"} dpr={[1, 1.75]} camera={{ position: [11, 13, 15], fov: 38 }} fallback={<p className="p-6">3D is not available here. The Directions tab has the same route.</p>}><color attach="background" args={["#090a0f"]} /><fog attach="fog" args={["#090a0f", 24, 46]} /><ambientLight intensity={0.7} /><directionalLight position={[6, 12, 4]} intensity={2.6} /><directionalLight position={[-8, 4, -6]} intensity={0.8} color="#8de8ff" />
        <mesh rotation-x={-Math.PI / 2} position-y={-0.02}><planeGeometry args={[60, 60]} /><meshStandardMaterial color="#0d0f15" roughness={1} /></mesh><gridHelper args={[60, 60, "#1c2029", "#14171e"]} />
        {links.map(([a, b, ok]) => <Walk key={a + b} a={by[a]} b={by[b]} dim={free && !ok} />)}
        {places.map((p) => <group key={p.id} position={[p.x, 0, p.y]}><mesh position-y={p.h / 2} onClick={(e) => { e.stopPropagation(); if (p.id !== from) setTo(p.id); }}><boxGeometry args={[p.w, p.h, p.d]} /><meshStandardMaterial color={p.id === to ? "#8de8ff" : path.includes(p.id) ? "#f5f5f7" : "#737984"} roughness={0.55} metalness={0.1} /></mesh><Html position={[0, p.h + 0.45, 0]} center zIndexRange={[5, 0]} style={{ pointerEvents: "none" }}><span className="whitespace-nowrap bg-[#050505cc] px-1.5 py-0.5 text-[0.6875rem] text-[#f5f5f7]">{p.name}</span></Html></group>)}
        {path.length > 1 && <Route key={path.join()} path={path} still={reduced} />}<OrbitControls enablePan={false} enableZoom={false} minPolarAngle={0.35} maxPolarAngle={1.25} autoRotate={!reduced} autoRotateSpeed={0.35} /></Canvas></div>
        : <ol className="space-y-4 p-6 sm:p-8">{path.map((id, i) => <li key={id} className="flex gap-5"><span className="tech w-14 text-right text-mute">{i ? `${metres(path[i - 1], id)} m` : "start"}</span><span className="text-fg">{i === 0 ? `Leave ${by[id].name}` : i === path.length - 1 ? `Arrive at ${by[id].name}` : `Pass ${by[id].name}`}</span></li>)}</ol>}</div>
      <div className="space-y-5 p-5 sm:p-7"><Select label="From" value={from} options={opts.filter((o) => o.id !== to)} onChange={setFrom} /><Select label="To" value={to} options={opts.filter((o) => o.id !== from)} onChange={setTo} /><Button sm onClick={() => { setFrom(to); setTo(from); }}>Swap</Button><label className="flex min-h-9 items-center gap-3"><input type="checkbox" className="size-5 accent-[var(--accent)]" checked={free} onChange={(e) => setFree(e.target.checked)} />Avoid steps</label><p role="status">{path.length ? <><span className="block font-display text-4xl tracking-tight text-fg">{len} m</span>about {Math.max(1, Math.round(len / 75))} min on foot, via {path.slice(1, -1).map((i) => by[i].name).join(", ") || "a direct path"}</> : "There is no route."}</p><p className="text-sm text-mute">Drag to turn the model. Press a building to go there.</p></div></div>
  );
}
function Walk({ a, b, dim }: { a: Place; b: Place; dim: boolean }) { const l = Math.hypot(a.x - b.x, a.y - b.y); return <mesh position={[(a.x + b.x) / 2, 0.01, (a.y + b.y) / 2]} rotation-y={Math.atan2(b.x - a.x, b.y - a.y)}><boxGeometry args={[0.42, 0.02, l]} /><meshStandardMaterial color={dim ? "#4a2f2f" : "#2b303b"} /></mesh>; }
function Route({ path, still }: { path: string[]; still: boolean }) {
  const dot = useRef<Mesh>(null), curve = useMemo(() => new CatmullRomCurve3(path.map((id) => new Vector3(by[id].x, 0.16, by[id].y)), false, "catmullrom", 0.02), [path]);
  useFrame(({ clock }) => dot.current?.position.copy(curve.getPointAt(still ? 1 : (clock.elapsedTime * 0.16) % 1)));
  return <><mesh><tubeGeometry args={[curve, 120, 0.09, 8]} /><meshBasicMaterial color="#8de8ff" toneMapped={false} /></mesh><mesh ref={dot}><sphereGeometry args={[0.24, 20, 20]} /><meshBasicMaterial color="#ffffff" toneMapped={false} /></mesh></>;
}
