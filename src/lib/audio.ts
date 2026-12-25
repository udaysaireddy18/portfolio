"use client";
import { useUI } from "@/stores/ui";

const levels = { opening: .65, travel: .31, glass: .32, shutter: .5, interface: .6 };
type Cue = keyof typeof levels;
let context: AudioContext | undefined;
const buffers = new Map<Cue, Promise<AudioBuffer>>();
const active = new Map<Cue, AudioBufferSourceNode>();
const pending = new Map<Cue, symbol>();

function engine() {
  if (!window.AudioContext) return;
  if (!context || context.state === "closed") {
    try { context = new AudioContext(); } catch { return; }
  }
  return context;
}

function load(ctx: AudioContext, cue: Cue) {
  const cached = buffers.get(cue);
  if (cached) return cached;
  const task = fetch(cue === "interface" ? "/interface.wav" : `/sounds/${cue}.wav`)
    .then(response => {
      if (!response.ok) throw new Error("Sound unavailable");
      return response.arrayBuffer();
    })
    .then(data => ctx.decodeAudioData(data))
    .catch(error => { buffers.delete(cue); throw error; });
  buffers.set(cue, task);
  return task;
}

function stop(cue: Cue) {
  pending.delete(cue);
  active.get(cue)?.stop();
  active.delete(cue);
}

// Resume synchronously inside the gesture. A single context serves every route
// and can be resumed again after the phone interrupts audio.
export function listenForAudioGestures() {
  const controller = new AbortController();
  let primed = false;
  const unlock = (event: Event) => {
    if (!useUI.getState().sound) return;
    const target = event.target;
    if (target instanceof Element && target.closest("button, a, summary, input, textarea")) stop("opening");
    const ctx = engine();
    if (!ctx) return;
    if (ctx.state !== "running") void ctx.resume().catch(() => {});
    if (!primed) {
      primed = true;
      for (const cue of ["travel", "interface", "glass", "shutter"] as const) {
        void load(ctx, cue).catch(() => {});
      }
    }
  };
  for (const type of ["pointerdown", "pointerup", "touchend", "keydown"]) {
    document.addEventListener(type, unlock, { signal: controller.signal, capture: true, passive: true });
  }
  return () => controller.abort();
}

export function playCue(cue: Cue) {
  if (!useUI.getState().sound || document.hidden) return;
  const ctx = engine();
  if (!ctx) return;
  const opening = cue === "opening";
  if (!opening && ctx.state !== "running" && !navigator.userActivation?.isActive) return;
  stop(cue);
  const ticket = Symbol();
  pending.set(cue, ticket);
  const started = performance.now();
  // Schedule only the intro while locked. Never queue clicks or swipe sounds
  // for playback long after their associated interaction.
  if (ctx.state !== "running") void ctx.resume().catch(() => {});
  void load(ctx, cue).then(buffer => {
    if (pending.get(cue) !== ticket) return;
    pending.delete(cue);
    if (document.hidden || !useUI.getState().sound) return;
    if (!opening && (ctx.state !== "running" || performance.now() - started > 600)) return;
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    source.buffer = buffer;
    gain.gain.value = levels[cue];
    source.connect(gain).connect(ctx.destination);
    active.set(cue, source);
    source.onended = () => {
      if (active.get(cue) === source) active.delete(cue);
      source.disconnect();
      gain.disconnect();
    };
    source.start();
  }).catch(() => { if (pending.get(cue) === ticket) pending.delete(cue); });
}

export function startOpening() {
  playCue("opening");
  // If the visitor scrolls away without tapping, discard the locked intro.
  const leave = () => { if (scrollY > 40) stop("opening"); };
  window.addEventListener("scroll", leave, { passive: true });
  return () => {
    window.removeEventListener("scroll", leave);
    stop("opening");
  };
}

export function toggleSound() {
  const sound = !useUI.getState().sound;
  useUI.setState({ sound });
  if (sound) playCue("glass");
  else {
    pending.clear();
    active.forEach((_, cue) => stop(cue));
  }
}
