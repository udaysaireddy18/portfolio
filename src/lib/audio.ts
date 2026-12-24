"use client";
/** Optional synthesised sound. Nothing is created until the visitor turns sound on. */
let ctx: AudioContext | null = null, master: GainNode, pad: OscillatorNode[] = [], filter: BiquadFilterNode;
const chords: Record<string, number[]> = {
  home: [55, 82.5, 123.5], identity: [65.4, 98, 146.8], achievements: [73.4, 110, 146.8], innovation: [61.7, 92.5, 138.6], perspective: [43.7, 65.4, 98], intelligence: [58.3, 87.3, 130.8],
};
export function startSound(form: string) {
  ctx ??= new AudioContext();
  void ctx.resume();
  if (pad.length) return setChord(form);
  master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
  filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 320; filter.connect(master);
  pad = (chords[form] ?? chords.home).map((f, i) => {
    const o = ctx!.createOscillator(), p = ctx!.createStereoPanner();
    o.type = i === 0 ? "sine" : "triangle"; o.frequency.value = f; p.pan.value = (i - 1) * 0.6;
    o.connect(p); p.connect(filter); o.start(); return o;
  });
  master.gain.linearRampToValueAtTime(0.07, ctx.currentTime + 2.5);
}
export function setChord(form: string) {
  if (!ctx || !pad.length) return;
  (chords[form] ?? chords.home).forEach((f, i) => pad[i].frequency.linearRampToValueAtTime(f, ctx!.currentTime + 1.6));
}
export function stopSound() {
  if (!ctx || !pad.length) return;
  const old = pad; pad = [];
  master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.5);
  setTimeout(() => old.forEach((o) => o.stop()), 700);
}
/** Short tick, panned to where the hovered region sits on screen. */
export function tick(pan = 0, pitch = 1) {
  if (!ctx || !pad.length) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), p = ctx.createStereoPanner(), t = ctx.currentTime;
  o.frequency.setValueAtTime(880 * pitch, t); o.frequency.exponentialRampToValueAtTime(440 * pitch, t + 0.09);
  g.gain.setValueAtTime(0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
  p.pan.value = Math.max(-1, Math.min(1, pan)); o.connect(g); g.connect(p); p.connect(ctx.destination); o.start(t); o.stop(t + 0.14);
}
