"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { NavItem } from "@/lib/nav";
import { useUI } from "@/stores/ui";
import { useLoop } from "@/hooks";
import { Icon } from "@/components/ui";
/** Developer mode: live measurements of this page, taken in the visitor's own browser. */
export default function DevDock({ items }: { items: NavItem[] }) {
  const [open, setOpen] = useState(true), [fps, setFps] = useState(0), [m, setM] = useState({ lcp: 0, cls: 0, kb: 0, n: 0, ttfb: 0 }), path = usePathname(), c = useRef({ n: 0, t: 0 }), page = items.find((i) => i.href === path);
  useLoop((dt) => { c.current.n++; c.current.t += dt; if (c.current.t > 0.5) { setFps(Math.round(c.current.n / c.current.t)); c.current = { n: 0, t: 0 }; } }, open);
  useEffect(() => { let cls = 0; const obs: PerformanceObserver[] = [], on = (type: string, f: (e: PerformanceEntry[]) => void) => { try { const o = new PerformanceObserver((l) => f(l.getEntries())); o.observe({ type, buffered: true }); obs.push(o); } catch { /* not measured by this browser */ } }; on("largest-contentful-paint", (e) => setM((x) => ({ ...x, lcp: e.at(-1)!.startTime }))); on("layout-shift", (e) => { e.forEach((s) => { const v = s as PerformanceEntry & { value: number; hadRecentInput: boolean }; if (!v.hadRecentInput) cls += v.value; }); setM((x) => ({ ...x, cls })); });
    const read = () => { const r = performance.getEntriesByType("resource") as PerformanceResourceTiming[], nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined; setM((x) => ({ ...x, n: r.length, kb: Math.round(r.reduce((s, e) => s + e.encodedBodySize, 0) / 1024), ttfb: nav ? nav.responseStart : 0 })); }; const id = setInterval(read, 1500); return () => { clearInterval(id); obs.forEach((o) => o.disconnect()); }; }, []);
  return (
    <aside aria-label="Developer panel" className="tech fixed bottom-3 left-3 z-30 max-w-[calc(100vw-1.5rem)] border border-line bg-bg1 text-[0.75rem]"><button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex min-h-10 w-full items-center justify-between gap-6 px-3 text-fg"><span>{path}</span><Icon name={open ? "close" : "plus"} size={14} /></button>
      {open && <div className="border-t border-line p-3"><dl className="grid grid-cols-[auto_auto] gap-x-6">{[["Display rate", `${fps} fps`], ["Largest paint", m.lcp ? `${(m.lcp / 1000).toFixed(2)} s` : "not reported"], ["Layout shift", m.cls.toFixed(3)], ["First byte", `${Math.round(m.ttfb)} ms`], ["Transferred", `${m.kb.toLocaleString("en")} KB, ${m.n} files`], ["Kind", page?.kind ?? "Page"]].map(([k, v]) => <div key={k} className="contents"><dt className="text-mute">{k}</dt><dd className="text-right text-fg">{v}</dd></div>)}</dl><div className="mt-3 flex gap-4"><Link href="/terminal" className="link text-fg">Terminal</Link><button type="button" className="link text-fg" onClick={() => useUI.setState({ palette: true })}>Commands</button></div></div>}</aside>
  );
}
