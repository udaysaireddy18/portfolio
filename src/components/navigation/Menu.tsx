"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { dimensions } from "@/config/dimensions";
import { useUI, modes, type Quality } from "@/stores/ui";
import { core } from "@/stores/core";
import { startSound, stopSound } from "@/lib/audio";
import { Dialog, Icon, Monogram, Select } from "@/components/ui";
import { useSwitchMode } from "./useSwitchMode";

function Toggle({ label, on, onClick, note }: { label: string; on: boolean; onClick: () => void; note?: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={onClick} className="flex min-h-11 w-full items-center justify-between gap-4 border-b border-line py-2 text-left">
      <span className="text-fg">{label}{note && <span className="block text-sm text-mute">{note}</span>}</span>
      <span className="tech text-mute" aria-hidden>{on ? "On" : "Off"}</span>
    </button>
  );
}
interface InstallEvent extends Event { prompt(): Promise<void> }
let installEvent: InstallEvent | null = null;
if (typeof window !== "undefined") addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installEvent = e as InstallEvent; });

export default function Menu() {
  const ui = useUI();
  const switchMode = useSwitchMode();
  const [note, setNote] = useState<string | null>(null);
  const [full, setFull] = useState(() => !!document.fullscreenElement);
  useEffect(() => { const f = () => setFull(!!document.fullscreenElement); document.addEventListener("fullscreenchange", f); return () => document.removeEventListener("fullscreenchange", f); }, []);
  const close = () => ui.set({ menu: false });
  const gyro = async () => {
    if (ui.gyro) return ui.set({ gyro: false });
    const D = window.DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> } | undefined;
    if (!D) return setNote("This device has no motion sensor.");
    try { if (D.requestPermission && (await D.requestPermission()) !== "granted") return setNote("Motion access was not allowed."); } catch { return setNote("Motion access was not allowed."); }
    ui.set({ gyro: true });
  };
  return (
    <Dialog open onClose={close} label="Menu" className="m-0 h-[100dvh] w-screen overflow-y-auto">
      <div className="wrap flex min-h-full flex-col">
        <div className="flex h-16 items-center justify-between text-fg"><Monogram /><button type="button" onClick={close} aria-label="Close menu" className="grid size-11 place-items-center"><Icon name="close" size={22} /></button></div>
        <div className="grid flex-1 gap-12 py-8 lg:grid-cols-[1.4fr_1fr] lg:py-14">
          <nav aria-label="Main">
            <ul>
              {dimensions.map((d) => (
                <li key={d.id}><Link href={d.href} onClick={close} className="group flex items-baseline gap-5 border-b border-line py-3 sm:py-4"><span className="hero-type text-[clamp(2.25rem,6vw,4.75rem)] leading-none transition-transform duration-500 group-hover:translate-x-3">{d.name}</span></Link></li>
              ))}
            </ul>
            <ul className="mt-8 flex flex-wrap gap-x-7 gap-y-1 font-display">
              {[["Projects", "/projects"], ["Laboratories", "/labs"], ["Professional profile", "/professional"], ["Terminal", "/terminal"], ["Contact", "/#contact"]].map(([n, h]) => <li key={h}><Link className="link inline-flex min-h-11 items-center" href={h} onClick={close}>{n}</Link></li>)}
            </ul>
          </nav>
          <div className="max-w-md space-y-9">
            <fieldset>
              <legend className="mb-2 font-display text-fg">Experience</legend>
              {modes.map((m) => (
                <label key={m.id} className="flex min-h-11 items-center gap-3 border-b border-line py-2">
                  <input type="radio" name="mode" checked={ui.mode === m.id} onChange={() => switchMode(m.id)} className="size-4 accent-[var(--accent)]" />
                  <span className="text-fg">{m.name}<span className="ml-3 text-sm text-mute">{m.note}</span></span>
                </label>
              ))}
            </fieldset>
            <div>
              <h2 className="mb-2 text-base">Settings</h2>
              <Toggle label="Light theme" on={ui.theme === "pearl"} onClick={() => ui.set({ theme: ui.theme === "pearl" ? "void" : "pearl" })} />
              <Toggle label="Animation" note="Turn off to pause all motion" on={ui.motion} onClick={() => ui.set({ motion: !ui.motion })} />
              <Toggle label="Sound" on={ui.sound} onClick={() => { if (ui.sound) stopSound(); else startSound(core.form); ui.set({ sound: !ui.sound }); }} />
              <Toggle label="Tilt to look around" note="Uses your phone's motion sensor" on={ui.gyro} onClick={gyro} />
              <Toggle label="Fullscreen" on={full} onClick={() => { if (full) void document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => setNote("This browser does not allow fullscreen here.")); }} />
              <div className="mt-4"><Select label="3D quality" value={ui.quality} onChange={(v: Quality) => ui.set({ quality: v, qualityChosen: true, suggestion: null })} options={[{ id: "ultra", name: "Ultra" }, { id: "high", name: "High" }, { id: "medium", name: "Medium" }, { id: "low", name: "Low" }, { id: "lite", name: "Lite, no 3D" }]} /></div>
              {installEvent && <button type="button" className="btn mt-4" onClick={() => void installEvent?.prompt()}>Install as an app</button>}
              {note && <p role="status" className="mt-3 text-sm">{note}</p>}
            </div>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
