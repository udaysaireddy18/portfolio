"use client";
import { useEffect, useMemo, useState } from "react";
import { bst, item, list, type Item, type Op, type Order, type Tree } from "@/lib/algorithms/structures";
import { Button, Field, Select, Tabs } from "@/components/ui";
import { cn } from "@/lib/utils";
import dynamic from "next/dynamic";
const Graph = dynamic(() => import("./GraphLab"), { ssr: false });
type Kind = "array" | "linked" | "stack" | "queue" | "tree" | "graph";
const seedList = () => [12, 5, 31, 8, 20].map(item);
const seedTree = () => [40, 20, 60, 10, 30, 50, 70].reduce<Tree | null>((t, v) => bst.insert(t, v).state, null);
export default function DataStructures() {
  const [kind, setKind] = useState<Kind>("array"), [items, setItems] = useState<Item[]>(seedList), [tree, setTree] = useState<Tree | null>(seedTree);
  const [value, setValue] = useState("17"), [index, setIndex] = useState("2"), [order, setOrder] = useState<Order>("in-order");
  const [op, setOp] = useState<Op<unknown> | null>(null), [lit, setLit] = useState(0);
  useEffect(() => { if (!op) return; const id = setInterval(() => setLit((n) => { if (n >= op.trace.length) clearInterval(id); return n + 1; }), 320); return () => clearInterval(id); }, [op]);
  const v = Number(value), okV = value.trim() !== "" && Number.isInteger(v) && Math.abs(v) <= 999, full = items.length >= 10;
  const doList = (o: Op<Item[]>) => { setLit(0); setOp(o); setItems(o.state); }, doTree = (o: Op<Tree | null>) => { setLit(0); setOp(o); setTree(o.state); };
  const hot = (id: number) => !!op && op.trace.slice(0, lit).includes(id), last = (id: number) => !!op && op.trace[Math.min(lit, op.trace.length) - 1] === id;
  const nodes = useMemo(() => bst.layout(tree), [tree]), depth = Math.max(0, ...nodes.map((n) => n.d));
  const linked = kind === "linked";
  return (
    <div>
      <Tabs<Kind> label="Structure" value={kind} onChange={(k) => { setKind(k); setOp(null); setItems(seedList()); }} tabs={[{ id: "array", name: "Array" }, { id: "linked", name: "Linked list" }, { id: "stack", name: "Stack" }, { id: "queue", name: "Queue" }, { id: "tree", name: "Binary search tree" }, { id: "graph", name: "Graph" }]} />
      {kind === "graph" ? <Graph /> : (
        <div className="p-4 sm:p-7">
          <div className="grid min-h-80 place-items-center overflow-x-auto py-6">
            {kind === "tree" ? (
              nodes.length ? <svg role="img" aria-label={`Tree, in order: ${nodes.map((n) => n.v).join(", ")}`} viewBox={`-24 -24 ${Math.max(1, nodes.length - 1) * 52 + 48} ${depth * 74 + 48}`} className="max-h-[26rem] w-full max-w-3xl">
                {nodes.map((n) => { const p = nodes.find((m) => m.id === n.parent); return p && <line key={`e${n.id}`} x1={p.x * 52} y1={p.d * 74} x2={n.x * 52} y2={n.d * 74} stroke={hot(n.id) && hot(p.id) ? "var(--accent)" : "var(--mute)"} opacity=".7" />; })}
                {nodes.map((n) => <g key={n.id} style={{ transform: `translate(${n.x * 52}px,${n.d * 74}px)`, transition: "transform .5s" }}><circle r="19" fill={last(n.id) ? "var(--accent)" : "var(--bg)"} stroke={hot(n.id) ? "var(--accent)" : "var(--fg2)"} /><text textAnchor="middle" dy="5" fontSize="14" fill={last(n.id) ? "var(--bg)" : "var(--fg)"} fontFamily="var(--font-mono)">{n.v}</text></g>)}
              </svg> : <p className="text-mute">The tree is empty.</p>
            ) : (
              <ol className={cn("flex", kind === "stack" ? "flex-col-reverse items-center gap-1" : "items-center", linked ? "gap-0" : "gap-1")}>
                {items.map((x, i) => (
                  <li key={x.id} className="flex items-center">
                    <span className={cn("tech grid place-items-center border text-base transition-colors duration-300", kind === "stack" ? "h-11 w-40" : "size-14 sm:size-16", last(x.id) ? "border-accent bg-accent text-bg" : hot(x.id) ? "border-accent text-fg" : "border-line bg-bg text-fg")}>{x.v}</span>
                    {linked && <span aria-hidden className={cn("px-1 text-mute sm:px-2", hot(x.id) && "text-accent")}>{i < items.length - 1 ? "→" : "→ ∅"}</span>}
                  </li>
                ))}
                {!items.length && <li className="text-mute">Empty</li>}
              </ol>
            )}
          </div>
          <p className="min-h-14 border-t border-line pt-4 text-fg" role="status">{op ? <>{op.note}. <span className="text-mute">{op.cost}</span></> : <span className="text-mute">Choose an operation. The highlight follows every value it has to touch.</span>}</p>
          <div className="mt-4 flex flex-wrap items-end gap-3">
            <div className="w-24"><Field label="Value">{(f) => <input {...f} type="number" className="field" value={value} onChange={(e) => setValue(e.target.value)} />}</Field></div>
            {(kind === "array" || linked) && <><div className="w-24"><Field label="Position">{(f) => <input {...f} type="number" min={0} className="field" value={index} onChange={(e) => setIndex(e.target.value)} />}</Field></div><Button solid disabled={!okV || full} onClick={() => doList(list.insertAt(items, v, Number(index) || 0, linked))}>Insert</Button><Button disabled={!okV} onClick={() => doList(list.remove(items, v, linked))}>Delete</Button><Button disabled={!okV} onClick={() => doList(list.search(items, v))}>Search</Button><Button onClick={() => { setLit(0); setOp({ state: items, trace: items.map((x) => x.id), note: `Visited: ${items.map((x) => x.v).join(", ") || "nothing"}`, ok: true, cost: "O(n)" }); }}>Traverse</Button></>}
            {kind === "stack" && <><Button solid disabled={!okV || full} onClick={() => doList(list.push(items, v))}>Push</Button><Button onClick={() => doList(list.pop(items))}>Pop</Button><Button disabled={!okV} onClick={() => doList(list.search(items, v))}>Search</Button></>}
            {kind === "queue" && <><Button solid disabled={!okV || full} onClick={() => doList(list.push(items, v))}>Enqueue</Button><Button onClick={() => doList(list.dequeue(items))}>Dequeue</Button><Button disabled={!okV} onClick={() => doList(list.search(items, v))}>Search</Button></>}
            {kind === "tree" && <><Button solid disabled={!okV || nodes.length >= 24} onClick={() => doTree(bst.insert(tree, v))}>Insert</Button><Button disabled={!okV} onClick={() => doTree(bst.remove(tree, v))}>Delete</Button><Button disabled={!okV} onClick={() => doTree(bst.search(tree, v))}>Search</Button><div className="w-40"><Select label="Order" value={order} onChange={setOrder} options={["in-order", "pre-order", "post-order", "level-order"]} /></div><Button onClick={() => doTree(bst.walk(tree, order))}>Traverse</Button></>}
          </div>
          {full && kind !== "tree" && <p className="mt-3 text-sm text-mute">Ten values fill the view. Remove one to add more.</p>}
        </div>
      )}
    </div>
  );
}
