"use client";
import { useEffect, useRef, useState } from "react";
import { advice, apertures, blur, depthOfField, isos, shutters, shutterName, stops, type Shot } from "@/lib/graphics/exposure";
import { createShader, fit, type ShaderRunner } from "@/lib/graphics/fullscreen";
import { exposureFrag } from "@/shaders/exposure";
import { useLoop, useReduced, useVisible } from "@/hooks";
import { Button, Slider } from "@/components/ui";
const presets: { name: string; s: Shot }[] = [
  { name: "Portrait", s: { aperture: 1.4, shutter: 1 / 125, iso: 400, wb: 4300, focus: 3, focal: 85 } }, { name: "Light trails", s: { aperture: 11, shutter: 1, iso: 200, wb: 4300, focus: 5, focal: 35 } }, { name: "Everything sharp", s: { aperture: 16, shutter: 1 / 15, iso: 6400, wb: 4300, focus: 4, focal: 24 } }, { name: "Frozen", s: { aperture: 2, shutter: 1 / 1000, iso: 6400, wb: 4300, focus: 3, focal: 50 } },
];
const idx = (a: number[], v: number) => a.reduce((b, x, i) => (Math.abs(Math.log(x / v)) < Math.abs(Math.log(a[b] / v)) ? i : b), 0);
export default function Exposure() {
  const [s, setS] = useState<Shot>(presets[0].s), [err, setErr] = useState(false), [ref, vis] = useVisible<HTMLDivElement>("100px"), reduced = useReduced(), cv = useRef<HTMLCanvasElement>(null), run = useRef<ShaderRunner | null>(null), t = useRef(4);
  useEffect(() => { try { run.current = createShader(cv.current!, exposureFrag); } catch { setErr(true); } return () => { run.current?.dispose(); run.current = null; }; }, []); // eslint-disable-line react-hooks/set-state-in-effect
  useLoop((dt) => { if (!run.current || !cv.current) return; fit(cv.current, 1.25); if (!reduced) t.current += dt; run.current.draw({ uStops: stops(s), uIso: s.iso, uWb: s.wb, uFocal: s.focal, uCocS: blur(s, 3), uCocB: blur(s, 60), uCocC: blur(s, 15), uShutter: s.shutter }, t.current); }, vis && !err);
  const e = stops(s), d = depthOfField(s), up = (p: Partial<Shot>) => setS({ ...s, ...p });
  return (
    <div ref={ref} className="grid border border-line bg-bg1 lg:grid-cols-[1fr_22rem]"><div className="min-w-0 border-line lg:border-r">
      <div className="relative aspect-[3/2] bg-black">{err ? <p className="grid h-full place-items-center p-8 text-center">The picture needs WebGL 2, which is not available here. The readings beside it still work.</p> : <canvas key="c" ref={cv} className="absolute inset-0 h-full w-full" role="img" aria-label={`Simulated night portrait. ${advice(s).join(" ")}`} />}</div>
      <div className="flex flex-wrap items-center gap-x-8 gap-y-2 border-t border-line p-4 sm:px-6"><div className="flex items-center gap-3"><span className="text-sm text-mute">Meter</span><svg viewBox="0 0 220 30" className="h-8 w-56" role="img" aria-label={`${e.toFixed(1)} stops from balanced`}><g stroke="var(--mute)">{Array.from({ length: 13 }, (_, i) => <line key={i} x1={14 + i * 16} x2={14 + i * 16} y1={i % 2 ? 16 : 11} y2="22" />)}</g><path d={`M${110 + Math.max(-3, Math.min(3, e)) * 32} 10l-5 -8h10z`} fill={Math.abs(e) < 0.5 ? "var(--accent)" : "var(--warn)"} /></svg></div><p className="tech text-fg">ƒ/{s.aperture} &nbsp; {shutterName(s.shutter)} &nbsp; ISO {s.iso} &nbsp; {s.focal} mm</p></div></div>
      <div className="space-y-5 p-5 sm:p-7"><div className="flex flex-wrap gap-2">{presets.map((p) => <Button key={p.name} sm aria-pressed={JSON.stringify(p.s) === JSON.stringify(s)} onClick={() => setS(p.s)}>{p.name}</Button>)}</div>
        <Slider label="Aperture" min={0} max={apertures.length - 1} value={idx(apertures, s.aperture)} onChange={(v) => up({ aperture: apertures[v] })} format={(v) => `ƒ/${apertures[v]}`} /><Slider label="Shutter speed" min={0} max={shutters.length - 1} value={idx(shutters, s.shutter)} onChange={(v) => up({ shutter: shutters[v] })} format={(v) => shutterName(shutters[v])} /><Slider label="ISO" min={0} max={isos.length - 1} value={idx(isos, s.iso)} onChange={(v) => up({ iso: isos[v] })} format={(v) => String(isos[v])} /><Slider label="White balance" min={2500} max={9000} step={100} value={s.wb} onChange={(v) => up({ wb: v })} format={(v) => `${v} K`} /><Slider label="Focus distance" min={1} max={30} step={0.25} value={s.focus} onChange={(v) => up({ focus: v })} format={(v) => `${v.toFixed(2)} m`} /><Slider label="Focal length" min={24} max={135} value={s.focal} onChange={(v) => up({ focal: v })} format={(v) => `${v} mm`} />
        <div aria-live="polite" className="space-y-2 border-t border-line pt-5 text-[0.9375rem]"><p className="text-fg">Sharp from {d.near.toFixed(2)} m to {d.far === Infinity ? "infinity" : `${d.far.toFixed(2)} m`}</p>{advice(s).map((a) => <p key={a}>{a}</p>)}</div></div></div>
  );
}
