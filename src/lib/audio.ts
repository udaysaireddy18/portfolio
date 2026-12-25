"use client";
import { useUI } from "@/stores/ui";

let effect: HTMLAudioElement | undefined;

/** Reuse the short recorded switch effect. Slower playback marks a page change. */
export function tick(rate = 1) {
  if (!useUI.getState().sound) return;
  effect ??= new Audio("/interface.wav");
  effect.preservesPitch = false;
  effect.playbackRate = rate;
  effect.volume = rate < 1 ? .8 : .55;
  effect.currentTime = 0;
  void effect.play().catch(() => {});
}

export function toggleSound() {
  const sound = !useUI.getState().sound;
  useUI.setState({ sound });
  if (sound) tick();
  else effect?.pause();
}
